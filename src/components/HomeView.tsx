import { AlertCircle, RefreshCw, SearchX } from 'lucide-react';
import type {
  AppEntry,
  CategoryFilter,
  PlatformFilter,
  RatingSummaryMap,
  SiteStats,
  StatsMap,
} from '../types/app';
import {
  computePlatformStats,
  filterApps,
  getFeaturedApps,
} from '../utils/apps';
import { AppCard } from './AppCard';
import { CategoryBar } from './CategoryBar';
import { FeaturedHero } from './FeaturedHero';
import { StatsBar } from './StatsBar';

interface HomeViewProps {
  apps: AppEntry[];
  ratings: RatingSummaryMap;
  stats: StatsMap;
  /** null لما عدّاد الموقع مش متاح — الشريط بيعرض الأرقام الحقيقية المتاحة بس. */
  site: SiteStats | null;
  loading: boolean;
  error: string | null;
  searchQuery: string;
  selectedCategory: CategoryFilter;
  selectedPlatform: PlatformFilter;
  onSelectCategory: (category: CategoryFilter) => void;
  onSelectPlatform: (platform: PlatformFilter) => void;
  onClearSearch: () => void;
  onRetry: () => void;
  onSelectApp: (appId: string) => void;
  onDownloadApp: (app: AppEntry) => void;
}

export function HomeView({
  apps,
  ratings,
  stats,
  site,
  loading,
  error,
  searchQuery,
  selectedCategory,
  selectedPlatform,
  onSelectCategory,
  onSelectPlatform,
  onClearSearch,
  onRetry,
  onSelectApp,
  onDownloadApp,
}: HomeViewProps) {
  const featuredApps = getFeaturedApps(apps);
  const featuredIds = new Set(featuredApps.map((app) => app.id));
  const platformStats = computePlatformStats(apps);
  const filteredApps = filterApps(
    apps,
    searchQuery,
    selectedCategory,
    selectedPlatform,
  );
  const hasActiveFilter =
    Boolean(searchQuery.trim()) ||
    selectedCategory !== 'الكل' ||
    selectedPlatform !== 'all';
  const gridApps = hasActiveFilter
    ? filteredApps
    : filteredApps.filter((app) => !featuredIds.has(app.id));
  const onlyFeaturedHero =
    !loading &&
    !error &&
    featuredApps.length > 0 &&
    !hasActiveFilter &&
    gridApps.length === 0;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 pt-6 pb-8 sm:space-y-8 sm:px-6 sm:pt-8 lg:px-8">
      {!loading && !error && (
        <>
          {featuredApps.length > 0 && (
            <FeaturedHero
              apps={featuredApps}
              ratings={ratings}
              stats={stats}
              onDownload={onDownloadApp}
              onDetails={onSelectApp}
            />
          )}
          <StatsBar stats={platformStats} site={site} />
        </>
      )}

      {loading && (
        <div className="space-y-6 animate-pulse">
          <div className="h-[240px] w-full rounded-2xl bg-nazzel-header/15" />
          <div className="h-[92px] w-full rounded-2xl bg-nazzel-card" />
        </div>
      )}

      {error && !loading && (
        <div className="nazzel-card mx-auto max-w-xl p-8 text-center">
          <AlertCircle
            className="mx-auto h-9 w-9 text-[var(--nazzel-danger)]"
            aria-hidden="true"
          />
          <h2 className="mt-4 text-xl font-bold text-nazzel-text">
            تعذّر تحميل التطبيقات
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-nazzel-muted">
            {error}
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-nazzel-green px-6 py-2.5 text-sm font-semibold text-nazzel-on-primary transition-colors hover:bg-nazzel-green-hover cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>إعادة المحاولة</span>
          </button>
        </div>
      )}

      {!error && !onlyFeaturedHero && (
        <section id="apps-catalog" aria-label="دليل التطبيقات" className="space-y-5 pt-1">
          <CategoryBar
            selectedCategory={selectedCategory}
            onSelectCategory={onSelectCategory}
            selectedPlatform={selectedPlatform}
            onSelectPlatform={onSelectPlatform}
            resultCount={loading ? 0 : gridApps.length}
          />

          {loading ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((skeleton) => (
                <div key={skeleton} className="nazzel-card p-6 animate-pulse">
                  <div className="flex items-start gap-4">
                    <div className="h-16 w-16 rounded-xl bg-nazzel-green-soft" />
                    <div className="flex-1 space-y-2.5 pt-1">
                      <div className="h-5 w-32 rounded-lg bg-nazzel-green-soft" />
                      <div className="h-3.5 w-24 rounded-lg bg-nazzel-bg" />
                    </div>
                  </div>
                  <div className="mt-5 h-10 w-full rounded-lg bg-nazzel-bg" />
                  <div className="mt-6 h-11 w-full rounded-lg bg-nazzel-green-soft" />
                </div>
              ))}
            </div>
          ) : gridApps.length === 0 ? (
            <div className="nazzel-card mx-auto max-w-lg p-10 text-center">
              <SearchX
                className="mx-auto h-10 w-10 text-nazzel-muted"
                aria-hidden="true"
              />
              <h2 className="mt-4 text-xl font-bold text-nazzel-text">
                لا توجد نتائج مطابقة
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-nazzel-muted">
                جرّب البحث بكلمة أخرى أو تصفّح جميع التصنيفات المتاحة.
              </p>
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={() => {
                    onClearSearch();
                    onSelectCategory('الكل');
                    onSelectPlatform('all');
                  }}
                  className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-nazzel-green px-6 py-2.5 text-sm font-semibold text-nazzel-on-primary transition-colors hover:bg-nazzel-green-hover cursor-pointer"
                >
                  عرض جميع التطبيقات
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {gridApps.map((app, index) => (
                <AppCard
                  key={app.id}
                  app={app}
                  index={index}
                  rating={ratings[app.id]}
                  stats={stats[app.id]}
                  onSelect={onSelectApp}
                  onDownload={onDownloadApp}
                />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
