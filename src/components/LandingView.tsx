import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Download,
  Languages,
  Monitor,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { useScrollReveal } from '../hooks/useScrollReveal';
import {
  APP_CATEGORIES,
  type AppEntry,
  type RatingSummaryMap,
  type SiteStats,
  type StatsMap,
} from '../types/app';
import {
  computePlatformStats,
  formatDownloadsLabel,
  formatSizeMb,
  getFeaturedApps,
} from '../utils/apps';
import {
  formatRatingAverage,
  formatReviewCountShort,
} from '../utils/reviews';
import { AppCard } from './AppCard';
import { AppIcon } from './AppIcon';
import { HowItWorksSteps } from './HowItWorksSteps';
import { StarRating } from './StarRating';
import { StatsBar } from './StatsBar';

interface LandingViewProps {
  apps: AppEntry[];
  ratings: RatingSummaryMap;
  stats: StatsMap;
  /** null لما عدّاد الموقع مش متاح — الشريط بيعرض الأرقام الحقيقية المتاحة بس. */
  site: SiteStats | null;
  onBrowseApps: () => void;
  onAddApp: () => void;
  onSelectApp: (appId: string) => void;
  onDownloadApp: (app: AppEntry) => void;
}

const HERO_IMAGE = '/src/assets/images/hero_emerald_waves_1798394052719.jpg';
const CTA_IMAGE = '/src/assets/images/cta_emerald_glow_1798394053687.jpg';

const WHY_ITEMS = [
  {
    title: 'تطبيقات بتراجع قبل النشر',
    description:
      'نراجع كل تطبيق ونتحقق من وضوح بياناته وملاءمته للعمل على ويندوز وأندرويد قبل أن يظهر أمامك.',
    icon: ShieldCheck,
    accent: 'from-nazzel-green to-[#10B981]',
  },
  {
    title: 'تحميل مباشر من غير تعقيد',
    description:
      'تصل إلى ملف التثبيت ومواصفات الإصدار والحجم فوراً بدون إعلانات مزعجة أو خطوات متشابكة.',
    icon: Download,
    accent: 'from-nazzel-header to-nazzel-green',
  },
  {
    title: 'دعم عربي',
    description:
      'تطبيقات ووصف ومميزات كاملة بلغة عربية واضحة تناسب احتياجات المستخدم والمطوّر العربي.',
    icon: Languages,
    accent: 'from-[#B58932] to-nazzel-gold',
  },
];

export function LandingView({
  apps,
  ratings,
  stats,
  site,
  onBrowseApps,
  onAddApp,
  onSelectApp,
  onDownloadApp,
}: LandingViewProps) {
  const showcaseApps = getFeaturedApps(apps);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isShowcasePaused, setIsShowcasePaused] = useState(false);

  const platformStats = computePlatformStats(apps);
  // شريط التصنيفات: التصنيفات الحقيقية اللي ليها تطبيقات منشورة بس
  const allCategories = APP_CATEGORIES.filter((category) => category !== 'الكل');
  const categoriesWithApps = allCategories.filter((category) =>
    apps.some((app) => app.category === category),
  );
  const marqueeItems =
    categoriesWithApps.length >= 3 ? categoriesWithApps : allCategories;
  const whyReveal = useScrollReveal<HTMLElement>(0);
  const previewReveal = useScrollReveal<HTMLElement>(0);
  const ctaReveal = useScrollReveal<HTMLElement>(0);

  useEffect(() => {
    if (showcaseApps.length <= 1 || isShowcasePaused) {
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
      setActiveIndex((prev) => (prev + 1) % showcaseApps.length);
    }, 4500);
    return () => window.clearInterval(interval);
  }, [showcaseApps.length, isShowcasePaused]);

  useEffect(() => {
    setActiveIndex(0);
  }, [showcaseApps.length]);

  const activeApp = showcaseApps.length > 0 ? showcaseApps[activeIndex % showcaseApps.length] : undefined;

  return (
    <div className="w-full overflow-x-clip">
      {/* Section 1: Clean theme-aware hero with static faint artwork */}
      <section className="relative w-full overflow-hidden bg-nazzel-header text-white">
        <img
          src={HERO_IMAGE}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
        />

        {/* Single clean theme-aware scrim for strong text contrast */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-l from-nazzel-header via-nazzel-header/90 to-nazzel-header/75"
        />

        <div className="relative z-10 mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Right side (RTL start): Headlines + CTAs */}
            <div className={activeApp ? 'lg:col-span-7' : 'lg:col-span-12 max-w-3xl'}>
              <p className="nazzel-enter inline-flex items-center gap-2 text-sm font-semibold text-nazzel-accent">
                <span className="h-[2px] w-6 rounded-full bg-nazzel-accent" aria-hidden="true" />
                <span>ويندوز وأندرويد · قريباً للآيفون</span>
              </p>

              <h1 className="nazzel-enter-delay-1 mt-4 text-[clamp(2.2rem,4.6vw,3.5rem)] font-bold leading-[1.2] tracking-tight text-white">
                نزّل تطبيقات عربية تثق فيها
              </h1>

              <p className="nazzel-enter-delay-2 mt-4 max-w-xl text-base leading-relaxed text-white/90 sm:text-lg">
                تطبيقات ويندوز وأندرويد من مطوّرين عرب، بتتراجع قبل ما توصلك —
                وقريباً للآيفون.
              </p>

              <div className="nazzel-enter-delay-2 mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                <button
                  type="button"
                  onClick={onBrowseApps}
                  className="nazzel-hero-cta group inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-white px-8 py-3 text-sm font-bold text-[#0B1528] shadow-[0_2px_10px_rgba(0,0,0,0.16)] transition-colors duration-200 hover:bg-white/95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer whitespace-nowrap sm:text-base"
                >
                  <span>تصفح التطبيقات</span>
                  <ArrowLeft
                    className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-1"
                    aria-hidden="true"
                  />
                </button>

                <button
                  type="button"
                  onClick={onAddApp}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-lg border border-white/35 bg-transparent px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white whitespace-nowrap cursor-pointer sm:text-base"
                >
                  أضف تطبيقك
                </button>
              </div>

              <div className="nazzel-enter-delay-2 mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-medium text-white/90">
                <span className="inline-flex items-center gap-2">
                  <Monitor className="h-4 w-4 text-[var(--nazzel-accent)]" aria-hidden="true" />
                  <span>ويندوز</span>
                </span>
                <span aria-hidden="true" className="text-white/40">
                  ·
                </span>
                <span className="inline-flex items-center gap-2">
                  <Smartphone className="h-4 w-4 text-[var(--nazzel-accent)]" aria-hidden="true" />
                  <span>أندرويد</span>
                </span>
                <span aria-hidden="true" className="text-white/40">
                  ·
                </span>
                <span className="inline-flex items-center gap-2 text-white/85">
                  <Smartphone className="h-4 w-4 text-[var(--nazzel-accent)]" aria-hidden="true" />
                  <span>آيفون (قريباً)</span>
                </span>
              </div>
            </div>

            {/* Left side (RTL end): Calm static showcase card */}
            {activeApp && (
              <div
                className="flex flex-col items-center lg:col-span-5 lg:items-end"
                onMouseEnter={() => setIsShowcasePaused(true)}
                onMouseLeave={() => setIsShowcasePaused(false)}
                onFocusCapture={() => setIsShowcasePaused(true)}
                onBlurCapture={() => setIsShowcasePaused(false)}
              >
                <div className="w-full max-w-sm">
                  <article
                    key={activeApp.id}
                    className="nazzel-card-swap rounded-2xl border border-nazzel-border bg-nazzel-card p-6 text-nazzel-text shadow-[0_8px_24px_rgba(0,0,0,0.18)]"
                  >
                    <div className="flex items-start gap-4">
                      <AppIcon
                        nameAr={activeApp.nameAr}
                        iconUrl={activeApp.iconUrl}
                        category={activeApp.category}
                        size="card"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h2 className="text-lg font-bold leading-snug text-nazzel-text">
                            {activeApp.nameAr}
                          </h2>
                          <span className="shrink-0 rounded-lg bg-nazzel-green-soft px-2.5 py-1 text-xs font-semibold text-nazzel-text">
                            {activeApp.category}
                          </span>
                        </div>
                        <p className="mt-1 truncate text-xs text-nazzel-muted">
                          {activeApp.developerName}
                        </p>
                        <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-nazzel-text tabular-nums">
                          {ratings[activeApp.id] && ratings[activeApp.id].count > 0 ? (
                            <>
                              <StarRating
                                value={ratings[activeApp.id].average}
                                size="sm"
                                label={`متوسط التقييم ${formatRatingAverage(ratings[activeApp.id].average)} من 5`}
                              />
                              <span>{formatRatingAverage(ratings[activeApp.id].average)}</span>
                              <span className="font-normal text-nazzel-muted">
                                ({formatReviewCountShort(ratings[activeApp.id].count)})
                              </span>
                            </>
                          ) : (
                            <span className="font-normal text-nazzel-muted">
                              لا تقييمات بعد
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-nazzel-muted">
                      {activeApp.taglineAr}
                    </p>

                    <div className="mt-4 flex items-center gap-2 text-xs text-nazzel-muted tabular-nums">
                      <span>
                        {formatDownloadsLabel(stats[activeApp.id]?.downloads ?? 0)}
                      </span>
                      <span aria-hidden="true" className="text-nazzel-muted">
                        ·
                      </span>
                      <span>{formatSizeMb(activeApp.sizeMb)}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectApp(activeApp.id)}
                      className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-nazzel-green/35 bg-nazzel-green-soft px-4 py-2 text-sm font-semibold text-nazzel-text transition-colors hover:border-transparent hover:bg-nazzel-green hover:text-nazzel-on-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nazzel-green cursor-pointer"
                    >
                      <span>عرض التطبيق</span>
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </article>

                  {/* Interactive switcher buttons */}
                  {showcaseApps.length > 1 && (
                    <div
                      role="tablist"
                      aria-label="تبديل التطبيق المعروض"
                      className="mt-4 flex items-center justify-center gap-2"
                    >
                      {showcaseApps.map((item, idx) => {
                        const isActive = idx === activeIndex % showcaseApps.length;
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
                                ? 'w-8 bg-nazzel-accent'
                                : 'w-2 bg-white/40 hover:bg-white/65'
                            }`}
                          />
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Section 2: Stats bar separated cleanly below the hero */}
      <div className="mx-auto mt-8 max-w-6xl px-4 sm:px-6 lg:px-8">
        <StatsBar stats={platformStats} site={site} />
      </div>

      {/* Smooth flowing category/app highlight marquee */}
      <div
        aria-label="أبرز التطبيقات والتصنيفات"
        className="nazzel-marquee-wrap mx-auto mt-10 max-w-6xl overflow-hidden px-4 sm:px-6 lg:px-8"
      >
        <div className="relative overflow-hidden rounded-[12px] border border-nazzel-border bg-nazzel-card py-3.5 shadow-[0_2px_10px_rgba(0,0,0,0.04)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-nazzel-bg to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-nazzel-bg to-transparent"
          />
          <div className="nazzel-marquee-track items-center gap-8 text-sm font-semibold text-nazzel-muted">
            {[...marqueeItems, ...marqueeItems].map((label, index) => (
              <button
                key={`${label}-${index}`}
                type="button"
                onClick={onBrowseApps}
                className="inline-flex shrink-0 items-center gap-8 whitespace-nowrap transition-colors hover:text-nazzel-green cursor-pointer"
              >
                <span>{label}</span>
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-nazzel-green/35" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Section 3: Why Nazzel */}
      <section
        ref={whyReveal.ref}
        aria-labelledby="why-nazzel-heading"
        className={`nazzel-reveal mx-auto max-w-6xl px-4 pt-20 sm:px-6 sm:pt-24 lg:px-8 ${
          whyReveal.visible ? 'is-visible' : ''
        }`}
      >
        <div className="mx-auto max-w-xl text-center">
          <h2
            id="why-nazzel-heading"
            className="text-[clamp(1.7rem,3.2vw,2.3rem)] font-bold text-nazzel-text"
          >
            ليه نزّل؟
          </h2>
          <p className="mt-2.5 text-[15px] leading-relaxed text-nazzel-muted sm:text-base">
            منصة مبنية ببساطة ووضوح لتختار تطبيقات ويندوز وأندرويد العربية وأنت مطمئن.
          </p>
        </div>

        <div className="mt-11 grid grid-cols-1 gap-6 md:grid-cols-3">
          {WHY_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="nazzel-feature-card p-7">
                <div
                  className={`flex h-13 w-13 items-center justify-center rounded-[13px] bg-gradient-to-br ${item.accent} text-white shadow-[0_10px_22px_rgba(14,124,102,0.2)]`}
                >
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="mt-5 text-lg font-bold text-nazzel-text">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-[15px] leading-relaxed text-nazzel-muted">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 4: How it works (scroll-animated three steps) */}
      <HowItWorksSteps />

      {/* Teaser preview of featured apps from the live catalog */}
      {apps.length > 0 && (
        <section
          ref={previewReveal.ref}
          aria-labelledby="featured-preview-heading"
          className={`nazzel-reveal mx-auto max-w-6xl px-4 pt-20 sm:px-6 sm:pt-24 lg:px-8 ${
            previewReveal.visible ? 'is-visible' : ''
          }`}
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2
                id="featured-preview-heading"
                className="text-[clamp(1.7rem,3.2vw,2.2rem)] font-bold text-nazzel-text"
              >
                مختارات من الدليل
              </h2>
              <p className="mt-1.5 text-[15px] text-nazzel-muted">
                لمحة سريعة على أبرز التطبيقات المنشورة في «نزّل».
              </p>
            </div>

            <button
              type="button"
              onClick={onBrowseApps}
              className="group inline-flex min-h-[44px] shrink-0 items-center gap-2 self-start rounded-[10px] border border-nazzel-border bg-nazzel-green-soft px-5 py-2 text-sm font-semibold text-nazzel-text transition-colors hover:bg-nazzel-green hover:text-nazzel-on-primary cursor-pointer whitespace-nowrap sm:self-auto"
            >
              <span>عرض كل التطبيقات</span>
              <ArrowLeft
                className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {apps.slice(0, 3).map((app, index) => (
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
        </section>
      )}

      {/* Section 5: Final show-stopping CTA banner */}
      <section
        ref={ctaReveal.ref}
        className={`nazzel-reveal mx-auto max-w-6xl px-4 pt-20 pb-6 sm:px-6 sm:pt-24 lg:px-8 ${
          ctaReveal.visible ? 'is-visible' : ''
        }`}
      >
        <div className="relative overflow-hidden rounded-[16px] border border-nazzel-border bg-nazzel-header px-6 py-14 text-center text-white shadow-[0_24px_60px_rgba(0,0,0,0.26)] sm:px-12 sm:py-20">
          <img
            src={CTA_IMAGE}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="nazzel-kenburns pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30 mix-blend-luminosity"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-nazzel-header via-nazzel-header/70 to-nazzel-primary/40"
          />
          <div className="relative z-10 mx-auto max-w-xl">
            <h2 className="text-[clamp(1.85rem,3.6vw,2.65rem)] font-bold leading-tight text-white">
              ابدأ حمّل تطبيقاتك
            </h2>
            <p className="mt-3.5 text-[15px] leading-relaxed text-white/85 sm:text-lg">
              تصفّح دليل «نزّل» واختر من بين تطبيقات ويندوز وأندرويد العربية
              الجاهزة للعمل مباشرةً — وقريباً للآيفون.
            </p>
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={onBrowseApps}
                className="nazzel-shimmer-btn group inline-flex min-h-[54px] items-center justify-center gap-2.5 rounded-[12px] bg-white px-10 py-3.5 text-[15px] font-bold text-[#0B1528] shadow-[0_12px_28px_rgba(0,0,0,0.24)] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-white/95 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer whitespace-nowrap"
              >
                <span>تصفح التطبيقات</span>
                <ArrowLeft
                  className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-1"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
