import { useCallback, useEffect, useRef, useState } from 'react';
import { AppWindow, CheckCircle2, Download, PackageOpen } from 'lucide-react';
import {
  INSTALL_STEPS,
  computePointerPosition,
  computeStepProgressPercent,
  resolveInitialRevealMode,
  shouldArmBeforeScroll,
  type InstallStep,
  type PointerPosition,
} from '../utils/stepsAnimation';

const STEP_DELAY_MS = 950;

function StepMiniPreview({
  step,
  isActive,
  isReached,
}: {
  step: InstallStep;
  isActive: boolean;
  isReached: boolean;
}) {
  if (step.id === 'download') {
    return (
      <div
        aria-hidden="true"
        className={`flex items-center justify-between gap-3 rounded-[11px] border px-3.5 py-3 transition-colors duration-300 ${
          isActive
            ? 'border-nazzel-green/45 bg-nazzel-green-soft/90'
            : 'border-nazzel-border bg-nazzel-bg'
        }`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-nazzel-header text-[#F3D27A]">
            <Download className="h-4 w-4" />
          </span>
          <span className="truncate text-xs font-semibold text-nazzel-text">
            {step.previewLabel}
          </span>
        </div>
        <span
          className={`h-2.5 w-2.5 shrink-0 rounded-full transition-colors duration-300 ${
            isReached ? 'bg-nazzel-green' : 'bg-[#13221E]/15'
          }`}
        />
      </div>
    );
  }

  if (step.id === 'install') {
    return (
      <div
        aria-hidden="true"
        className={`rounded-[11px] border px-3.5 py-3 transition-colors duration-300 ${
          isActive
            ? 'border-nazzel-green/45 bg-nazzel-green-soft/90'
            : 'border-nazzel-border bg-nazzel-bg'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-nazzel-green text-nazzel-on-primary">
            <PackageOpen className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <span className="block truncate text-xs font-semibold text-nazzel-text">
              {step.previewLabel}
            </span>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-nazzel-header/12">
              <div
                className="h-full rounded-full bg-gradient-to-l from-nazzel-green to-nazzel-gold transition-all duration-700 ease-out"
                style={{ width: isReached ? '100%' : '22%' }}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-between gap-3 rounded-[11px] border px-3.5 py-3 transition-colors duration-300 ${
        isActive
          ? 'border-nazzel-green/45 bg-nazzel-green-soft/90'
          : 'border-nazzel-border bg-nazzel-bg'
      }`}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-gradient-to-br from-nazzel-green to-nazzel-header text-white">
          <AppWindow className="h-4 w-4" />
        </span>
        <span className="truncate text-xs font-semibold text-nazzel-text">
          {step.previewLabel}
        </span>
      </div>
      <CheckCircle2
        className={`h-4 w-4 shrink-0 transition-colors duration-300 ${
          isReached ? 'text-nazzel-green' : 'text-nazzel-muted'
        }`}
      />
    </div>
  );
}

export function HowItWorksSteps() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const targetRefs = useRef<Array<HTMLDivElement | null>>([]);
  const timersRef = useRef<number[]>([]);
  const hasStartedRef = useRef(false);

  // Default state is fully visible so steps remain readable if JS/observer never runs.
  const [motionEnabled, setMotionEnabled] = useState(false);
  const [armed, setArmed] = useState(false);
  const [revealedCount, setRevealedCount] = useState(INSTALL_STEPS.length);
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);
  const [pulseKey, setPulseKey] = useState(0);
  const [pointerPos, setPointerPos] = useState<PointerPosition | null>(null);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const revealAllStatic = useCallback(() => {
    clearTimers();
    hasStartedRef.current = true;
    setMotionEnabled(false);
    setArmed(false);
    setRevealedCount(INSTALL_STEPS.length);
    setPointerPos(null);
  }, [clearTimers]);

  const startSequence = useCallback(() => {
    if (hasStartedRef.current) {
      return;
    }
    hasStartedRef.current = true;
    clearTimers();

    setArmed(false);
    setRevealedCount(1);
    setActiveStepIndex(0);
    setPulseKey((k) => k + 1);

    const t2 = window.setTimeout(() => {
      setRevealedCount(2);
      setActiveStepIndex(1);
      setPulseKey((k) => k + 1);
    }, STEP_DELAY_MS);

    const t3 = window.setTimeout(() => {
      setRevealedCount(3);
      setActiveStepIndex(2);
      setPulseKey((k) => k + 1);
    }, STEP_DELAY_MS * 2);

    timersRef.current = [t2, t3];
  }, [clearTimers]);

  const updatePointer = useCallback((index: number) => {
    const stage = stageRef.current;
    const target = targetRefs.current[index];
    if (!stage || !target) {
      return;
    }
    const stageRect = stage.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    if (stageRect.width === 0 || targetRect.width === 0) {
      return;
    }
    setPointerPos(computePointerPosition(stageRect, targetRect, 0.5, 0.84));
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof window === 'undefined') {
      return;
    }

    const mediaQuery = window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;
    const hasIO = 'IntersectionObserver' in window;
    const prefersReduced = Boolean(mediaQuery?.matches);
    const rect = section.getBoundingClientRect();

    const mode = resolveInitialRevealMode({
      hasIntersectionObserver: hasIO,
      prefersReducedMotion: prefersReduced,
      rectTop: rect.top,
      rectBottom: rect.bottom,
      viewportHeight: window.innerHeight,
    });

    if (mode === 'immediate' || mode === 'already-passed') {
      revealAllStatic();
      return;
    }

    setMotionEnabled(true);

    const arm = shouldArmBeforeScroll({
      hasIntersectionObserver: hasIO,
      prefersReducedMotion: prefersReduced,
      rectTop: rect.top,
      viewportHeight: window.innerHeight,
    });

    if (arm) {
      setArmed(true);
      setRevealedCount(0);
    } else {
      startSequence();
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            startSequence();
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.16, rootMargin: '0px 0px -40px 0px' },
    );

    observer.observe(section);

    // Safety fallback if IntersectionObserver misses on fast jump scrolling.
    const handleScrollFallback = () => {
      if (hasStartedRef.current) {
        return;
      }
      const nextRect = section.getBoundingClientRect();
      if (nextRect.top < window.innerHeight * 0.88) {
        startSequence();
        observer.disconnect();
      }
    };

    window.addEventListener('scroll', handleScrollFallback, { passive: true });

    const handleMotionPrefChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        observer.disconnect();
        revealAllStatic();
      }
    };

    if (mediaQuery && typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleMotionPrefChange);
    }

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScrollFallback);
      if (mediaQuery && typeof mediaQuery.removeEventListener === 'function') {
        mediaQuery.removeEventListener('change', handleMotionPrefChange);
      }
      clearTimers();
    };
  }, [clearTimers, revealAllStatic, startSequence]);

  // Keep pointer locked onto the active step preview across transitions and resizes.
  useEffect(() => {
    if (!motionEnabled || revealedCount === 0) {
      return;
    }

    const rafId = window.requestAnimationFrame(() => {
      updatePointer(activeStepIndex);
    });
    const delayedId = window.setTimeout(() => {
      updatePointer(activeStepIndex);
    }, 340);

    const handleResize = () => updatePointer(activeStepIndex);
    window.addEventListener('resize', handleResize);

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && stageRef.current) {
      resizeObserver = new ResizeObserver(() => updatePointer(activeStepIndex));
      resizeObserver.observe(stageRef.current);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(delayedId);
      window.removeEventListener('resize', handleResize);
      resizeObserver?.disconnect();
    };
  }, [activeStepIndex, motionEnabled, revealedCount, updatePointer]);

  const handleFocusStep = (index: number) => {
    if (!motionEnabled || index >= revealedCount) {
      return;
    }
    setActiveStepIndex(index);
    setPulseKey((k) => k + 1);
  };

  const progressPercent = computeStepProgressPercent(
    revealedCount,
    INSTALL_STEPS.length,
  );
  const activeStep = INSTALL_STEPS[activeStepIndex] ?? INSTALL_STEPS[0];
  const showAnimatedPointer = motionEnabled && revealedCount > 0 && pointerPos !== null;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="how-it-works-heading"
      data-testid="how-it-works-section"
      data-motion={motionEnabled ? 'active' : 'static'}
      data-revealed-count={revealedCount}
      className="mx-auto max-w-6xl px-4 pt-20 sm:px-6 sm:pt-24 lg:px-8"
    >
      <div className="mx-auto max-w-xl text-center">
        <h2
          id="how-it-works-heading"
          className="text-[clamp(1.7rem,3.2vw,2.3rem)] font-bold text-nazzel-text"
        >
          إزاي تشتغل؟
        </h2>
        <p className="mt-2.5 text-[15px] leading-relaxed text-nazzel-muted sm:text-base">
          ثلاث خطوات بسيطة تفصلك عن تشغيل تطبيقك.
        </p>
      </div>

      <div ref={stageRef} className="relative mt-11 pb-10 md:pb-12">
        {/* RTL connecting line (desktop) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[52px] right-[16%] left-[16%] hidden h-[2px] overflow-hidden rounded-full bg-nazzel-header/12 md:block"
        >
          <div
            className="nazzel-step-progress h-full w-full origin-right bg-gradient-to-l from-nazzel-green via-[#10B981] to-nazzel-gold"
            style={{
              transform: `scaleX(${progressPercent / 100})`,
            }}
          />
        </div>

        <ol className="relative grid grid-cols-1 gap-6 md:grid-cols-3">
          {INSTALL_STEPS.map((step, index) => {
            const isVisible = !armed || index < revealedCount;
            const isReached = index < revealedCount;
            const isActive = motionEnabled && index === activeStepIndex && isReached;

            return (
              <li
                key={step.id}
                data-testid={`step-item-${index + 1}`}
                data-step-visible={isVisible ? 'true' : 'false'}
                data-step-active={isActive ? 'true' : 'false'}
                onMouseEnter={() => handleFocusStep(index)}
                onFocus={() => handleFocusStep(index)}
                style={{
                  transitionDelay: motionEnabled && isVisible ? `${index * 40}ms` : '0ms',
                }}
                className={`nazzel-step-item nazzel-card relative flex flex-col p-7 border transition-all ${
                  isVisible ? 'is-visible' : 'is-hidden'
                } ${
                  isActive
                    ? 'border-nazzel-green/35 shadow-[0_14px_34px_rgba(11,59,50,0.12)]'
                    : 'border-transparent'
                }`}
              >
                <span
                  className={`inline-flex h-12 w-12 items-center justify-center rounded-[12px] text-lg font-bold tabular-nums transition-all duration-300 ${
                    isReached
                      ? 'bg-nazzel-header text-[#F3D27A] shadow-[0_8px_20px_rgba(11,59,50,0.2)]'
                      : 'bg-nazzel-green-soft text-nazzel-header'
                  }`}
                >
                  {step.num}
                </span>

                <h3 className="mt-5 text-lg font-bold text-nazzel-text">
                  {step.title}
                </h3>

                <p className="mt-2 flex-1 text-[15px] leading-relaxed text-nazzel-muted">
                  {step.description}
                </p>

                <div
                  ref={(node) => {
                    targetRefs.current[index] = node;
                  }}
                  className="mt-5"
                >
                  <StepMiniPreview
                    step={step}
                    isActive={isActive}
                    isReached={isReached}
                  />
                </div>

                {/* Inline caption fallback when motion is reduced or disabled */}
                {!motionEnabled && (
                  <p className="mt-3 text-xs font-semibold text-nazzel-green">
                    {step.pointerCaption}
                  </p>
                )}
              </li>
            );
          })}
        </ol>

        {/* Smooth moving explanatory mouse pointer + short caption */}
        {showAnimatedPointer && (
          <div
            aria-hidden="true"
            dir="ltr"
            data-testid="steps-pointer"
            className="nazzel-step-pointer pointer-events-none absolute top-0 left-0 z-20"
            style={{
              transform: `translate3d(${pointerPos.x}px, ${pointerPos.y}px, 0)`,
              opacity: 1,
            }}
          >
            {/* Subtle click ripple ring */}
            <span
              key={pulseKey}
              className="nazzel-click-ring absolute -top-2.5 -left-2.5 h-6 w-6 rounded-full border-2 border-nazzel-green/70"
            />

            {/* Sleek minimal mouse pointer */}
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              className="relative -top-0.5 -left-0.5 drop-shadow-[0_4px_10px_rgba(11,59,50,0.34)]"
            >
              <path
                d="M4.2 3.2L19.4 10.6L12.6 12.9L10.3 19.7L4.2 3.2Z"
                fill="var(--nazzel-primary-dark)"
                stroke="#FFFFFF"
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
            </svg>

            {/* Short caption badge following the pointer */}
            <div
              dir="rtl"
              data-testid="steps-pointer-caption"
              className={`nazzel-step-caption absolute top-6 whitespace-nowrap rounded-[9px] border border-nazzel-gold/45 bg-nazzel-header px-3 py-1.5 text-xs font-semibold text-white shadow-[0_10px_24px_rgba(11,59,50,0.28)] ${
                pointerPos.alignCaption === 'right'
                  ? 'left-0'
                  : pointerPos.alignCaption === 'left'
                    ? 'right-0'
                    : 'left-1/2 -translate-x-1/2'
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-nazzel-gold" />
                <span>{activeStep.pointerCaption}</span>
              </span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
