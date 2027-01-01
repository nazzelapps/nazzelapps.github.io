import { useEffect, useMemo, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import { Loader2, LogIn, MessageSquare, Send, ShieldCheck, Trash2 } from 'lucide-react';
import { checkAdminAccess, updateUserDisplayName } from '../services/authService';
import {
  deleteAppReview,
  loadReviewerAccounts,
  saveAppReview,
  subscribeToAppReviews,
} from '../services/reviewsService';
import type {
  AppEntry,
  AppReview,
  ReviewAuthorAccount,
  UserProfile,
} from '../types/app';
import {
  buildRatingSummary,
  computeSentimentBreakdown,
  formatPositivePercent,
  formatRatingAverage,
  formatReviewCount,
  formatReviewDate,
  isValidRealName,
  matchesSentiment,
  resolveReviewAuthorName,
  sanitizeReviewName,
  REVIEW_AUTHOR_NAME_MAX,
  REVIEW_TEXT_MAX,
  reviewAuthorLabel,
  validateReviewName,
  type ReviewNameMode,
  type ReviewSentiment,
} from '../utils/reviews';
import { StarPicker, StarRating } from './StarRating';

interface ReviewsSectionProps {
  app: AppEntry;
  currentUser: User | null;
  userProfile: UserProfile | null;
  onGoToLogin: () => void;
  onReviewsChanged: () => void;
  /** بيتنادى لما المستخدم يحفظ اسمه الحقيقي من التقييم، عشان «حسابي» يفضل متزامن. */
  onProfileNameSaved?: (name: string) => void;
}

interface StatusMessage {
  tone: 'ok' | 'error';
  text: string;
}

const NAME_MODE_OPTIONS: ReadonlyArray<{ id: ReviewNameMode; label: string }> = [
  { id: 'real', label: 'باسمي الحقيقي' },
  { id: 'alias', label: 'اسم مستعار' },
];

/** الاسم الخام في الحساب زي ما هو مكتوب (من غير أي تنسيق أو fallback). */
function rawAccountName(
  currentUser: User | null,
  userProfile: UserProfile | null,
): string {
  const fromProfile = userProfile?.displayName?.trim();
  if (fromProfile) {
    return fromProfile;
  }
  return currentUser?.displayName?.trim() ?? '';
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
  onProfileNameSaved,
}: ReviewsSectionProps) {
  const [reviews, setReviews] = useState<AppReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [draftRating, setDraftRating] = useState(0);
  const [draftText, setDraftText] = useState('');
  const [nameMode, setNameMode] = useState<ReviewNameMode>('real');
  const [realNameDraft, setRealNameDraft] = useState('');
  const [aliasDraft, setAliasDraft] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<StatusMessage | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [sentiment, setSentiment] = useState<ReviewSentiment>('all');
  const [isAdmin, setIsAdmin] = useState(false);
  const [authorAccounts, setAuthorAccounts] = useState<
    Record<string, ReviewAuthorAccount>
  >({});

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

  // الأدمن بس هو اللي بيشوف الحساب الحقيقي ورا الاسم المستعار.
  useEffect(() => {
    let active = true;

    if (!currentUser) {
      setIsAdmin(false);
      return () => {
        active = false;
      };
    }

    setIsAdmin(false);
    void checkAdminAccess(currentUser).then((allowed) => {
      if (active) {
        setIsAdmin(allowed);
      }
    });

    return () => {
      active = false;
    };
  }, [currentUser]);

  const myReview = currentUser
    ? reviews.find((review) => review.userId === currentUser.uid)
    : undefined;

  const accountName = rawAccountName(currentUser, userProfile);

  // الاسم الحقيقي: بنعبّي الحقل بالاسم العربي الموجود في الحساب (لو موجود)،
  // وبنحترم أي حاجة المستخدم كتبها بإيده.
  useEffect(() => {
    if (!accountName) {
      return;
    }
    setRealNameDraft((current) =>
      current.trim() ? current : isValidRealName(accountName) ? sanitizeReviewName(accountName) : '',
    );
  }, [accountName]);

  const mySignature = myReview
    ? `${myReview.id}:${myReview.updatedAt?.getTime() ?? 0}:${myReview.rating}:${myReview.isAlias ? 'alias' : 'real'}:${myReview.userName}:${myReview.text}`
    : 'none';

  useEffect(() => {
    if (myReview) {
      setDraftRating(myReview.rating);
      setDraftText(myReview.text);
      setNameMode(myReview.isAlias ? 'alias' : 'real');
      setAliasDraft(myReview.isAlias ? myReview.userName : '');
      if (!myReview.isAlias && isValidRealName(myReview.userName)) {
        setRealNameDraft(sanitizeReviewName(myReview.userName));
      }
      return;
    }
    setDraftRating(0);
    setDraftText('');
    setNameMode('real');
    setAliasDraft('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mySignature, app.id]);

  // الحساب الحقيقي بيتحمّل للأدمن بس، ولو مفيش تقييم باسم مستعار مفيش أي قراءة.
  const aliasAuthorIds = useMemo(
    () =>
      reviews
        .filter((review) => review.isAlias)
        .map((review) => review.userId),
    [reviews],
  );

  const aliasAuthorKey = aliasAuthorIds.join(',');

  useEffect(() => {
    let active = true;

    if (!isAdmin || !aliasAuthorKey) {
      setAuthorAccounts({});
      return () => {
        active = false;
      };
    }

    void loadReviewerAccounts(aliasAuthorIds).then((accounts) => {
      if (active) {
        setAuthorAccounts(accounts);
      }
    });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin, aliasAuthorKey]);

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

  const cleanAliasDraft = aliasDraft.trim().slice(0, REVIEW_AUTHOR_NAME_MAX);
  const cleanRealNameDraft = sanitizeReviewName(realNameDraft);
  const realNameReady = isValidRealName(cleanRealNameDraft);

  const previewName =
    nameMode === 'alias'
      ? cleanAliasDraft || 'لسه مختارتش اسم'
      : realNameReady
        ? cleanRealNameDraft
        : 'لسه مختارتش اسم';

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

    const nameCheck = validateReviewName(nameMode, realNameDraft, aliasDraft);
    if (!nameCheck.valid) {
      setStatus({
        tone: 'error',
        text: nameCheck.error ?? 'راجع الاسم اللي هيظهر مع تقييمك.',
      });
      return;
    }

    setSubmitting(true);
    setStatus(null);

    try {
      // الاسم الحقيقي بيتحفظ في الحساب كمان، عشان يفضل معاه في التقييمات الجاية.
      if (nameMode === 'real' && cleanRealNameDraft !== accountName) {
        try {
          const savedName = await updateUserDisplayName(
            currentUser,
            cleanRealNameDraft,
          );
          onProfileNameSaved?.(savedName);
        } catch {
          // لو حفظ الاسم في الحساب فشل، التقييم نفسه لسه بيتحفظ بالاسم الصح.
        }
      }

      await saveAppReview(currentUser, {
        appId: app.id,
        userName: resolveReviewAuthorName(nameMode, cleanRealNameDraft, aliasDraft),
        isAlias: nameMode === 'alias',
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2
          id="nazzel-reviews-title"
          className="text-xl font-bold text-nazzel-text"
        >
          التقييمات
        </h2>

        {summary.count > 0 ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-base font-bold leading-none text-nazzel-text tabular-nums">
              {formatRatingAverage(summary.average)}
            </span>
            <StarRating value={summary.average} size="sm" />
            <span className="text-xs font-normal text-nazzel-muted">
              ({formatReviewCount(summary.count)})
            </span>
            {summary.count > 1 && (
              <span className="rounded-lg bg-nazzel-green-soft px-2 py-0.5 text-xs font-bold text-nazzel-text tabular-nums">
                {formatPositivePercent(sentimentBreakdown.positivePercent)}
              </span>
            )}
          </div>
        ) : (
          <span className="text-xs font-normal text-nazzel-muted">
            لا تقييمات بعد
          </span>
        )}
      </div>

      {currentUser ? (
        <form
          onSubmit={handleSubmit}
          className="mt-4 rounded-xl border border-nazzel-border bg-nazzel-bg/70 p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-nazzel-text">
                {myReview ? 'عدّل تقييمك' : 'قيّم التطبيق'}
              </p>
              <p className="mt-0.5 text-xs font-normal text-nazzel-muted">
                تقييمك هيظهر باسم:{' '}
                <span className="font-bold text-nazzel-text">{previewName}</span>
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

          <div className="mt-4 rounded-xl border border-nazzel-border bg-nazzel-card p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-nazzel-text">
                تحب تقييمك يظهر باسم إيه؟
              </p>
              <div
                role="group"
                aria-label="طريقة عرض اسمك مع التقييم"
                className="flex flex-wrap items-center gap-2"
              >
                {NAME_MODE_OPTIONS.map((option) => {
                  const active = nameMode === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => {
                        setNameMode(option.id);
                        setStatus(null);
                      }}
                      aria-pressed={active}
                      disabled={submitting}
                      className={`inline-flex h-9 shrink-0 items-center whitespace-nowrap rounded-lg border px-3 text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nazzel-green disabled:cursor-not-allowed disabled:opacity-60 ${
                        active
                          ? 'border-transparent bg-nazzel-header text-nazzel-header-text'
                          : 'border-nazzel-border bg-nazzel-card text-nazzel-muted hover:bg-nazzel-green-soft hover:text-nazzel-text'
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {nameMode === 'alias' ? (
              <div className="mt-3">
                <label
                  htmlFor="nazzel-review-alias"
                  className="block text-xs font-semibold text-nazzel-text"
                >
                  الاسم المستعار
                </label>
                <input
                  id="nazzel-review-alias"
                  type="text"
                  value={aliasDraft}
                  onChange={(event) => {
                    setAliasDraft(
                      event.target.value.slice(0, REVIEW_AUTHOR_NAME_MAX),
                    );
                    setStatus(null);
                  }}
                  maxLength={REVIEW_AUTHOR_NAME_MAX}
                  disabled={submitting}
                  placeholder="مثال: أبو حمزة"
                  autoComplete="off"
                  className="mt-1.5 w-full rounded-lg border border-nazzel-border bg-nazzel-card px-3.5 py-2.5 text-right text-sm text-nazzel-text placeholder:text-nazzel-muted/75 transition-colors focus:border-nazzel-green focus:outline-none focus:ring-2 focus:ring-nazzel-green/20 disabled:opacity-60"
                />
                <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-normal text-nazzel-muted tabular-nums">
                    {aliasDraft.length} / {REVIEW_AUTHOR_NAME_MAX}
                  </span>
                  <span className="text-xs font-normal text-nazzel-muted">
                    حسابك الحقيقي مش هيظهر للناس — الأدمن بس هو اللي يقدر
                    يشوفه.
                  </span>
                </div>
              </div>
            ) : (
              <div className="mt-3">
                <label
                  htmlFor="nazzel-review-real-name"
                  className="block text-xs font-semibold text-nazzel-text"
                >
                  اسمك الحقيقي
                </label>
                <input
                  id="nazzel-review-real-name"
                  type="text"
                  value={realNameDraft}
                  onChange={(event) => {
                    setRealNameDraft(
                      event.target.value.slice(0, REVIEW_AUTHOR_NAME_MAX),
                    );
                    setStatus(null);
                  }}
                  maxLength={REVIEW_AUTHOR_NAME_MAX}
                  required
                  disabled={submitting}
                  placeholder="مثال: أحمد محمود"
                  autoComplete="name"
                  aria-invalid={realNameDraft.trim().length > 0 && !realNameReady}
                  aria-describedby="nazzel-review-real-name-hint"
                  className="mt-1.5 w-full rounded-lg border border-nazzel-border bg-nazzel-card px-3.5 py-2.5 text-right text-sm text-nazzel-text placeholder:text-nazzel-muted/75 transition-colors focus:border-nazzel-green focus:outline-none focus:ring-2 focus:ring-nazzel-green/20 disabled:opacity-60"
                />
                <div
                  id="nazzel-review-real-name-hint"
                  className="mt-1 flex flex-wrap items-center justify-between gap-2"
                >
                  <span className="text-xs font-normal text-nazzel-muted tabular-nums">
                    {realNameDraft.length} / {REVIEW_AUTHOR_NAME_MAX}
                  </span>
                  <span className="text-xs font-normal text-nazzel-muted">
                    {realNameReady
                      ? 'الاسم ده هيظهر مع تقييمك وهيتحفظ في حسابك. عايز تخفيه؟ اختار «اسم مستعار».'
                      : 'اكتب اسمك بالحروف العربية عشان يظهر مع تقييمك — الحفظ مقفول لحد ما تكتبه.'}
                  </span>
                </div>
              </div>
            )}
          </div>

          <label
            htmlFor="nazzel-review-text"
            className="mt-4 block text-xs font-semibold text-nazzel-text"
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
            className="mt-1.5 w-full resize-y rounded-lg border border-nazzel-border bg-nazzel-card px-3.5 py-2.5 text-right text-sm leading-relaxed text-nazzel-text placeholder:text-nazzel-muted/75 transition-colors focus:border-nazzel-green focus:outline-none focus:ring-2 focus:ring-nazzel-green/20 disabled:opacity-60"
          />
          <div className="mt-1 flex items-center justify-between gap-3">
            <span className="text-xs font-normal text-nazzel-muted tabular-nums">
              {draftText.length} / {REVIEW_TEXT_MAX}
            </span>
            {myReview && (
              <span className="text-xs font-normal text-nazzel-muted">
                آخر تعديل: {formatReviewDate(myReview.updatedAt ?? myReview.createdAt)}
              </span>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            <button
              type="submit"
              disabled={
                submitting ||
                draftRating < 1 ||
                (nameMode === 'real' && !realNameReady)
              }
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-nazzel-green px-5 py-2.5 text-sm font-bold text-nazzel-on-primary transition-colors hover:bg-nazzel-green-hover disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nazzel-green cursor-pointer"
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
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-nazzel-border bg-nazzel-card px-4 py-2.5 text-sm font-semibold text-nazzel-muted transition-colors hover:text-[var(--nazzel-danger)] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nazzel-green cursor-pointer"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>احذف تقييمي</span>
              </button>
            )}

            {myReview && confirmingDelete && (
              <span className="inline-flex flex-wrap items-center gap-2 text-xs font-semibold text-nazzel-text">
                <span>متأكد إنك عايز تحذفه؟</span>
                <button
                  type="button"
                  onClick={() => void handleDelete()}
                  disabled={submitting}
                  className="inline-flex min-h-[38px] items-center rounded-lg bg-[var(--nazzel-danger)] px-3 py-1.5 text-xs font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
                >
                  أيوه، احذف
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(false)}
                  disabled={submitting}
                  className="inline-flex min-h-[38px] items-center rounded-lg border border-nazzel-border px-3 py-1.5 text-xs font-semibold text-nazzel-muted transition-colors hover:text-nazzel-text disabled:opacity-60 cursor-pointer"
                >
                  إلغاء
                </button>
              </span>
            )}
          </div>

          {status && (
            <p
              role="status"
              className={`mt-3 text-xs font-semibold ${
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
        <div className="mt-4 flex flex-col items-start gap-3 rounded-xl border border-dashed border-nazzel-border-strong/70 bg-nazzel-bg/60 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <p className="text-sm font-bold text-nazzel-text">
              عايز تقيّم التطبيق؟
            </p>
            <p className="mt-0.5 text-xs font-normal text-nazzel-muted">
              سجّل دخولك الأول، وتقييمك هيظهر باسمك أو باسم مستعار تختاره،
              وهتقدر تعدّله في أي وقت.
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToLogin}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-lg bg-nazzel-green px-5 py-2.5 text-sm font-bold text-nazzel-on-primary transition-colors hover:bg-nazzel-green-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nazzel-green cursor-pointer"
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
                  className={`inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3.5 text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nazzel-green ${
                    active
                      ? 'border-transparent bg-nazzel-header text-nazzel-header-text'
                      : 'border-nazzel-border bg-nazzel-card text-nazzel-muted hover:bg-nazzel-green-soft hover:text-nazzel-text'
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    className={`rounded-lg px-1.5 py-0.5 text-xs font-bold tabular-nums ${
                      active
                        ? 'bg-white/15 text-nazzel-header-text'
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
            <p className="text-xs font-normal text-nazzel-muted">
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
                className="h-[86px] w-full animate-pulse rounded-xl bg-nazzel-green-soft/60"
              />
            ))}
          </div>
        )}

        {!loading && loadError && (
          <p className="rounded-xl border border-nazzel-border bg-nazzel-bg/70 px-4 py-3 text-xs font-semibold text-nazzel-muted">
            تعذّر تحميل التقييمات دلوقتي. حدّث الصفحة وجرّب تاني.
          </p>
        )}

        {!loading && !loadError && reviews.length === 0 && (
          <div className="rounded-xl border border-nazzel-border bg-nazzel-bg/60 px-4 py-6 text-center">
            <MessageSquare
              className="mx-auto h-7 w-7 text-nazzel-muted"
              aria-hidden="true"
            />
            <p className="mt-2 text-sm font-semibold text-nazzel-text">
              لسه مفيش تقييمات على التطبيق ده
            </p>
            <p className="mt-1 text-xs font-normal text-nazzel-muted">
              كن أول واحد يشارك رأيه.
            </p>
          </div>
        )}

        {!loading && !loadError && reviews.length > 0 && visibleReviews.length === 0 && (
          <p className="rounded-xl border border-nazzel-border bg-nazzel-bg/60 px-4 py-5 text-center text-xs font-semibold text-nazzel-muted">
            مفيش تقييمات في القسم ده لسه.
          </p>
        )}

        {!loading && !loadError && visibleReviews.length > 0 && (
          <ul className="space-y-3">
            {visibleReviews.map((review) => {
              const isOwn = review.userId === currentUser?.uid;
              const reviewerName = reviewAuthorLabel(review);
              const authorAccount = authorAccounts[review.userId];
              const showAuthorAccount = isAdmin && review.isAlias;

              return (
                <li
                  key={review.id}
                  className="rounded-xl border border-nazzel-border bg-nazzel-card p-4"
                >
                  <div className="flex items-start gap-3">
                    {review.userPhotoUrl && !review.isAlias ? (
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
                        {getInitial(reviewerName)}
                      </span>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="text-sm font-bold text-nazzel-text">
                          {reviewerName}
                        </span>
                        {isOwn && (
                          <span className="rounded-lg bg-nazzel-green-soft px-2 py-0.5 text-xs font-bold text-nazzel-text">
                            تقييمك
                          </span>
                        )}
                        <span className="text-xs font-normal text-nazzel-muted">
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
                        <p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-nazzel-text">
                          {review.text}
                        </p>
                      )}

                      {showAuthorAccount && (
                        <div className="mt-2.5 rounded-lg border border-dashed border-nazzel-border-strong/70 bg-nazzel-bg/60 px-3 py-2">
                          <p className="flex items-center gap-1.5 text-xs font-bold text-nazzel-text">
                            <ShieldCheck
                              className="h-3.5 w-3.5 shrink-0 text-nazzel-green"
                              aria-hidden="true"
                            />
                            <span>الحساب الحقيقي — للأدمن فقط</span>
                          </p>
                          {authorAccount ? (
                            <p className="mt-1 text-xs font-normal text-nazzel-muted">
                              {authorAccount.displayName || 'بدون اسم'}{' '}
                              <span aria-hidden="true">·</span>{' '}
                              <span dir="ltr" className="inline-block break-all">
                                {authorAccount.email || 'بدون إيميل'}
                              </span>
                            </p>
                          ) : (
                            <p className="mt-1 text-xs font-normal text-nazzel-muted">
                              بيانات الحساب مش متاحة دلوقتي.
                            </p>
                          )}
                          <p
                            dir="ltr"
                            className="mt-0.5 break-all text-[11px] font-normal text-nazzel-muted/80"
                          >
                            UID: {review.userId}
                          </p>
                        </div>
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
