import { useEffect, useState } from 'react';
import { ArrowLeft, Clock, Download } from 'lucide-react';
import type { AppEntry, RatingSummaryMap, StatsMap } from '../types/app';
import {
  formatDownloadsLabel,
  formatPlatforms,
  formatSizeMb,
  isComingSoon,
} from '../utils/apps';
import {
  formatRatingAverage,
  formatReviewCountShort,
} from '../utils/reviews';
import { AppIcon } from './AppIcon';
import { StarRating } from './StarRating';

interface FeaturedHeroProps {
  apps: AppEntry[];
  ratings?: RatingSummaryMap;
  stats?: StatsMap;
  onDownload: (app: AppEntry) => void;
  onDetails: (appId: string) => void;
}

export function FeaturedHero({
  apps,
  ratings,
  stats,
  onDownload,
  onDetails,
}: FeaturedHeroProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    setActiveIndex(0);
  }, [apps.length]);

  useEffect(() => {
    if (apps.length <= 1 || isPaused) {
      return;
    }
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      return;
    }
    const interval = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % apps.length);
    }, 4500);
    return () => window.clearInterval(interval);
  }, [apps.length, isPaused]);

  if (apps.length === 0) {
    return null;
  }

  const safeIndex = activeIndex % apps.length;
  const app = apps[safeIndex];
  const comingSoon = isComingSoon(app);

  return (
    <div
      className="space-y-4"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
    >
      <section
        aria-label="تطبيق مميز"
        className="nazzel-hero-banner nazzel-enter relative overflow-hidden text-white"
      >
        <div
          aria-hidden="true"
          className="nazzel-hero-pattern pointer-events-none absolute inset-0"
        />

        <div
          key={app.id}
          className="nazzel-card-swap relative z-10 flex flex-col gap-6 p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between lg:gap-8"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-6 lg:max-w-2xl">
            <AppIcon
              nameAr={app.nameAr}
              iconUrl={app.iconUrl}
              category={app.category}
              size="xl"
              inverted
            />

            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-white/90">
                تطبيق مميز · {app.category}
              </p>
              <h1 className="mt-2 text-2xl font-bold leading-tight text-white">
                {app.nameAr}
              </h1>
              <p className="mt-2 line-clamp-2 max-w-[60ch] text-sm leading-relaxed text-white/90 sm:text-base">
                {app.taglineAr}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-white/95 tabular-nums">
                <span className="inline-flex items-center gap-2 font-semibold">
                  {ratings && ratings[app.id] && ratings[app.id].count > 0 ? (
                    <>
                      <StarRating
                        value={ratings[app.id].average}
                        size="md"
                        label={`متوسط التقييم ${formatRatingAverage(ratings[app.id].average)} من 5`}
                      />
                      <span>{formatRatingAverage(ratings[app.id].average)}</span>
                      <span className="font-normal text-white/90">
                        ({formatReviewCountShort(ratings[app.id].count)})
                      </span>
                    </>
                  ) : (
                    <span className="font-normal text-white/90">لا تقييمات بعد</span>
                  )}
                </span>
                <span aria-hidden="true" className="text-white/50">
                  ·
                </span>
                <span>{formatDownloadsLabel(stats?.[app.id]?.downloads ?? 0)}</span>
                <span aria-hidden="true" className="text-white/50">
                  ·
                </span>
                <span>{formatPlatforms(app.platforms)}</span>
                <span aria-hidden="true" className="text-white/50">
                  ·
                </span>
                <span>{formatSizeMb(app.sizeMb)}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:min-w-[200px] lg:shrink-0 lg:flex-col lg:items-stretch">
            {comingSoon ? (
              <span className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-white/35 bg-white/10 px-6 py-3 text-base font-semibold text-white whitespace-nowrap">
                <Clock className="h-4 w-4" aria-hidden="true" />
                <span>قريباً</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => onDownload(app)}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-nazzel-green px-6 py-3 text-base font-bold text-nazzel-on-primary transition-colors duration-200 hover:bg-nazzel-green-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer whitespace-nowrap"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>تحميل</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onDetails(app.id)}
              className="group inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-white/35 bg-transparent px-6 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer whitespace-nowrap sm:text-base"
            >
              <span>التفاصيل</span>
              <ArrowLeft
                className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </section>

      {apps.length > 1 && (
        <div
          role="tablist"
          aria-label="تبديل التطبيق المميز"
          className="flex items-center justify-center gap-2"
        >
          {apps.map((item, idx) => {
            const isActive = idx === safeIndex;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`عرض ${item.nameAr}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  isActive
                    ? 'w-8 bg-nazzel-green'
                    : 'w-2 bg-nazzel-muted/35 hover:bg-nazzel-muted/60'
                }`}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
