import { useEffect, useState, type MouseEvent } from 'react';
import {
  ArrowLeft,
  Download,
  Languages,
  Monitor,
  ShieldCheck,
  Smartphone,
  Star,
} from 'lucide-react';
import { useScrollReveal } from '../hooks/useScrollReveal';
import type {
  AppEntry,
  RatingSummaryMap,
  SiteStats,
  StatsMap,
} from '../types/app';
import {
  computePlatformStats,
  formatDownloadsCount,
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
  site: SiteStats;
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

const MARQUEE_ITEMS = [
  'دكتور كاشير',
  'مصحف مرتل',
  'مداد للكتابة',
  'أكاديمي نوت',
  'خزنة فواتير',
  'بوصلة الوقت',
  'محاسبة',
  'إسلامي',
  'تعليم',
  'أدوات',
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
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const platformStats = computePlatformStats(apps);
  const whyReveal = useScrollReveal<HTMLElement>(0);
  const previewReveal = useScrollReveal<HTMLElement>(0);
  const ctaReveal = useScrollReveal<HTMLElement>(0);

  useEffect(() => {
    if (showcaseApps.length <= 1) {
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
  }, [showcaseApps.length]);

  useEffect(() => {
    setActiveIndex(0);
  }, [showcaseApps.length]);

  const activeApp = showcaseApps.length > 0 ? showcaseApps[activeIndex % showcaseApps.length] : undefined;
  const backApp =
    showcaseApps.length > 1
      ? showcaseApps[(activeIndex + 1) % showcaseApps.length]
      : undefined;

  const handleHeroMouseMove = (event: MouseEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const relX = (event.clientX - rect.left) / rect.width - 0.5;
    const relY = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: relX * 8, y: -relY * 8 });
  };

  const handleHeroMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  return (
    <div className="w-full overflow-x-clip">
      {/* Section 1: Show-stopping full-width hero */}
      <section
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={handleHeroMouseLeave}
        className="relative w-full overflow-hidden bg-nazzel-header text-white"
      >
        <img
          src={HERO_IMAGE}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="nazzel-kenburns pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35 mix-blend-luminosity"
        />

        {/* Theme-aware scrim driven by centralized CSS variables */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-l from-nazzel-header via-nazzel-header/85 to-nazzel-primary/45"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-nazzel-header/95 via-transparent to-nazzel-header/50"
        />

        {/* Subtle ambient theme & accent light orbs */}
        <div
          aria-hidden="true"
          className="nazzel-aura pointer-events-none absolute -top-20 right-[10%] h-80 w-80 rounded-full bg-nazzel-green/25 blur-[90px]"
        />
        <div
          aria-hidden="true"
          className="nazzel-aura pointer-events-none absolute bottom-0 left-[20%] h-72 w-72 rounded-full bg-nazzel-gold/20 blur-[95px]"
        />

        <div className="relative z-10 mx-auto max-w-6xl px-4 pt-14 pb-24 sm:px-6 sm:pt-20 sm:pb-28 lg:px-8 lg:pt-24 lg:pb-32">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Right side (RTL start): Headlines + CTAs */}
            <div className={activeApp ? 'lg:col-span-7' : 'lg:col-span-12 max-w-3xl'}>
              <p className="nazzel-enter inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-nazzel-accent sm:text-sm">
                <span className="h-[2px] w-7 rounded-full bg-nazzel-accent" />
                <span>ويندوز وأندرويد · قريباً للآيفون</span>
              </p>

              <h1 className="nazzel-enter-delay-1 mt-4 text-[clamp(2.35rem,5vw,3.9rem)] font-bold leading-[1.18] tracking-tight text-white">
                نزّل تطبيقات عربية{' '}
                <span className="text-nazzel-accent">
                  تثق فيها
                </span>
              </h1>

              <p className="nazzel-enter-delay-2 mt-5 max-w-xl text-base leading-relaxed text-white/85 sm:text-xl">
                تطبيقات ويندوز وأندرويد من مطوّرين عرب، بتتراجع قبل ما توصلك —
                وقريباً للآيفون.
              </p>

              <div className="nazzel-enter-delay-2 mt-9 flex flex-col gap-3.5 sm:flex-row sm:items-center sm:gap-4">
                <button
                  type="button"
                  onClick={onBrowseApps}
                  className="nazzel-shimmer-btn group inline-flex min-h-[54px] items-center justify-center gap-2.5 rounded-[12px] bg-white px-9 py-3 text-[15px] font-bold text-[#0B1528] shadow-[0_12px_30px_rgba(0,0,0,0.28)] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-white/95 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer whitespace-nowrap"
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
                  className="inline-flex min-h-[54px] items-center justify-center rounded-[12px] border border-white/30 bg-white/[0.08] px-8 py-3 text-[15px] font-semibold text-white/95 backdrop-blur-md transition-colors hover:bg-white/[0.16] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white whitespace-nowrap cursor-pointer"
                >
                  أضف تطبيقك
                </button>
              </div>

              <div className="nazzel-enter-delay-2 mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-white/80 sm:text-sm">
                <span className="inline-flex items-center gap-1.5">
                  <Monitor className="h-4 w-4 text-[var(--nazzel-accent)]" aria-hidden="true" />
                  <span>ويندوز</span>
                </span>
                <span aria-hidden="true" className="text-white/25">
                  ·
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Smartphone className="h-4 w-4 text-[var(--nazzel-accent)]" aria-hidden="true" />
                  <span>أندرويد</span>
                </span>
                <span aria-hidden="true" className="text-white/25">
                  ·
                </span>
                <span className="inline-flex items-center gap-1.5 text-white/65">
                  <Smartphone className="h-4 w-4 text-nazzel-gold/80" aria-hidden="true" />
                  <span>آيفون (قريباً)</span>
                </span>
              </div>
            </div>

            {/* Left side (RTL end): Interactive 3D floating app showcase stack */}
            {activeApp && (
              <div className="flex flex-col items-center lg:col-span-5 lg:items-end">
                <div
                  className="relative w-full max-w-[370px] transition-transform duration-300 ease-out"
                  style={{
                    transform: `perspective(1000px) rotateY(${tilt.x}deg) rotateX(${tilt.y}deg)`,
                  }}
                >
                  {/* Back glass deck card for layered depth */}
                  {backApp && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-4 -right-4 left-4 bottom-4 rounded-[14px] border border-white/15 bg-white/[0.08] backdrop-blur-md shadow-[0_20px_50px_rgba(0,0,0,0.22)] -rotate-3"
                    />
                  )}

                  {/* Floating highlight chip */}
                  <div className="nazzel-float-slow pointer-events-none absolute -top-5 -left-2 z-20 hidden rounded-[11px] border border-nazzel-gold/40 bg-nazzel-header/90 px-3.5 py-2 text-xs font-semibold text-[#F3D27A] shadow-[0_12px_28px_rgba(0,0,0,0.3)] backdrop-blur-md sm:flex sm:items-center sm:gap-1.5">
                    <Star className="h-3.5 w-3.5 fill-[#F3D27A] text-[#F3D27A]" aria-hidden="true" />
                    <span className="tabular-nums">
                      {ratings[activeApp.id] && ratings[activeApp.id].count > 0
                        ? `تقييم ${formatRatingAverage(ratings[activeApp.id].average)} · مختار`
                        : 'جديد · مختار'}
                    </span>
                  </div>

                  {/* Active floating showcase card */}
                  <div className="nazzel-float relative z-10">
                    <article
                      key={activeApp.id}
                      className="nazzel-card-swap rounded-[14px] border border-nazzel-border bg-nazzel-card p-6 text-nazzel-text shadow-[0_26px_60px_rgba(0,0,0,0.34)] backdrop-blur-md"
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
                            <span className="shrink-0 rounded-[8px] bg-nazzel-green-soft px-2.5 py-0.5 text-[11px] font-semibold text-nazzel-text">
                              {activeApp.category}
                            </span>
                          </div>
                          <p className="mt-1 truncate text-[13px] text-nazzel-muted">
                            {activeApp.developerName}
                          </p>
                          <div className="mt-2 flex items-center gap-1.5 text-[13px] font-semibold text-nazzel-text tabular-nums">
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
                              <span className="text-[12px] font-normal text-nazzel-muted">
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
                          {formatDownloadsCount(stats[activeApp.id]?.downloads ?? 0)} تحميل
                        </span>
                        <span aria-hidden="true" className="text-nazzel-muted">
                          ·
                        </span>
                        <span>{formatSizeMb(activeApp.sizeMb)}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectApp(activeApp.id)}
                        className="mt-5 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-[10px] bg-nazzel-green px-4 py-2.5 text-sm font-semibold text-nazzel-on-primary shadow-[0_8px_18px_rgba(0,0,0,0.2)] transition-all hover:bg-nazzel-green-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nazzel-green cursor-pointer"
                      >
                        <Download className="h-4 w-4" aria-hidden="true" />
                        <span>عرض التطبيق</span>
                      </button>
                    </article>
                  </div>

                  {/* Interactive switcher buttons */}
                  {showcaseApps.length > 1 && (
                    <div
                      role="tablist"
                      aria-label="تبديل التطبيق المعروض"
                      className="mt-5 flex items-center justify-center gap-2"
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
                                ? 'w-8 bg-gradient-to-l from-[var(--nazzel-accent)] to-nazzel-gold'
                                : 'w-2 bg-white/35 hover:bg-white/60'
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

      {/* Section 2: Animated Stats bar */}
      <div className="relative z-20 mx-auto -mt-11 max-w-6xl px-4 sm:px-6 lg:px-8">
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
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((label, index) => (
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
