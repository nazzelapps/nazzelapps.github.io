import type { User } from 'firebase/auth';
import { ArrowRight, Check, Clock, Download } from 'lucide-react';
import type {
  AppEntry,
  AppRatingSummary,
  AppStats,
  UserProfile,
} from '../types/app';
import {
  formatArabicDisplayName,
  formatDownloadsLabel,
  formatPlatforms,
  formatSizeMb,
  formatUpdatedAt,
  formatVisitsLabel,
  isComingSoon,
  stripFeatureNumbering,
} from '../utils/apps';
import { formatRatingAverage, formatReviewCount } from '../utils/reviews';
import { AppIcon } from './AppIcon';
import { ReviewsSection } from './ReviewsSection';
import { ShareAppButton } from './ShareAppButton';
import { StarRating } from './StarRating';

interface AppDetailViewProps {
  app: AppEntry | undefined;
  rating?: AppRatingSummary;
  stats?: AppStats;
  currentUser: User | null;
  userProfile: UserProfile | null;
  onBack: () => void;
  onDownload: (app: AppEntry) => void;
  onGoToLogin: () => void;
  onReviewsChanged: () => void;
  /** يبلّغ الأب إن المستخدم حفظ اسمه الحقيقي من فورم التقييم. */
  onProfileNameSaved?: (name: string) => void;
}

export function AppDetailView({
  app,
  rating,
  stats,
  currentUser,
  userProfile,
  onBack,
  onDownload,
  onGoToLogin,
  onReviewsChanged,
  onProfileNameSaved,
}: AppDetailViewProps) {
  if (!app) {
    return null;
  }

  const visitsLabel = formatVisitsLabel(stats?.visits ?? 0);
  const developerLabel = formatArabicDisplayName(app.developerName, 'مطوّر عربي');
  const comingSoon = isComingSoon(app);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-7 pb-8 sm:px-6 sm:pt-10 lg:px-8">
      <button
        type="button"
        onClick={onBack}
        className="group inline-flex min-h-[44px] items-center gap-2 rounded-lg px-1 py-2 text-sm font-semibold text-nazzel-muted transition-colors hover:text-nazzel-green focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nazzel-green cursor-pointer"
      >
        <ArrowRight
          className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
          aria-hidden="true"
        />
        <span>رجوع للتطبيقات</span>
      </button>

      <article className="nazzel-card nazzel-enter mt-4 p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-6">
          <AppIcon
            nameAr={app.nameAr}
            iconUrl={app.iconUrl}
            category={app.category}
            size="xl"
          />
          <div className="min-w-0 flex-1 pt-0.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-bold leading-tight text-nazzel-text">
                {app.nameAr}
              </h1>
              <span className="rounded-lg bg-nazzel-green-soft px-2.5 py-1 text-xs font-semibold text-nazzel-text">
                {app.category}
              </span>
            </div>
            <p className="mt-1 text-sm font-normal text-nazzel-muted">
              {developerLabel}
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-semibold text-nazzel-text tabular-nums">
              {rating && rating.count > 0 ? (
                <span className="inline-flex items-center gap-1.5">
                  <StarRating
                    value={rating.average}
                    size="sm"
                    label={`متوسط التقييم ${formatRatingAverage(rating.average)} من 5`}
                  />
                  <span>{formatRatingAverage(rating.average)}</span>
                  <span className="font-normal text-nazzel-muted">
                    ({formatReviewCount(rating.count)})
                  </span>
                </span>
              ) : (
                <span className="font-normal text-nazzel-muted">
                  لا تقييمات بعد
                </span>
              )}
              <span aria-hidden="true" className="text-nazzel-muted">
                ·
              </span>
              <span className="font-normal text-nazzel-muted">
                {formatDownloadsLabel(stats?.downloads ?? 0)}
              </span>
              {visitsLabel && (
                <>
                  <span aria-hidden="true" className="text-nazzel-muted">
                    ·
                  </span>
                  <span className="font-normal text-nazzel-muted">
                    {visitsLabel}
                  </span>
                </>
              )}
            </div>
            <p className="mt-3 text-sm leading-relaxed text-nazzel-muted sm:text-base">
              {app.taglineAr}
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 border-y border-nazzel-border py-4 sm:grid-cols-3 sm:gap-6">
          <div>
            <p className="text-xs font-normal text-nazzel-muted">الإصدار</p>
            <p className="mt-0.5 text-base font-semibold text-nazzel-text tabular-nums">
              {app.version}
            </p>
          </div>
          <div>
            <p className="text-xs font-normal text-nazzel-muted">الحجم</p>
            <p className="mt-0.5 text-base font-semibold text-nazzel-text tabular-nums">
              {formatSizeMb(app.sizeMb)}
            </p>
          </div>
          <div>
            <p className="text-xs font-normal text-nazzel-muted">
              تاريخ التحديث
            </p>
            <p className="mt-0.5 text-base font-semibold text-nazzel-text tabular-nums">
              {formatUpdatedAt(app.updatedAt)}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
          {comingSoon ? (
            <div className="flex flex-col items-start gap-1.5 sm:flex-row sm:items-center sm:gap-3">
              <span className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg border border-nazzel-border bg-nazzel-green-soft px-8 py-3 text-base font-semibold text-nazzel-text whitespace-nowrap sm:w-auto sm:min-w-[240px]">
                <Clock className="h-5 w-5" aria-hidden="true" />
                <span>قريباً</span>
              </span>
              <span className="text-sm font-normal text-nazzel-muted">
                لسه بيتطور
              </span>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onDownload(app)}
              aria-label={`تحميل تطبيق ${app.nameAr}`}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-nazzel-green px-8 py-3 text-base font-bold text-nazzel-on-primary transition-colors duration-200 hover:bg-nazzel-green-hover active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nazzel-green sm:w-auto sm:min-w-[240px] cursor-pointer"
            >
              <Download className="h-5 w-5" aria-hidden="true" />
              <span>تحميل</span>
            </button>
          )}
          <ShareAppButton app={app} />
          <span className="text-sm font-normal text-nazzel-muted">
            متاح لـ: {formatPlatforms(app.platforms)}
          </span>
        </div>

        <section className="mt-7 border-t border-nazzel-border pt-6">
          <h2 className="text-xl font-bold text-nazzel-text">عن التطبيق</h2>
          <p className="mt-2.5 max-w-[68ch] text-sm leading-[1.85] text-nazzel-muted sm:text-base">
            {app.descriptionAr}
          </p>
        </section>

        {app.features.length > 0 && (
          <section className="mt-7 border-t border-nazzel-border pt-6">
            <h2 className="text-xl font-bold text-nazzel-text">المميزات</h2>
            <ul className="mt-3.5 space-y-3">
              {app.features.map((feature, index) => (
                <li
                  key={`${index}-${feature.slice(0, 12)}`}
                  className="flex items-start gap-3 text-sm leading-relaxed text-nazzel-text sm:text-base"
                >
                  <span
                    aria-hidden="true"
                    className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-nazzel-green-soft text-nazzel-green"
                  >
                    <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                  </span>
                  <span>{stripFeatureNumbering(feature)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <ReviewsSection
          app={app}
          currentUser={currentUser}
          userProfile={userProfile}
          onGoToLogin={onGoToLogin}
          onReviewsChanged={onReviewsChanged}
          onProfileNameSaved={onProfileNameSaved}
        />
      </article>
    </div>
  );
}
