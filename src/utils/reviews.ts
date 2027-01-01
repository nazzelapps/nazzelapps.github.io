import type { AppRatingSummary, AppReview } from '../types/app';

/** أقصى طول لنص التقييم — نفس الحد المفروض في قواعد Firestore. */
export const REVIEW_TEXT_MAX = 1000;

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
