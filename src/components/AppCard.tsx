import { Download } from 'lucide-react';
import { useScrollReveal } from '../hooks/useScrollReveal';
import type { AppEntry, AppRatingSummary, AppStats } from '../types/app';
import {
  formatDownloadsCount,
  formatPlatforms,
  formatSizeMb,
} from '../utils/apps';
import {
  formatRatingAverage,
  formatReviewCountShort,
} from '../utils/reviews';
import { AppIcon } from './AppIcon';
import { StarRating } from './StarRating';

interface AppCardProps {
  app: AppEntry;
  index: number;
  rating?: AppRatingSummary;
  stats?: AppStats;
  onSelect: (appId: string) => void;
  onDownload: (app: AppEntry) => void;
}

export function AppCard({
  app,
  index,
  rating,
  stats,
  onSelect,
  onDownload,
}: AppCardProps) {
  const { ref, visible } = useScrollReveal<HTMLElement>(Math.min(index * 55, 220));

  return (
    <article
      ref={ref}
      className={`nazzel-card nazzel-card-interactive nazzel-reveal flex h-full flex-col p-5 sm:p-6 ${
        visible ? 'is-visible' : ''
      }`}
    >
      <div className="flex items-start gap-4">
        <button
          type="button"
          onClick={() => onSelect(app.id)}
          aria-label={`عرض تفاصيل ${app.nameAr}`}
          className="shrink-0 rounded-[14px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nazzel-green cursor-pointer"
        >
          <AppIcon
            nameAr={app.nameAr}
            iconUrl={app.iconUrl}
            category={app.category}
            size="card"
          />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <button
              type="button"
              onClick={() => onSelect(app.id)}
              className="text-right focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nazzel-green rounded-sm cursor-pointer"
            >
              <h2 className="text-lg font-bold leading-snug text-nazzel-text transition-colors hover:text-nazzel-green">
                {app.nameAr}
              </h2>
            </button>
            <span className="shrink-0 whitespace-nowrap rounded-[8px] bg-nazzel-green-soft px-2.5 py-0.5 text-[11px] font-semibold text-nazzel-header">
              {app.category}
            </span>
          </div>

          <p className="mt-1 truncate text-[13px] font-normal text-nazzel-muted">
            {app.developerName}
          </p>

          <div className="mt-2 flex items-center gap-1.5 text-[13px] font-semibold text-nazzel-text tabular-nums">
            {rating && rating.count > 0 ? (
              <>
                <StarRating
                  value={rating.average}
                  size="sm"
                  label={`متوسط التقييم ${formatRatingAverage(rating.average)} من 5`}
                />
                <span>{formatRatingAverage(rating.average)}</span>
                <span className="font-normal text-nazzel-muted">
                  ({formatReviewCountShort(rating.count)})
                </span>
              </>
            ) : (
              <span className="text-[12px] font-normal text-nazzel-muted">
                لا تقييمات بعد
              </span>
            )}
          </div>
        </div>
      </div>

      <p className="mt-4 flex-1 line-clamp-2 text-[14px] leading-relaxed text-nazzel-muted">
        {app.taglineAr}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] font-normal text-nazzel-muted tabular-nums">
        <span>{formatPlatforms(app.platforms)}</span>
        <span aria-hidden="true" className="text-nazzel-muted">
          ·
        </span>
        <span>{formatDownloadsCount(stats?.downloads ?? 0)} تحميل</span>
        <span aria-hidden="true" className="text-nazzel-muted">
          ·
        </span>
        <span>{formatSizeMb(app.sizeMb)}</span>
      </div>

      <div className="mt-4 flex items-center gap-2.5 border-t border-nazzel-border pt-4">
        <button
          type="button"
          onClick={() => onDownload(app)}
          aria-label={`تحميل ${app.nameAr}`}
          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-[10px] bg-nazzel-green px-4 py-2 text-sm font-semibold text-nazzel-on-primary whitespace-nowrap transition-colors duration-200 hover:bg-nazzel-green-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nazzel-green cursor-pointer"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>تحميل</span>
        </button>

        <button
          type="button"
          onClick={() => onSelect(app.id)}
          aria-label={`التفاصيل لتطبيق ${app.nameAr}`}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-[10px] border border-nazzel-border bg-nazzel-bg px-4 py-2 text-sm font-semibold text-nazzel-text whitespace-nowrap transition-colors duration-200 hover:bg-nazzel-green-soft hover:text-nazzel-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nazzel-green cursor-pointer"
        >
          التفاصيل
        </button>
      </div>
    </article>
  );
}
