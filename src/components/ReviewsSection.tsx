import { useEffect, useMemo, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import { Loader2, LogIn, MessageSquare, Send, Trash2 } from 'lucide-react';
import {
  deleteAppReview,
  saveAppReview,
  subscribeToAppReviews,
} from '../services/reviewsService';
import type { AppEntry, AppReview, UserProfile } from '../types/app';
import {
  buildRatingSummary,
  computeSentimentBreakdown,
  formatPositivePercent,
  formatRatingAverage,
  formatReviewCount,
  formatReviewDate,
  matchesSentiment,
  REVIEW_TEXT_MAX,
  type ReviewSentiment,
} from '../utils/reviews';
import { StarPicker, StarRating } from './StarRating';

interface ReviewsSectionProps {
  app: AppEntry;
  currentUser: User | null;
  userProfile: UserProfile | null;
  onGoToLogin: () => void;
  onReviewsChanged: () => void;
}

interface StatusMessage {
  tone: 'ok' | 'error';
  text: string;
}

function resolveDisplayName(
  currentUser: User | null,
  userProfile: UserProfile | null,
): string {
  const fromProfile = userProfile?.displayName?.trim();
  if (fromProfile) {
    return fromProfile;
  }
  const fromUser = currentUser?.displayName?.trim();
  if (fromUser) {
    return fromUser;
  }
  const email = currentUser?.email?.trim();
  if (email) {
    return email.split('@')[0];
  }
  return 'مستخدم نزّل';
}

function getInitial(name: string): string {
  const trimmed = name.trim();
  return trimmed ? Array.from(trimmed)[0] : 'ن';
}

export function ReviewsSection({
  app,
  currentUser,
  userProfile,
  onGoToLogin,
  onReviewsChanged,
}: ReviewsSectionProps) {
  const [reviews, setReviews] = useState<AppReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [draftRating, setDraftRating] = useState(0);
  const [draftText, setDraftText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<StatusMessage | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [sentiment, setSentiment] = useState<ReviewSentiment>('all');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(false);
    setReviews([]);

    const unsubscribe = subscribeToAppReviews(
      app.id,
      (nextReviews) => {
        if (!active) {
          return;
        }
        setReviews(nextReviews);
        setLoading(false);
      },
      () => {
        if (!active) {
          return;
        }
        setLoadError(true);
        setLoading(false);
      },
    );

    return () => {
      active = false;
      unsubscribe();
    };
  }, [app.id]);

  const myReview = currentUser
    ? reviews.find((review) => review.userId === currentUser.uid)
    : undefined;

  const mySignature = myReview
    ? `${myReview.id}:${myReview.updatedAt?.getTime() ?? 0}:${myReview.rating}:${myReview.text}`
    : 'none';

  useEffect(() => {
    if (myReview) {
      setDraftRating(myReview.rating);
      setDraftText(myReview.text);
      return;
    }
    setDraftRating(0);
    setDraftText('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mySignature, app.id]);

  const summary = useMemo(
    () => buildRatingSummary(app.id, reviews.map((review) => review.rating)),
    [app.id, reviews],
  );

  const sentimentBreakdown = useMemo(
    () => computeSentimentBreakdown(reviews.map((review) => review.rating)),
    [reviews],
  );

  const visibleReviews = useMemo(() => {
    const filtered = reviews.filter((review) =>
      matchesSentiment(review.rating, sentiment),
    );
    if (myReview && !filtered.some((review) => review.id === myReview.id)) {
      return [myReview, ...filtered];
    }
    return filtered;
  }, [reviews, sentiment, myReview]);

  const isOwnReviewPinned = Boolean(
    myReview &&
      sentiment !== 'all' &&
      !matchesSentiment(myReview.rating, sentiment),
  );

  const displayName = resolveDisplayName(currentUser, userProfile);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!currentUser) {
      onGoToLogin();
      return;
    }
    if (draftRating < 1) {
      setStatus({ tone: 'error', text: 'اختار عدد النجوم الأول (من 1 لـ 5).' });
      return;
    }

    setSubmitting(true);
    setStatus(null);

    try {
      await saveAppReview(currentUser, {
        appId: app.id,
        userName: displayName,
        rating: draftRating,
        text: draftText,
      });
      setStatus({
        tone: 'ok',
        text: myReview ? 'تم تعديل تقييمك.' : 'تم نشر تقييمك، شكراً لك.',
      });
      onReviewsChanged();
    } catch {
      setStatus({
        tone: 'error',
        text: 'ماحصلش حفظ التقييم. اتأكد من اتصالك وجرّب تاني.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!currentUser) {
      return;
    }

    setSubmitting(true);
    setStatus(null);

    try {
      await deleteAppReview(currentUser.uid, app.id);
      setConfirmingDelete(false);
      setStatus({ tone: 'ok', text: 'تم حذف تقييمك.' });
      onReviewsChanged();
    } catch {
      setStatus({ tone: 'error', text: 'ماحصلش حذف التقييم. جرّب تاني.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      className="mt-7 border-t border-nazzel-border pt-6"
      aria-labelledby="nazzel-reviews-title"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2
          id="nazzel-reviews-title"
          className="text-lg font-bold text-nazzel-text"
        >
          التقييمات
        </h2>

        {summary.count > 0 ? (
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-2xl font-extrabold leading-none text-nazzel-text tabular-nums">
              {formatRatingAverage(summary.average)}
            </span>
            <div className="flex flex-col gap-0.5">
              <StarRating value={summary.average} size="md" />
              <span className="text-[12px] font-normal text-nazzel-muted">
                {formatReviewCount(summary.count)}
              </span>
            </div>
            <span className="rounded-full bg-nazzel-green-soft px-2.5 py-1 text-[11px] font-bold text-nazzel-green tabular-nums">
              {formatPositivePercent(sentimentBreakdown.positivePercent)}
            </span>
          </div>
        ) : (
          <span className="text-[13px] font-normal text-nazzel-muted">
            لا تقييمات بعد
          </span>
        )}
      </div>

      {currentUser ? (
        <form
          onSubmit={handleSubmit}
          className="mt-4 rounded-[14px] border border-nazzel-border bg-nazzel-bg/70 p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-nazzel-text">
                {myReview ? 'عدّل تقييمك' : 'قيّم التطبيق'}
              </p>
              <p className="mt-0.5 text-[12px] font-normal text-nazzel-muted">
                تقييمك هيظهر باسمك: {displayName}
              </p>
            </div>
            <StarPicker
              value={draftRating}
              onChange={(next) => {
                setDraftRating(next);
                setStatus(null);
              }}
              disabled={submitting}
              size="lg"
            />
          </div>

          <label
            htmlFor="nazzel-review-text"
            className="mt-4 block text-[13px] font-semibold text-nazzel-text"
          >
            رأيك في التطبيق (اختياري)
          </label>
          <textarea
            id="nazzel-review-text"
            value={draftText}
            onChange={(event) => {
              setDraftText(event.target.value.slice(0, REVIEW_TEXT_MAX));
              setStatus(null);
            }}
            rows={3}
            maxLength={REVIEW_TEXT_MAX}
            disabled={submitting}
            placeholder="اكتب تجربتك مع التطبيق في سطرين…"
            className="mt-1.5 w-full resize-y rounded-[11px] border border-nazzel-border bg-nazzel-card px-3.5 py-2.5 text-right text-sm leading-relaxed text-nazzel-text placeholder:text-nazzel-muted/75 transition-colors focus:border-nazzel-green focus:outline-none focus:ring-2 focus:ring-nazzel-green/20 disabled:opacity-60"
          />
          <div className="mt-1 flex items-center justify-between gap-3">
            <span className="text-[11px] font-normal text-nazzel-muted tabular-nums">
              {draftText.length} / {REVIEW_TEXT_MAX}
            </span>
            {myReview && (
              <span className="text-[11px] font-normal text-nazzel-muted">
                آخر تعديل: {formatReviewDate(myReview.updatedAt ?? myReview.createdAt)}
              </span>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            <button
              type="submit"
              disabled={submitting || draftRating < 1}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[10px] bg-nazzel-green px-5 py-2.5 text-sm font-bold text-nazzel-on-primary transition-colors hover:bg-nazzel-green-hover disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nazzel-green cursor-pointer"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Send className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{myReview ? 'عدّل تقييمك' : 'أضف تقييمك'}</span>
            </button>

            {myReview && !confirmingDelete && (
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                disabled={submitting}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] border border-nazzel-border bg-nazzel-card px-4 py-2.5 text-sm font-semibold text-nazzel-muted transition-colors hover:text-[var(--nazzel-danger)] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nazzel-green cursor-pointer"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>احذف تقييمي</span>
              </button>
            )}

            {myReview && confirmingDelete && (
              <span className="inline-flex flex-wrap items-center gap-2 text-[13px] font-semibold text-nazzel-text">
                <span>متأكد إنك عايز تحذفه؟</span>
                <button
                  type="button"
                  onClick={() => void handleDelete()}
                  disabled={submitting}
                  className="inline-flex min-h-[38px] items-center rounded-[9px] bg-[var(--nazzel-danger)] px-3 py-1.5 text-[13px] font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
                >
                  أيوه، احذف
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(false)}
                  disabled={submitting}
                  className="inline-flex min-h-[38px] items-center rounded-[9px] border border-nazzel-border px-3 py-1.5 text-[13px] font-semibold text-nazzel-muted transition-colors hover:text-nazzel-text disabled:opacity-60 cursor-pointer"
                >
                  إلغاء
                </button>
              </span>
            )}
          </div>

          {status && (
            <p
              role="status"
              className={`mt-3 text-[13px] font-semibold ${
                status.tone === 'ok'
                  ? 'text-nazzel-green'
                  : 'text-[var(--nazzel-danger)]'
              }`}
            >
              {status.text}
            </p>
          )}
        </form>
      ) : (
        <div className="mt-4 flex flex-col items-start gap-3 rounded-[14px] border border-dashed border-nazzel-border-strong/70 bg-nazzel-bg/60 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <p className="text-sm font-bold text-nazzel-text">
              عايز تقيّم التطبيق؟
            </p>
            <p className="mt-0.5 text-[13px] font-normal text-nazzel-muted">
              سجّل دخولك الأول، وتقييمك هيظهر باسمك وهتقدر تعدّله في أي وقت.
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToLogin}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-[10px] bg-nazzel-green px-5 py-2.5 text-sm font-bold text-nazzel-on-primary transition-colors hover:bg-nazzel-green-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nazzel-green cursor-pointer"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            <span>تسجيل الدخول</span>
          </button>
        </div>
      )}

      {!loading && !loadError && reviews.length > 0 && (
        <div className="mt-5 space-y-2">
          <div
            role="group"
            aria-label="تصفية التقييمات"
            className="no-scrollbar flex flex-wrap items-center gap-2"
          >
            {(
              [
                { id: 'all' as ReviewSentiment, label: 'الكل', count: sentimentBreakdown.total },
                { id: 'positive' as ReviewSentiment, label: 'إيجابي', count: sentimentBreakdown.positive },
                { id: 'neutral' as ReviewSentiment, label: 'متوسط', count: sentimentBreakdown.neutral },
                { id: 'negative' as ReviewSentiment, label: 'سلبي', count: sentimentBreakdown.negative },
              ] as const
            ).map((item) => {
              const active = sentiment === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSentiment(item.id)}
                  aria-pressed={active}
                  className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[10px] border px-3.5 py-1.5 text-[13px] font-semibold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nazzel-green ${
                    active
                      ? 'border-transparent bg-nazzel-green text-nazzel-on-primary'
                      : 'border-nazzel-border bg-nazzel-card text-nazzel-muted hover:bg-nazzel-green-soft hover:text-nazzel-text'
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold tabular-nums ${
                      active
                        ? 'bg-black/15 text-nazzel-on-primary'
                        : 'bg-nazzel-green-soft text-nazzel-text'
                    }`}
                  >
                    {item.count}
                  </span>
                </button>
              );
            })}
          </div>

          {isOwnReviewPinned && (
            <p className="text-[11px] font-normal text-nazzel-muted">
              تقييمك ظاهر في القائمة على طول، حتى لو مش داخل في التصفية الحالية.
            </p>
          )}
        </div>
      )}

      <div className="mt-5">
        {loading && (
          <div className="space-y-3">
            {[0, 1].map((item) => (
              <div
                key={item}
                className="h-[86px] w-full animate-pulse rounded-[12px] bg-nazzel-green-soft/60"
              />
            ))}
          </div>
        )}

        {!loading && loadError && (
          <p className="rounded-[12px] border border-nazzel-border bg-nazzel-bg/70 px-4 py-3 text-[13px] font-semibold text-nazzel-muted">
            تعذّر تحميل التقييمات دلوقتي. حدّث الصفحة وجرّب تاني.
          </p>
        )}

        {!loading && !loadError && reviews.length === 0 && (
          <div className="rounded-[12px] border border-nazzel-border bg-nazzel-bg/60 px-4 py-6 text-center">
            <MessageSquare
              className="mx-auto h-7 w-7 text-nazzel-muted"
              aria-hidden="true"
            />
            <p className="mt-2 text-sm font-semibold text-nazzel-text">
              لسه مفيش تقييمات على التطبيق ده
            </p>
            <p className="mt-1 text-[13px] font-normal text-nazzel-muted">
              كن أول واحد يشارك رأيه.
            </p>
          </div>
        )}

        {!loading && !loadError && reviews.length > 0 && visibleReviews.length === 0 && (
          <p className="rounded-[12px] border border-nazzel-border bg-nazzel-bg/60 px-4 py-5 text-center text-[13px] font-semibold text-nazzel-muted">
            مفيش تقييمات في القسم ده لسه.
          </p>
        )}

        {!loading && !loadError && visibleReviews.length > 0 && (
          <ul className="space-y-3">
            {visibleReviews.map((review) => {
              const isOwn = review.userId === currentUser?.uid;
              return (
                <li
                  key={review.id}
                  className="rounded-[12px] border border-nazzel-border bg-nazzel-card p-4"
                >
                  <div className="flex items-start gap-3">
                    {review.userPhotoUrl ? (
                      <img
                        src={review.userPhotoUrl}
                        alt=""
                        loading="lazy"
                        className="h-9 w-9 shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-nazzel-green-soft text-sm font-bold text-nazzel-green"
                      >
                        {getInitial(review.userName)}
                      </span>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="text-sm font-bold text-nazzel-text">
                          {review.userName}
                        </span>
                        {isOwn && (
                          <span className="rounded-full bg-nazzel-green-soft px-2 py-0.5 text-[10px] font-bold text-nazzel-green">
                            تقييمك
                          </span>
                        )}
                        <span className="text-[11px] font-normal text-nazzel-muted">
                          {formatReviewDate(review.createdAt)}
                        </span>
                      </div>

                      <StarRating
                        value={review.rating}
                        size="xs"
                        className="mt-1"
                        label={`${review.rating} من 5`}
                      />

                      {review.text && (
                        <p className="mt-2 whitespace-pre-line break-words text-[14px] leading-relaxed text-nazzel-text">
                          {review.text}
                        </p>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
