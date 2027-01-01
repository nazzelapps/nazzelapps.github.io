import { useEffect, useState } from 'react';
import { ArrowLeft, Download } from 'lucide-react';
import type { AppEntry, RatingSummaryMap, StatsMap } from '../types/app';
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

  useEffect(() => {
    setActiveIndex(0);
  }, [apps.length]);

  useEffect(() => {
    if (apps.length <= 1) {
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
  }, [apps.length]);

  if (apps.length === 0) {
    return null;
  }

  const safeIndex = activeIndex % apps.length;
  const app = apps[safeIndex];

  return (
    <div className="space-y-3.5">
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
          className="nazzel-card-swap relative z-10 flex flex-col gap-7 p-6 sm:p-9 lg:flex-row lg:items-center lg:justify-between lg:gap-10 lg:p-11"
        >
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-6 lg:max-w-2xl">
            <AppIcon
              nameAr={app.nameAr}
              iconUrl={app.iconUrl}
              category={app.category}
              size="xl"
              inverted
            />

            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-white/80">
                تطبيق مميز · {app.category}
              </p>
              <h1 className="mt-1.5 text-[clamp(1.75rem,3.6vw,2.6rem)] font-bold leading-tight text-white">
                {app.nameAr}
              </h1>
              <p className="mt-2.5 line-clamp-2 max-w-[60ch] text-[15px] leading-relaxed text-white/85 sm:text-base">
                {app.taglineAr}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-white/90 tabular-nums">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  {ratings && ratings[app.id] && ratings[app.id].count > 0 ? (
                    <>
                      <StarRating
                        value={ratings[app.id].average}
                        size="md"
                        label={`متوسط التقييم ${formatRatingAverage(ratings[app.id].average)} من 5`}
                      />
                      <span>{formatRatingAverage(ratings[app.id].average)}</span>
                      <span className="font-normal text-white/70">
                        ({formatReviewCountShort(ratings[app.id].count)})
                      </span>
                    </>
                  ) : (
                    <span className="font-normal text-white/80">لا تقييمات بعد</span>
                  )}
                </span>
                <span aria-hidden="true" className="text-white/40">
                  ·
                </span>
                <span>{formatDownloadsCount(stats?.[app.id]?.downloads ?? 0)} تحميل</span>
                <span aria-hidden="true" className="text-white/40">
                  ·
                </span>
                <span>{formatPlatforms(app.platforms)}</span>
                <span aria-hidden="true" className="text-white/40">
                  ·
                </span>
                <span>{formatSizeMb(app.sizeMb)}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:shrink-0 lg:flex-col lg:items-stretch lg:min-w-[208px]">
            <button
              type="button"
              onClick={() => onDownload(app)}
              className="inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-[12px] bg-white px-7 py-3 text-[15px] font-bold text-[#0B1528] shadow-[0_6px_18px_rgba(0,0,0,0.16)] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-white/95 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer whitespace-nowrap"
            >
              <Download className="h-[18px] w-[18px]" aria-hidden="true" />
              <span>حمّل الآن</span>
            </button>

            <button
              type="button"
              onClick={() => onDetails(app.id)}
              className="group inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[12px] border border-white/35 bg-white/[0.1] px-7 py-2.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-white/[0.18] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer whitespace-nowrap"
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
                    : 'w-2 bg-nazzel-header/25 hover:bg-nazzel-header/45'
                }`}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
