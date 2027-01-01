import type { AppRatingSummary, AppReview } from '../types/app';
import { formatArabicDisplayName } from './apps';

/** أقصى طول لنص التقييم — نفس الحد المفروض في قواعد Firestore. */
export const REVIEW_TEXT_MAX = 1000;

/** أقصى طول لاسم صاحب التقييم (حقيقي أو مستعار) — نفس حد users/{uid}.displayName. */
export const REVIEW_AUTHOR_NAME_MAX = 60;

/** الاسم اللي اختاره المستخدم قبل الحفظ: اسمه الحقيقي أو اسم مستعار. */
export type ReviewNameMode = 'real' | 'alias';

export interface ReviewNameValidation {
  valid: boolean;
  error: string | null;
}

const ARABIC_NAME_PATTERN = /[\u0600-\u06FF]/;

/**
 * الاسم الحقيقي لازم يكون مكتوب بحروف عربية: الموقع بيعرض الأسماء العربية،
 * وأي اسم لاتيني كان بيتحوّل لـ«مستخدم نزّل» فمكانش بيبان اسم صاحبه.
 */
export function isValidRealName(name: string): boolean {
  const clean = name.trim();
  if (!clean) {
    return false;
  }
  if (Array.from(clean).length > REVIEW_AUTHOR_NAME_MAX) {
    return false;
  }
  return ARABIC_NAME_PATTERN.test(clean);
}

/** تنظيف الاسم قبل الحفظ أو العرض: بدون مسافات زايدة وبحد ٦٠ حرف. */
export function sanitizeReviewName(name: string): string {
  return name.trim().slice(0, REVIEW_AUTHOR_NAME_MAX);
}

/**
 * يتحقق من الاسم اللي هيظهر مع التقييم.
 * الاسم الحقيقي مطلوب ولازم يكون بالعربي، والاسم المستعار لازم يتكتب.
 */
export function validateReviewName(
  mode: ReviewNameMode,
  realName: string,
  alias: string,
): ReviewNameValidation {
  if (mode === 'real') {
    const cleanRealName = realName.trim();
    if (!cleanRealName) {
      return {
        valid: false,
        error: 'اكتب اسمك الحقيقي الأول عشان يظهر مع تقييمك.',
      };
    }
    if (Array.from(cleanRealName).length > REVIEW_AUTHOR_NAME_MAX) {
      return {
        valid: false,
        error: `اسمك طويل — الحد الأقصى ${REVIEW_AUTHOR_NAME_MAX} حرف.`,
      };
    }
    if (!isValidRealName(cleanRealName)) {
      return {
        valid: false,
        error: 'اكتب اسمك بالحروف العربية (مثال: أحمد محمود).',
      };
    }
    return { valid: true, error: null };
  }

  const cleanAlias = alias.trim();
  if (!cleanAlias) {
    return {
      valid: false,
      error: 'اكتب الاسم المستعار اللي عايز يظهر مع تقييمك.',
    };
  }
  if (Array.from(cleanAlias).length > REVIEW_AUTHOR_NAME_MAX) {
    return {
      valid: false,
      error: `الاسم المستعار طويل — الحد الأقصى ${REVIEW_AUTHOR_NAME_MAX} حرف.`,
    };
  }
  return { valid: true, error: null };
}

/** الاسم اللي بيتحفظ في مستند التقييم حسب اختيار المستخدم. */
export function resolveReviewAuthorName(
  mode: ReviewNameMode,
  realName: string,
  alias: string,
): string {
  const cleanAlias = alias.trim().slice(0, REVIEW_AUTHOR_NAME_MAX);
  if (mode === 'alias' && cleanAlias) {
    return cleanAlias;
  }
  return (
    realName.trim().slice(0, REVIEW_AUTHOR_NAME_MAX) || 'مستخدم نزّل'
  );
}

/**
 * الاسم اللي بيتعرض في قائمة التقييمات.
 * الاسم المستعار بيتعرض زي ما المستخدم كتبه بالحرف (حتى لو لاتيني)،
 * والاسم الحقيقي بيمر على نفس تنسيق الموقع المعتاد.
 */
export function reviewAuthorLabel(
  review: Pick<AppReview, 'userName' | 'isAlias'>,
  fallback = 'مستخدم نزّل',
): string {
  const cleanName = review.userName.trim().slice(0, REVIEW_AUTHOR_NAME_MAX);
  if (review.isAlias) {
    return cleanName || fallback;
  }
  return formatArabicDisplayName(cleanName, fallback);
}

/** اسم مستند التقييم: مستند واحد لكل مستخدم لكل تطبيق. */
export function reviewDocId(userId: string, appId: string): string {
  return `${userId}_${appId}`;
}

/** ملخص تقييمات تطبيق واحد من قائمة نجوم. */
export function buildRatingSummary(
  appId: string,
  ratings: number[],
): AppRatingSummary {
  const valid = ratings.filter(
    (value) => Number.isFinite(value) && value >= 1 && value <= 5,
  );

  if (valid.length === 0) {
    return { appId, average: 0, count: 0 };
  }

  const total = valid.reduce((sum, value) => sum + value, 0);
  const average = Math.round((total / valid.length) * 10) / 10;

  return { appId, average, count: valid.length };
}

export function formatRatingAverage(average: number): string {
  if (!Number.isFinite(average) || average <= 0) {
    return '0.0';
  }
  return Math.min(5, Math.max(1, average)).toFixed(1);
}

/** صياغة عربية لعدد التقييمات. */
export function formatReviewCount(count: number): string {
  if (!Number.isFinite(count) || count <= 0) {
    return 'لا تقييمات بعد';
  }

  const n = Math.floor(count);
  if (n === 1) {
    return 'تقييم واحد';
  }
  if (n === 2) {
    return 'تقييمان';
  }
  if (n <= 10) {
    return `${n} تقييمات`;
  }
  return `${n} تقييم`;
}

/** عدد مختصر بين قوسين لكروت التطبيقات. */
export function formatReviewCountShort(count: number): string {
  if (!Number.isFinite(count) || count <= 0) {
    return '0';
  }
  return String(Math.floor(count));
}

export type ReviewSentiment = 'all' | 'positive' | 'neutral' | 'negative';

export interface ReviewSentimentBreakdown {
  total: number;
  positive: number;
  neutral: number;
  negative: number;
  positivePercent: number;
}

/** تقسيم التقييمات لإيجابي (4-5) / متوسط (3) / سلبي (1-2). */
export function computeSentimentBreakdown(
  ratings: number[],
): ReviewSentimentBreakdown {
  const valid = ratings.filter(
    (value) => Number.isFinite(value) && value >= 1 && value <= 5,
  );

  let positive = 0;
  let neutral = 0;
  let negative = 0;

  for (const rating of valid) {
    if (rating >= 4) {
      positive += 1;
    } else if (rating === 3) {
      neutral += 1;
    } else {
      negative += 1;
    }
  }

  const total = valid.length;

  return {
    total,
    positive,
    neutral,
    negative,
    positivePercent: total > 0 ? Math.round((positive / total) * 100) : 0,
  };
}

export function matchesSentiment(
  rating: number,
  sentiment: ReviewSentiment,
): boolean {
  if (sentiment === 'all') {
    return true;
  }
  if (sentiment === 'positive') {
    return rating >= 4;
  }
  if (sentiment === 'neutral') {
    return rating === 3;
  }
  return rating <= 2;
}

export function formatPositivePercent(percent: number): string {
  if (!Number.isFinite(percent) || percent <= 0) {
    return '0% إيجابي';
  }
  return `${Math.min(100, Math.round(percent))}% إيجابي`;
}

const REVIEW_DATE_FORMATTER = new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

/** تاريخ التقييم: نسبي في الأسبوع الأول، وبعدها تاريخ كامل. */
export function formatReviewDate(value: Date | null): string {
  if (!value || Number.isNaN(value.getTime())) {
    return '';
  }

  const days = Math.floor((Date.now() - value.getTime()) / 86_400_000);

  if (days <= 0) {
    return 'اليوم';
  }
  if (days === 1) {
    return 'أمس';
  }
  if (days < 7) {
    return `من ${days} أيام`;
  }

  try {
    return REVIEW_DATE_FORMATTER.format(value);
  } catch {
    return value.toISOString().slice(0, 10);
  }
}

/** ترتيب التقييمات من الأحدث للأقدم. */
export function sortReviewsNewestFirst(reviews: AppReview[]): AppReview[] {
  return [...reviews].sort((a, b) => {
    const aTime = a.createdAt?.getTime() ?? 0;
    const bTime = b.createdAt?.getTime() ?? 0;
    if (bTime !== aTime) {
      return bTime - aTime;
    }
    return a.id.localeCompare(b.id);
  });
}
