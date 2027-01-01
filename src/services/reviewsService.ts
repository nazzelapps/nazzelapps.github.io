import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { db } from '../firebase';
import type { AppReview, RatingSummaryMap } from '../types/app';
import { formatArabicConsoleError } from '../utils/access';
import {
  buildRatingSummary,
  REVIEW_TEXT_MAX,
  reviewDocId,
  sortReviewsNewestFirst,
} from '../utils/reviews';

const REVIEWS_COLLECTION = 'reviews';
const SUMMARY_SCAN_LIMIT = 1000;
const APP_REVIEWS_LIMIT = 60;

function toDateValue(value: unknown): Date | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  if (
    typeof value === 'object' &&
    value !== null &&
    'toDate' in value &&
    typeof (value as { toDate: () => Date }).toDate === 'function'
  ) {
    try {
      const converted = (value as { toDate: () => Date }).toDate();
      return Number.isNaN(converted.getTime()) ? null : converted;
    } catch {
      return null;
    }
  }
  return null;
}

function readString(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') {
    return '';
  }
  return value.trim().slice(0, maxLength);
}

/** يقرأ مستند تقييم ويتحقق من صحته قبل عرضه. */
export function sanitizeReview(
  id: string,
  data: Record<string, unknown>,
): AppReview | null {
  const appId = readString(data.appId, 128);
  const userId = readString(data.userId, 128);
  const rating = Number(data.rating);

  if (!id || !appId || !userId) {
    return null;
  }
  if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
    return null;
  }

  const userName = readString(data.userName, 60) || 'مستخدم نزّل';
  const photo = readString(data.userPhotoUrl, 500);

  return {
    id,
    appId,
    userId,
    userName,
    ...(photo ? { userPhotoUrl: photo } : {}),
    rating: Math.round(rating),
    text: readString(data.text, REVIEW_TEXT_MAX),
    createdAt: toDateValue(data.createdAt),
    updatedAt: toDateValue(data.updatedAt),
  };
}

/** يحمّل كل التقييمات مرة واحدة ويبني ملخص لكل تطبيق (متوسط + عدد). */
export async function loadRatingSummaries(): Promise<RatingSummaryMap> {
  try {
    const snapshot = await getDocs(
      query(collection(db, REVIEWS_COLLECTION), limit(SUMMARY_SCAN_LIMIT)),
    );

    const grouped = new Map<string, number[]>();
    snapshot.forEach((docSnap) => {
      const review = sanitizeReview(
        docSnap.id,
        docSnap.data() as Record<string, unknown>,
      );
      if (!review) {
        return;
      }
      const ratings = grouped.get(review.appId) ?? [];
      ratings.push(review.rating);
      grouped.set(review.appId, ratings);
    });

    const summaries: RatingSummaryMap = {};
    grouped.forEach((ratings, appId) => {
      summaries[appId] = buildRatingSummary(appId, ratings);
    });
    return summaries;
  } catch (error) {
    console.error(
      formatArabicConsoleError('تعذّر تحميل ملخص التقييمات من Firestore', error),
    );
    return {};
  }
}

/** اشتراك حي في تقييمات تطبيق واحد. */
export function subscribeToAppReviews(
  appId: string,
  onChange: (reviews: AppReview[]) => void,
  onError?: (error: unknown) => void,
): () => void {
  const reviewsQuery = query(
    collection(db, REVIEWS_COLLECTION),
    where('appId', '==', appId),
    limit(APP_REVIEWS_LIMIT),
  );

  return onSnapshot(
    reviewsQuery,
    (snapshot) => {
      const reviews: AppReview[] = [];
      snapshot.forEach((docSnap) => {
        const review = sanitizeReview(
          docSnap.id,
          docSnap.data() as Record<string, unknown>,
        );
        if (review) {
          reviews.push(review);
        }
      });
      onChange(sortReviewsNewestFirst(reviews));
    },
    (error) => {
      console.error(
        formatArabicConsoleError('تعذّر متابعة تقييمات التطبيق', error),
      );
      onError?.(error);
    },
  );
}

export interface SaveReviewInput {
  appId: string;
  userName: string;
  rating: number;
  text: string;
}

/** ينشئ تقييم المستخدم أو يعدّله (نفس المستند: uid_appId). */
export async function saveAppReview(
  user: User,
  input: SaveReviewInput,
): Promise<void> {
  const reviewId = reviewDocId(user.uid, input.appId);
  const reviewRef = doc(db, REVIEWS_COLLECTION, reviewId);
  const existingSnap = await getDoc(reviewRef);
  const createdAt = existingSnap.exists()
    ? existingSnap.data().createdAt
    : serverTimestamp();

  const payload: Record<string, unknown> = {
    appId: input.appId,
    userId: user.uid,
    userName:
      input.userName.trim().slice(0, 60) || user.displayName || 'مستخدم نزّل',
    rating: Math.min(5, Math.max(1, Math.round(input.rating))),
    text: input.text.trim().slice(0, REVIEW_TEXT_MAX),
    createdAt,
    updatedAt: serverTimestamp(),
  };

  if (user.photoURL) {
    payload.userPhotoUrl = user.photoURL.slice(0, 500);
  }

  try {
    await setDoc(reviewRef, payload);
  } catch (error) {
    console.error(
      formatArabicConsoleError('تعذّر حفظ التقييم في Firestore', error),
    );
    throw error;
  }
}

/** يحذف تقييم المستخدم لنفسه. */
export async function deleteAppReview(
  userId: string,
  appId: string,
): Promise<void> {
  try {
    await deleteDoc(doc(db, REVIEWS_COLLECTION, reviewDocId(userId, appId)));
  } catch (error) {
    console.error(
      formatArabicConsoleError('تعذّر حذف التقييم من Firestore', error),
    );
    throw error;
  }
}
