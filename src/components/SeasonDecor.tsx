import { useEffect, useState, type CSSProperties } from 'react';
import type { ThemeSeason } from '../utils/theme';

interface SeasonDecorProps {
  season: ThemeSeason;
  seasonYear: number | null;
}

type NewYearPhase = 'idle' | 'inflate' | 'pop' | 'greeting' | 'calm' | 'done';

const INTRO_SESSION_KEY = 'nazzel:newyear-intro';

// لحظات الاحتفال بالمللي ثانية
const INFLATE_MS = 1800;
const POP_MS = 1800;
const GREETING_MS = 2350;
const DONE_MS = 6200;
const CALM_DONE_MS = 5200;

// شرايط الزينة: مواضع وأحجام محسوبة بشكل ثابت، عشان الشكل يبقى واحد كل مرة
const CONFETTI = Array.from({ length: 44 }, (_, index) => {
  const spread = index / 43;
  const angle = (-78 + spread * 156) * (Math.PI / 180);
  const distance = 30 + ((index * 17) % 38);

  return {
    dx: Math.round(Math.sin(angle) * distance * 10) / 10,
    dy: Math.round(-Math.cos(angle) * distance * 10) / 10,
    rot: 180 + ((index * 73) % 540),
    delay: (index % 7) * 18,
    duration: 2200 + ((index * 137) % 700),
    width: index % 4 === 0 ? 5 : 8 + (index % 3) * 2,
    height: index % 6 === 0 ? 30 : 14 + (index % 4) * 4,
    color: index % 4,
  };
});

const CONFETTI_COLORS = [
  'var(--nazzel-accent)',
  'var(--nazzel-primary)',
  'color-mix(in srgb, var(--nazzel-accent) 55%, #ffffff)',
  'color-mix(in srgb, var(--nazzel-primary) 62%, var(--nazzel-text))',
];

// ---------- ثلج راس السنة ----------
const nzRand = (seed: number): number => {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

const round1 = (value: number): number => Math.round(value * 10) / 10;

const SNOW_FLAKES = Array.from({ length: 46 }, (_, index) => ({
  left: round1(nzRand(index + 1) * 100),
  top: round1(8 + nzRand(index + 61) * 84),
  size: round1(2 + nzRand(index + 11) * 3.4),
  duration: round1(16 + nzRand(index + 21) * 14),
  delay: round1(-nzRand(index + 31) * 30),
  drift: Math.round((nzRand(index + 41) - 0.5) * 90),
  opacity: round1(0.34 + nzRand(index + 51) * 0.46),
}));

const SKIERS = [
  { top: '13vh', width: 58, duration: 27, delay: 0 },
  { top: '16vh', width: 46, duration: 36, delay: 9 },
  { top: '18.5vh', width: 38, duration: 46, delay: 18 },
];

const WINTER_STYLES = `
.nazzel-snow {
  position: absolute;
  inset: 0;
  z-index: 24;
  overflow: hidden;
  pointer-events: none;
}

.nazzel-snow-flake {
  position: absolute;
  top: -12vh;
  left: var(--nz-left, 0%);
  width: var(--nz-size, 3px);
  height: var(--nz-size, 3px);
  border-radius: 50%;
  background: radial-gradient(
    circle at 34% 30%,
    #ffffff 0%,
    color-mix(in srgb, #ffffff 74%, var(--nazzel-accent)) 64%,
    color-mix(in srgb, #ffffff 52%, var(--nazzel-accent)) 100%
  );
  opacity: var(--nz-op, 0.6);
  animation: nzSnowFall var(--nz-dur, 20s) linear infinite;
  animation-delay: var(--nz-delay, 0s);
  will-change: transform;
}

.nazzel-snow-skiers {
  position: absolute;
  inset: 0;
  transition: opacity 600ms ease;
}

.nazzel-snow-skiers[data-dim="true"] {
  opacity: 0;
}

.nazzel-ski {
  position: absolute;
  top: var(--sk-top, 13vh);
  left: 0;
  width: var(--sk-w, 58px);
  color: color-mix(in srgb, #ffffff 86%, var(--nazzel-accent));
  opacity: 0;
  filter: drop-shadow(0 3px 9px rgba(3, 8, 18, 0.45));
  animation: nzSki var(--sk-dur, 30s) linear infinite;
  animation-delay: var(--sk-delay, 0s);
}

.nazzel-ski svg {
  display: block;
  width: 100%;
  height: auto;
}

@keyframes nzSnowFall {
  0% {
    transform: translate3d(0, 0, 0);
  }
  100% {
    transform: translate3d(var(--nz-drift, 0px), 126vh, 0);
  }
}

@keyframes nzSki {
  0% {
    transform: translate3d(-14vw, 0, 0);
    opacity: 0;
  }
  7% {
    opacity: 0.95;
  }
  88% {
    opacity: 0.95;
  }
  100% {
    transform: translate3d(var(--sk-end, 60vw), var(--sk-rise, 2vh), 0);
    opacity: 0;
  }
}

@media (max-width: 640px) {
  .nazzel-ski {
    --sk-end: 104vw;
    --sk-rise: 0vh;
    width: calc(var(--sk-w, 58px) * 0.78);
  }
}

@media (prefers-reduced-motion: reduce) {
  .nazzel-snow-flake {
    animation: none;
    top: var(--nz-top, 20%);
  }

  .nazzel-ski {
    animation: none;
    opacity: 0.9;
    transform: translate3d(var(--sk-static, 8vw), 0, 0);
  }
}

/* لمسة شتوية على الصفحة كلها — الموسم ده بس */
:root[data-season="newyear"] main {
  position: relative;
  z-index: 1;
}

:root[data-season="newyear"] .nazzel-card,
:root[data-season="newyear"] .nazzel-hero-banner {
  position: relative;
  border-color: color-mix(in srgb, #ffffff 18%, var(--nazzel-border));
}

:root[data-season="newyear"] .nazzel-hero-cta,
:root[data-season="newyear"] .nazzel-shimmer-btn {
  position: relative;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, #ffffff 58%, var(--nazzel-accent));
  background-image: linear-gradient(
    180deg,
    rgba(214, 233, 250, 0.85) 0%,
    rgba(214, 233, 250, 0.32) 24%,
    rgba(214, 233, 250, 0) 56%
  );
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.85),
    0 8px 20px rgba(3, 8, 18, 0.2);
}

:root[data-season="newyear"] .nazzel-hero-cta::before,
:root[data-season="newyear"] .nazzel-shimmer-btn::before {
  content: "";
  position: absolute;
  inset-inline: 5%;
  top: 0;
  height: 6px;
  z-index: 2;
  border-radius: 999px;
  pointer-events: none;
  background:
    radial-gradient(60% 100% at 22% 0%, rgba(214, 233, 250, 0.98) 0%, transparent 72%),
    radial-gradient(55% 100% at 62% 0%, rgba(226, 240, 252, 0.92) 0%, transparent 70%),
    radial-gradient(45% 100% at 88% 0%, rgba(219, 236, 251, 0.95) 0%, transparent 74%);
}

:root[data-season="newyear"] header::after {
  content: "";
  position: absolute;
  inset-inline: 0;
  bottom: -1px;
  height: 1px;
  pointer-events: none;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(255, 255, 255, 0.5) 18%,
    rgba(255, 255, 255, 0.22) 50%,
    rgba(255, 255, 255, 0.5) 82%,
    transparent 100%
  );
}
`;

function SkierMark({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 76 46" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0.5" />
        </linearGradient>
      </defs>
      <path
        d="M3 34.5C10 33 17 34 25 34.5"
        fill="none"
        stroke={`url(#${id})`}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M44 22l-6 8-4 4" />
        <path d="M44 22l3 8 4 4.5" />
        <path d="M44 22l6-9" />
        <path d="M49.5 16.5l6.5 3.5" />
        <path d="M26 34.5l26 1.5" />
        <path d="M28 39l26 1.5" />
      </g>
      <circle cx="51.5" cy="10" r="3.1" fill="currentColor" />
      <path
        d="M56 20l2 12"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity="0.75"
      />
    </svg>
  );
}

function isLandingPageRoute(): boolean {
  if (typeof window === 'undefined') {
    return true;
  }
  const hash = window.location.hash.replace(/^#/, '').trim();
  if (hash.startsWith('/')) {
    return hash === '/';
  }
  return window.location.pathname === '/' || window.location.pathname === '';
}

function toArabicDigits(value: number): string {
  return String(value).replace(/\d/g, (digit) => '٠١٢٣٤٥٦٧٨٩'[Number(digit)]);
}

function SnowLayer({ dim }: { dim: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [onLanding, setOnLanding] = useState(isLandingPageRoute);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    const onRouteChange = () => setOnLanding(isLandingPageRoute());
    onScroll();
    onRouteChange();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('hashchange', onRouteChange);
    window.addEventListener('popstate', onRouteChange);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('hashchange', onRouteChange);
      window.removeEventListener('popstate', onRouteChange);
    };
  }, []);

  return (
    <div className="nazzel-snow" aria-hidden="true">
      {SNOW_FLAKES.map((flake, index) => (
        <span
          key={index}
          className="nazzel-snow-flake"
          style={
            {
              '--nz-left': `${flake.left}%`,
              '--nz-top': `${flake.top}%`,
              '--nz-size': `${flake.size}px`,
              '--nz-dur': `${flake.duration}s`,
              '--nz-delay': `${flake.delay}s`,
              '--nz-drift': `${flake.drift}px`,
              '--nz-op': flake.opacity,
            } as CSSProperties
          }
        />
      ))}

      {onLanding && (
        <div className="nazzel-snow-skiers" data-dim={dim || scrolled ? 'true' : 'false'}>
          {SKIERS.map((skier, index) => (
            <span
              key={index}
              className="nazzel-ski"
              style={
                {
                  '--sk-top': skier.top,
                  '--sk-w': `${skier.width}px`,
                  '--sk-dur': `${skier.duration}s`,
                  '--sk-delay': `${skier.delay}s`,
                  '--sk-static': `${12 + index * 26}vw`,
                } as CSSProperties
              }
            >
              <SkierMark id={`nzSkierTrail${index}`} />
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

const NEW_YEAR_STYLES = `
.nazzel-season-decor.nazzel-season-decor--newyear {
  opacity: 1;
  z-index: 0;
}

.nazzel-season-decor.nazzel-season-decor--newyear-intro {
  z-index: 35;
}

.nazzel-ny {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

.nazzel-ny-aura {
  position: absolute;
  inset: -12%;
  background: radial-gradient(
    58% 44% at 50% 38%,
    color-mix(in srgb, var(--nazzel-accent) 20%, transparent),
    transparent 72%
  );
  opacity: 0.6;
  animation: nyAura 14s ease-in-out infinite;
}

.nazzel-ny[data-phase="idle"] .nazzel-ny-aura,
.nazzel-ny[data-phase="done"] .nazzel-ny-aura {
  opacity: 0;
  animation: none;
  transition: opacity 700ms ease;
}

.nazzel-ny-stage {
  position: absolute;
  inset: 0;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: clamp(0.55rem, 1.5vw, 1.25rem);
  padding: 0 6vw clamp(1.5rem, 9vh, 6rem);
  text-align: center;
  transition: opacity 700ms ease, visibility 700ms ease;
}

.nazzel-ny-stage::before {
  content: "";
  position: absolute;
  inset: 0;
  background: radial-gradient(
    120% 68% at 50% 50%,
    color-mix(in srgb, var(--nazzel-bg) 92%, transparent) 0%,
    color-mix(in srgb, var(--nazzel-bg) 74%, transparent) 58%,
    transparent 86%
  );
  pointer-events: none;
}

.nazzel-ny[data-phase="done"] .nazzel-ny-stage {
  opacity: 0;
  visibility: hidden;
}

@media (max-width: 640px) {
  .nazzel-ny-stage {
    justify-content: flex-start;
    padding-top: 21vh;
  }

  .nazzel-ny-stage::before {
    background: radial-gradient(
      135% 38% at 50% 34%,
      color-mix(in srgb, var(--nazzel-bg) 98%, transparent) 0%,
      color-mix(in srgb, var(--nazzel-bg) 92%, transparent) 62%,
      transparent 92%
    );
  }
}

.nazzel-ny-digits,
.nazzel-ny-greeting {
  position: relative;
  z-index: 1;
}

.nazzel-ny-digits {
  display: flex;
  align-items: flex-start;
  justify-content: center;
  gap: clamp(0.4rem, 1.7vw, 1.4rem);
  direction: ltr;
  filter: drop-shadow(
    0 16px 34px color-mix(in srgb, var(--nazzel-accent) 26%, transparent)
  );
}

.nazzel-ny[data-phase="greeting"] .nazzel-ny-digits,
.nazzel-ny[data-phase="done"] .nazzel-ny-digits {
  display: none;
}

/* كل رقم بقى بالونة: جسم بيضاوي + لمعة + عقدة + خيط متعرّج */
.nazzel-ny-digit {
  --ny-bw: clamp(3.9rem, 15vw, 6.8rem);
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  transform-origin: 50% 88%;
  will-change: transform, opacity;
}

.nazzel-ny-balloon {
  position: relative;
  display: grid;
  place-items: center;
  width: var(--ny-bw);
  height: calc(var(--ny-bw) * 1.14);
  border-radius: 50% 50% 47% 47% / 45% 45% 55% 55%;
  background:
    radial-gradient(
      74% 58% at 74% 86%,
      color-mix(in srgb, var(--nazzel-primary) 86%, #3b2407) 0%,
      transparent 58%
    ),
    linear-gradient(
      168deg,
      color-mix(in srgb, var(--nazzel-accent) 58%, #ffffff) 0%,
      var(--nazzel-accent) 34%,
      var(--nazzel-primary) 84%
    );
  box-shadow:
    inset -6px -13px 22px color-mix(in srgb, var(--nazzel-primary) 52%, #3b2407),
    inset 7px 9px 18px rgba(255, 255, 255, 0.4),
    0 12px 26px color-mix(in srgb, var(--nazzel-primary) 24%, transparent);
  transform-origin: 50% 76%;
}

.nazzel-ny-gloss {
  position: absolute;
  top: 7%;
  left: 11%;
  width: 44%;
  height: 30%;
  border-radius: 50%;
  background: radial-gradient(
    ellipse at 50% 50%,
    rgba(255, 255, 255, 0.95) 0%,
    rgba(255, 255, 255, 0.4) 46%,
    rgba(255, 255, 255, 0) 76%
  );
  transform: rotate(-24deg);
  filter: blur(0.6px);
}

.nazzel-ny-gloss::after {
  content: "";
  position: absolute;
  right: -56%;
  bottom: -118%;
  width: 36%;
  height: 32%;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.5), transparent 72%);
}

.nazzel-ny-num {
  position: relative;
  z-index: 1;
  font-size: calc(var(--ny-bw) * 0.56);
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.02em;
  color: color-mix(in srgb, var(--nazzel-primary) 32%, #22160a);
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.5);
}

.nazzel-ny-knot {
  position: absolute;
  bottom: -7px;
  left: 50%;
  width: calc(var(--ny-bw) * 0.11);
  height: calc(var(--ny-bw) * 0.09);
  transform: translateX(-50%);
  background: color-mix(in srgb, var(--nazzel-primary) 80%, #3b2407);
  clip-path: polygon(0 0, 100% 0, 50% 100%);
}

.nazzel-ny-string {
  width: calc(var(--ny-bw) * 0.24);
  height: calc(var(--ny-bw) * 0.62);
  margin-top: 5px;
  overflow: visible;
  transform-origin: 50% 0%;
  opacity: 0.72;
}

.nazzel-ny-string path {
  fill: none;
  stroke: color-mix(in srgb, var(--nazzel-accent) 58%, var(--nazzel-muted));
  stroke-width: 1.5;
  stroke-linecap: round;
}

.nazzel-ny[data-phase="inflate"] .nazzel-ny-digit {
  animation: nyBalloon ${INFLATE_MS}ms cubic-bezier(0.24, 1.02, 0.32, 1) both;
  animation-delay: calc(var(--ny-index, 0) * 85ms);
}

.nazzel-ny[data-phase="inflate"] .nazzel-ny-balloon {
  animation: nyWobble 820ms ease-in-out infinite alternate;
  animation-delay: calc(var(--ny-index, 0) * 85ms + 260ms);
}

.nazzel-ny[data-phase="inflate"] .nazzel-ny-string {
  animation: nySway 2.8s ease-in-out infinite alternate;
  animation-delay: calc(var(--ny-index, 0) * 85ms + 600ms);
}

.nazzel-ny[data-phase="pop"] .nazzel-ny-digit {
  animation: nyBurst 220ms cubic-bezier(0.3, 0, 0.8, 0.4) forwards;
}

.nazzel-ny[data-phase="pop"] .nazzel-ny-balloon,
.nazzel-ny[data-phase="pop"] .nazzel-ny-string,
.nazzel-ny[data-phase="calm"] .nazzel-ny-digit,
.nazzel-ny[data-phase="calm"] .nazzel-ny-balloon,
.nazzel-ny[data-phase="calm"] .nazzel-ny-string {
  animation: none;
}

@media (max-width: 640px) {
  .nazzel-ny-digit {
    --ny-bw: clamp(3.5rem, 15.5vw, 4.6rem);
  }
}

.nazzel-ny-flash {
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: 0;
  width: min(44vw, 24rem);
  height: min(44vw, 24rem);
  border-radius: 999px;
  background: radial-gradient(
    circle,
    color-mix(in srgb, var(--nazzel-accent) 62%, #ffffff) 0%,
    color-mix(in srgb, var(--nazzel-accent) 26%, transparent) 36%,
    transparent 66%
  );
  opacity: 0;
  transform: translate(-50%, -50%) scale(0.3);
  animation: nyFlash 380ms ease-out forwards;
}

.nazzel-ny-burst {
  position: absolute;
  top: 46%;
  left: 50%;
  width: 0;
  height: 0;
  z-index: 2;
}

.nazzel-ny-piece {
  position: absolute;
  top: 0;
  left: 0;
  border-radius: 2px;
  opacity: 0;
  animation: nyConfetti cubic-bezier(0.16, 0.84, 0.34, 1) forwards;
  will-change: transform, opacity;
}

.nazzel-ny-greeting {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: clamp(0.45rem, 1.2vw, 0.85rem);
  max-width: 46rem;
}

.nazzel-ny-greet-big {
  margin: 0;
  font-size: clamp(1.2rem, 3.1vw, 2.35rem);
  font-weight: 800;
  line-height: 1.55;
  color: var(--nazzel-text);
  text-wrap: balance;
  text-shadow: 0 6px 26px color-mix(in srgb, var(--nazzel-accent) 26%, transparent);
  animation: nyGreetIn 720ms cubic-bezier(0.16, 1, 0.3, 1) both;
}

.nazzel-ny-greet-small {
  margin: 0;
  font-size: clamp(0.92rem, 1.9vw, 1.2rem);
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--nazzel-muted);
  animation: nyGreetIn 720ms cubic-bezier(0.16, 1, 0.3, 1) both;
  animation-delay: 260ms;
}

.nazzel-ny-rule {
  width: clamp(3rem, 12vw, 7rem);
  height: 1px;
  background: linear-gradient(
    90deg,
    transparent,
    color-mix(in srgb, var(--nazzel-accent) 70%, transparent),
    transparent
  );
  animation: nyRuleIn 720ms ease-out both;
  animation-delay: 140ms;
}

.nazzel-ny-badge {
  position: absolute;
  inset-inline-end: clamp(0.75rem, 2vw, 1.5rem);
  bottom: clamp(0.75rem, 2vw, 1.5rem);
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.9rem;
  border-radius: 999px;
  border: 1px solid var(--nazzel-accent);
  border-color: color-mix(in srgb, var(--nazzel-accent) 42%, transparent);
  background: var(--nazzel-card);
  background: color-mix(in srgb, var(--nazzel-card) 74%, transparent);
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--nazzel-text);
  animation: nyBadgeIn 700ms ease-out both;
  animation-delay: 900ms;
}

.nazzel-ny-badge-dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: var(--nazzel-primary);
  box-shadow: 0 0 10px color-mix(in srgb, var(--nazzel-primary) 70%, transparent);
}

@keyframes nyBalloon {
  0% {
    opacity: 0;
    transform: scale(0.18, 0.14) rotate(var(--ny-tilt, 0deg));
    filter: blur(6px);
  }
  26% {
    opacity: 1;
    transform: scale(0.52, 0.44) rotate(calc(var(--ny-tilt, 0deg) * 0.6));
    filter: blur(0);
  }
  50% {
    transform: scale(0.84, 0.8) rotate(calc(var(--ny-tilt, 0deg) * 1.15));
  }
  68% {
    transform: scale(1.05, 0.97) rotate(calc(var(--ny-tilt, 0deg) * 0.5));
  }
  82% {
    transform: scale(0.97, 1.03) rotate(calc(var(--ny-tilt, 0deg) * 1.05));
  }
  100% {
    opacity: 1;
    transform: scale(1.06, 1.04) rotate(var(--ny-tilt, 0deg));
    filter: blur(0);
  }
}

@keyframes nyWobble {
  from {
    transform: scale(0.985, 1.02) skewX(-1.3deg);
  }
  to {
    transform: scale(1.02, 0.975) skewX(1.3deg);
  }
}

@keyframes nySway {
  from {
    rotate: -3deg;
  }
  to {
    rotate: 3deg;
  }
}

@keyframes nyBurst {
  0% {
    opacity: 1;
    transform: scale(1.06, 1.04);
    filter: blur(0);
  }
  45% {
    opacity: 1;
    transform: scale(1.16, 1.14);
    filter: blur(0);
  }
  100% {
    opacity: 0;
    transform: scale(1.34, 1.3);
    filter: blur(12px);
  }
}

@keyframes nyFlash {
  0% {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.3);
  }
  24% {
    opacity: 0.82;
    transform: translate(-50%, -50%) scale(0.92);
  }
  100% {
    opacity: 0;
    transform: translate(-50%, -50%) scale(1.3);
  }
}

@keyframes nyConfetti {
  0% {
    opacity: 0;
    transform: translate3d(0, 0, 0) rotate(0deg) scale(0.45);
  }
  8% {
    opacity: 1;
  }
  58% {
    opacity: 1;
    transform: translate3d(calc(var(--ny-dx) * 0.78vw), calc(var(--ny-dy) * 0.78vh), 0)
      rotate(calc(var(--ny-rot) * 0.66deg)) scale(1);
  }
  100% {
    opacity: 0;
    transform: translate3d(calc(var(--ny-dx) * 1vw), calc(var(--ny-dy) * 1vh + 52vh), 0)
      rotate(calc(var(--ny-rot) * 1deg)) scale(0.86);
  }
}

@keyframes nyGreetIn {
  0% {
    opacity: 0;
    transform: translateY(0.55em) scale(0.97);
    filter: blur(6px);
  }
  100% {
    opacity: 1;
    transform: none;
    filter: blur(0);
  }
}

@keyframes nyRuleIn {
  from {
    opacity: 0;
    transform: scaleX(0.2);
  }
  to {
    opacity: 1;
    transform: scaleX(1);
  }
}

@keyframes nyBadgeIn {
  from {
    opacity: 0;
    transform: translateY(0.6em);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes nyAura {
  0%, 100% {
    opacity: 0.45;
    transform: scale(1);
  }
  50% {
    opacity: 0.68;
    transform: scale(1.06);
  }
}

@media (prefers-reduced-motion: reduce) {
  .nazzel-ny-aura {
    animation: none;
  }

  .nazzel-ny-digit,
  .nazzel-ny-balloon,
  .nazzel-ny-string,
  .nazzel-ny-greet-big,
  .nazzel-ny-greet-small,
  .nazzel-ny-rule,
  .nazzel-ny-badge {
    animation: none;
    opacity: 1;
    transform: none;
    filter: none;
  }

  .nazzel-ny-piece,
  .nazzel-ny-flash {
    display: none;
  }
}
`;

const SHARED_SEASON_STYLES = `
.nazzel-sz {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

.nazzel-sz-stage {
  position: absolute;
  inset: 0;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: clamp(0.7rem, 2vw, 1.5rem);
  padding: 0 6vw clamp(1.5rem, 9vh, 6rem);
  text-align: center;
  background: color-mix(in srgb, var(--nazzel-bg) 90%, transparent);
  -webkit-backdrop-filter: blur(10px) saturate(1.06);
  backdrop-filter: blur(10px) saturate(1.06);
  transition: opacity 700ms ease, visibility 700ms ease;
}

.nazzel-sz[data-phase="done"] .nazzel-sz-stage,
.nazzel-sz[data-phase="idle"] .nazzel-sz-stage {
  opacity: 0;
  visibility: hidden;
}

.nazzel-sz-greeting {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: clamp(0.4rem, 1.1vw, 0.8rem);
  max-width: 46rem;
}

.nazzel-sz-greet-big {
  margin: 0;
  font-size: clamp(1.15rem, 3vw, 2.25rem);
  font-weight: 800;
  line-height: 1.55;
  color: var(--nazzel-text);
  text-wrap: balance;
  text-shadow: 0 6px 26px color-mix(in srgb, var(--nazzel-accent) 24%, transparent);
  animation: szGreetIn 760ms cubic-bezier(0.16, 1, 0.3, 1) both;
}

.nazzel-sz-greet-small {
  margin: 0;
  font-size: clamp(0.9rem, 1.85vw, 1.15rem);
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--nazzel-muted);
  animation: szGreetIn 760ms cubic-bezier(0.16, 1, 0.3, 1) both;
  animation-delay: 240ms;
}

.nazzel-sz-rule {
  width: clamp(3rem, 11vw, 6.5rem);
  height: 1px;
  background: linear-gradient(
    90deg,
    transparent,
    color-mix(in srgb, var(--nazzel-accent) 70%, transparent),
    transparent
  );
  animation: szRuleIn 700ms ease-out both;
  animation-delay: 120ms;
}

.nazzel-sz-badge {
  position: absolute;
  inset-inline-end: clamp(0.75rem, 2vw, 1.5rem);
  bottom: clamp(0.75rem, 2vw, 1.5rem);
  z-index: 3;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.45rem 0.85rem;
  border-radius: 999px;
  border: 1px solid color-mix(in srgb, var(--nazzel-accent) 42%, transparent);
  background: color-mix(in srgb, var(--nazzel-card) 78%, transparent);
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: var(--nazzel-text);
  animation: szBadgeIn 700ms ease-out both;
  animation-delay: 700ms;
}

.nazzel-sz-badge svg {
  width: 14px;
  height: 14px;
  color: var(--nazzel-accent);
}

.nazzel-sz-sky {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: clamp(0.6rem, 2vw, 1.6rem);
  color: var(--nazzel-accent);
}

.nazzel-sz-crescent {
  width: clamp(2.6rem, 6vw, 4.2rem);
  height: auto;
  filter: drop-shadow(0 0 18px color-mix(in srgb, var(--nazzel-accent) 45%, transparent));
}

.nazzel-sz-star {
  width: clamp(0.6rem, 1.4vw, 0.95rem);
  height: auto;
  opacity: 0;
  animation: szTwinkle 2.6s ease-in-out infinite both;
  animation-delay: var(--sz-star-delay, 0ms);
}

@media (max-width: 640px) {
  .nazzel-sz-stage {
    justify-content: flex-start;
    padding-top: 20vh;
  }

}

@keyframes szGreetIn {
  0% {
    opacity: 0;
    transform: translateY(0.5em) scale(0.98);
    filter: blur(6px);
  }
  100% {
    opacity: 1;
    transform: none;
    filter: blur(0);
  }
}

@keyframes szRuleIn {
  from {
    opacity: 0;
    transform: scaleX(0.25);
  }
  to {
    opacity: 1;
    transform: scaleX(1);
  }
}

@keyframes szBadgeIn {
  from {
    opacity: 0;
    transform: translateY(0.6em);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes szTwinkle {
  0%, 100% {
    opacity: 0.35;
    transform: scale(0.86);
  }
  50% {
    opacity: 1;
    transform: scale(1.08);
  }
}

@media (prefers-reduced-motion: reduce) {
  .nazzel-sz-greet-big,
  .nazzel-sz-greet-small,
  .nazzel-sz-rule,
  .nazzel-sz-badge,
  .nazzel-sz-star {
    animation: none;
    opacity: 1;
    transform: none;
    filter: none;
  }
}
`;

// مراحل المواسم التانية: ظهور الزينة، ثم التهنئة، ثم الاختفاء
type SimplePhase = 'idle' | 'intro' | 'greeting' | 'done';

const SIMPLE_GREETING_MS = 2600;
const SIMPLE_DONE_MS = 6400;
const SIMPLE_CALM_DONE_MS = 5200;

const simpleIntroKey = (season: string): string => `nazzel:intro:${season}`;

const RAMADAN_STYLES = `
.nazzel-season-decor.nazzel-season-decor--ramadan {
  opacity: 1;
  z-index: 35;
}

.nazzel-rm-lanterns {
  position: absolute;
  inset: 0;
  /* فوق ستارة التهنئة عشان الفوانيس تفضل منوّرة وقت الاحتفال */
  z-index: 3;
}

.nazzel-rm-lantern {
  position: absolute;
  top: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  transform-origin: 50% 0;
  animation: rmSwing 5.4s ease-in-out infinite alternate;
}

.nazzel-rm-chain {
  width: 1px;
  height: calc(var(--rm-chain, 0px) * var(--rm-chain-scale, 1));
  background: linear-gradient(
    180deg,
    transparent,
    color-mix(in srgb, var(--nazzel-accent) 55%, transparent)
  );
}

.nazzel-rm-lamp {
  position: relative;
  width: calc(clamp(50px, 6.2vw, 86px) * var(--rm-scale, 1));
}

.nazzel-rm-lamp svg {
  display: block;
  width: 100%;
  height: auto;
  color: color-mix(in srgb, var(--nazzel-accent) 84%, #ffffff);
}

.nazzel-rm-body {
  fill: color-mix(in srgb, var(--nazzel-accent) 24%, transparent);
}

.nazzel-rm-glow {
  position: absolute;
  left: 50%;
  top: 55%;
  width: 260%;
  aspect-ratio: 1;
  transform: translate(-50%, -50%);
  border-radius: 50%;
  background: radial-gradient(
    circle,
    color-mix(in srgb, var(--nazzel-accent) 62%, transparent) 0%,
    color-mix(in srgb, var(--nazzel-accent) 26%, transparent) 34%,
    transparent 70%
  );
  opacity: 0;
}

.nazzel-sz[data-phase="intro"] .nazzel-rm-glow,
.nazzel-sz[data-phase="greeting"] .nazzel-rm-glow {
  animation: rmLight 1100ms ease-out both;
  animation-delay: var(--rm-glow-delay, 0ms);
}

@media (max-width: 640px) {
  .nazzel-rm-lanterns {
    inset: 104px 0 0 0;
  }

  .nazzel-rm-lantern {
    --rm-chain-scale: 0.5;
  }

  .nazzel-rm-lamp {
    width: calc(clamp(40px, 12vw, 62px) * var(--rm-scale, 1));
  }

  .nazzel-rm .nazzel-sz-stage {
    padding-top: 32vh;
  }
}

@keyframes rmSwing {
  from {
    transform: rotate(-2.2deg);
  }
  to {
    transform: rotate(2.2deg);
  }
}

@keyframes rmLight {
  0% {
    opacity: 0;
  }
  55% {
    opacity: 1;
  }
  100% {
    opacity: 0.92;
  }
}

@media (prefers-reduced-motion: reduce) {
  .nazzel-rm-lantern {
    animation: none;
  }

  .nazzel-rm-glow {
    animation: none;
    opacity: 0.6;
  }
}
`;

const RAMADAN_LANTERNS = [
  { left: '11%', chain: '0px', scale: 1, swing: '0ms', glow: '220ms' },
  { left: '33%', chain: '46px', scale: 0.74, swing: '420ms', glow: '760ms' },
  { left: '63%', chain: '18px', scale: 1.1, swing: '180ms', glow: '1240ms' },
  { left: '84%', chain: '62px', scale: 0.82, swing: '640ms', glow: '1680ms' },
];

function CrescentMark({ id, className }: { id: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <defs>
        <mask id={id}>
          <rect width="100" height="100" fill="black" />
          <circle cx="50" cy="50" r="42" fill="white" />
          <circle cx="65" cy="43" r="35" fill="black" />
        </mask>
      </defs>
      <rect width="100" height="100" fill="currentColor" mask={`url(#${id})`} />
    </svg>
  );
}

function StarMark({ className, delay }: { className?: string; delay?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      style={{ '--sz-star-delay': delay ?? '0ms' } as CSSProperties}
    >
      <path
        d="M12 0c1.1 7.2 4.8 10.9 12 12-7.2 1.1-10.9 4.8-12 12-1.1-7.2-4.8-10.9-12-12C7.2 10.9 10.9 7.2 12 0z"
        fill="currentColor"
      />
    </svg>
  );
}

function LanternMark() {
  return (
    <svg viewBox="0 0 60 124" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M30 0v13" />
        <path d="M22 13h16" />
        <path d="M24 17h12l-1.6 4.4H25.6z" />
        <path
          className="nazzel-rm-body"
          d="M30 21.4c-10.6 11.6-16.4 25-16.4 37.2 0 16.4 7 27 16.4 27s16.4-10.6 16.4-27c0-12.2-5.8-25.6-16.4-37.2z"
        />
        <path d="M30 85.6c-6 0-10.4 3.4-10.4 7.2h20.8c0-3.8-4.4-7.2-10.4-7.2z" />
        <path d="M30 92.8v7.6" />
        <circle cx="30" cy="107" r="4.2" />
      </g>
    </svg>
  );
}

function RamadanLayer({ phase }: { phase: SimplePhase }) {
  const showGreeting = phase === 'greeting' || phase === 'done';

  return (
    <div className="nazzel-sz nazzel-rm" data-phase={phase}>
      <style>{SHARED_SEASON_STYLES + RAMADAN_STYLES}</style>

      <div className="nazzel-rm-lanterns" aria-hidden="true">
        {RAMADAN_LANTERNS.map((lamp, index) => (
          <div
            key={index}
            className="nazzel-rm-lantern"
            style={
              {
                left: lamp.left,
                animationDelay: lamp.swing,
                '--rm-chain': lamp.chain,
                '--rm-scale': lamp.scale,
                '--rm-glow-delay': lamp.glow,
              } as CSSProperties
            }
          >
            <span className="nazzel-rm-chain" />
            <span className="nazzel-rm-lamp">
              <span className="nazzel-rm-glow" />
              <LanternMark />
            </span>
          </div>
        ))}
      </div>

      <div className="nazzel-sz-stage">
        <div className="nazzel-sz-sky">
          <CrescentMark id="nzCrescentRamadan" className="nazzel-sz-crescent" />
          <StarMark className="nazzel-sz-star" delay="0ms" />
          <StarMark className="nazzel-sz-star" delay="700ms" />
          <StarMark className="nazzel-sz-star" delay="1400ms" />
        </div>

        {showGreeting && (
          <div className="nazzel-sz-greeting">
            <p className="nazzel-sz-greet-big">منصة نزّل تهنئكم بشهر رمضان المبارك</p>
            <span className="nazzel-sz-rule" aria-hidden="true" />
            <p className="nazzel-sz-greet-small">رمضان كريم</p>
          </div>
        )}
      </div>

      {phase !== 'idle' && (
        <div className="nazzel-sz-badge">
          <CrescentMark id="nzBadgeRamadan" />
          <span>رمضان كريم</span>
        </div>
      )}
    </div>
  );
}

const EID_FITR_STYLES = `
.nazzel-season-decor.nazzel-season-decor--eid_fitr {
  opacity: 1;
  z-index: 35;
}

.nazzel-ef-balloons,
.nazzel-ef-ribbons {
  position: absolute;
  inset: 0;
  z-index: 3;
}

.nazzel-ef-balloon {
  position: absolute;
  bottom: -20vh;
  left: var(--ef-left, 20%);
  display: flex;
  flex-direction: column;
  align-items: center;
  animation: efRise var(--ef-dur, 2600ms) cubic-bezier(0.22, 0.9, 0.3, 1) both;
  animation-delay: var(--ef-delay, 0ms);
}

.nazzel-ef-bal {
  position: relative;
  display: grid;
  place-items: center;
  width: var(--ef-w, 64px);
  height: calc(var(--ef-w, 64px) * 1.16);
  border-radius: 50% 50% 47% 47% / 45% 45% 55% 55%;
  background: linear-gradient(
    168deg,
    color-mix(in srgb, var(--ef-c1) 55%, #ffffff) 0%,
    var(--ef-c1) 36%,
    var(--ef-c2) 88%
  );
  box-shadow:
    inset -5px -11px 18px color-mix(in srgb, var(--ef-c2) 42%, #2a1a05),
    inset 6px 8px 16px rgba(255, 255, 255, 0.38),
    0 10px 24px color-mix(in srgb, var(--ef-c2) 20%, transparent);
  transform-origin: 50% 92%;
  animation: efSway 3.6s ease-in-out infinite alternate;
  animation-delay: var(--ef-delay, 0ms);
}

.nazzel-ef-gloss {
  position: absolute;
  top: 7%;
  left: 11%;
  width: 44%;
  height: 30%;
  border-radius: 50%;
  background: radial-gradient(
    ellipse at 50% 50%,
    rgba(255, 255, 255, 0.9) 0%,
    rgba(255, 255, 255, 0.36) 46%,
    rgba(255, 255, 255, 0) 76%
  );
  transform: rotate(-24deg);
}

.nazzel-ef-knot {
  position: absolute;
  bottom: -6px;
  left: 50%;
  width: calc(var(--ef-w, 64px) * 0.1);
  height: calc(var(--ef-w, 64px) * 0.08);
  transform: translateX(-50%);
  background: color-mix(in srgb, var(--ef-c2) 78%, #2a1a05);
  clip-path: polygon(0 0, 100% 0, 50% 100%);
}

.nazzel-ef-string {
  width: calc(var(--ef-w, 64px) * 0.2);
  height: calc(var(--ef-w, 64px) * 0.48);
  margin-top: 5px;
  opacity: 0.7;
}

.nazzel-ef-string path {
  fill: none;
  stroke: color-mix(in srgb, var(--nazzel-accent) 55%, var(--nazzel-muted));
  stroke-width: 1.4;
  stroke-linecap: round;
}

/* البالونات بتطلع وقت الاحتفال بس، وبعدها بتسيب المكان للشرائط والشارة */
.nazzel-sz[data-phase="done"] .nazzel-ef-balloons {
  opacity: 0;
  transition: opacity 900ms ease;
}

.nazzel-ef-ribbon {
  position: absolute;
  width: clamp(54px, 9vw, 132px);
  color: color-mix(in srgb, var(--nazzel-accent) 62%, transparent);
  animation: efDrift 6.4s ease-in-out infinite alternate;
  animation-delay: var(--ef-rd, 0ms);
}

.nazzel-ef-ribbon svg {
  width: 100%;
  height: auto;
}

@media (max-width: 640px) {
  .nazzel-ef-balloon {
    --ef-w: calc(var(--ef-w-base, 64px) * 0.72);
  }
}

@keyframes efRise {
  0% {
    opacity: 0;
    transform: translateY(0) scale(0.9);
  }
  14% {
    opacity: 1;
  }
  100% {
    opacity: 1;
    transform: translateY(calc(-1 * var(--ef-rise, 62vh))) scale(1);
  }
}

@keyframes efSway {
  from {
    rotate: -4deg;
  }
  to {
    rotate: 4deg;
  }
}

@keyframes efDrift {
  from {
    opacity: 0.3;
    transform: translateY(0) rotate(-7deg);
  }
  to {
    opacity: 0.68;
    transform: translateY(-16px) rotate(7deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .nazzel-ef-balloon {
    animation: none;
    bottom: 26vh;
    opacity: 1;
  }

  .nazzel-ef-bal {
    animation: none;
  }

  .nazzel-ef-ribbon {
    animation: none;
    opacity: 0.5;
  }
}
`;

const EID_FITR_BALLOONS = [
  { left: '7%', w: '54px', dur: '2800ms', delay: '0ms', rise: '30vh', c1: 'var(--nazzel-accent)', c2: 'var(--nazzel-primary)' },
  { left: '21%', w: '40px', dur: '3200ms', delay: '180ms', rise: '24vh', c1: 'var(--nazzel-primary)', c2: 'color-mix(in srgb, var(--nazzel-accent) 70%, var(--nazzel-primary))' },
  { left: '36%', w: '58px', dur: '3000ms', delay: '80ms', rise: '34vh', c1: 'color-mix(in srgb, var(--nazzel-accent) 76%, #ffffff)', c2: 'var(--nazzel-accent)' },
  { left: '58%', w: '44px', dur: '3400ms', delay: '300ms', rise: '26vh', c1: 'var(--nazzel-accent)', c2: 'var(--nazzel-primary)' },
  { left: '74%', w: '56px', dur: '2900ms', delay: '120ms', rise: '32vh', c1: 'var(--nazzel-primary)', c2: 'var(--nazzel-accent)' },
  { left: '89%', w: '40px', dur: '3300ms', delay: '420ms', rise: '22vh', c1: 'color-mix(in srgb, var(--nazzel-accent) 70%, #ffffff)', c2: 'var(--nazzel-primary)' },
];

const EID_FITR_RIBBONS = [
  { left: '6%', top: '22%', rot: '-12deg', delay: '0ms' },
  { left: '80%', top: '16%', rot: '14deg', delay: '900ms' },
  { left: '16%', top: '68%', rot: '8deg', delay: '1600ms' },
  { left: '70%', top: '72%', rot: '-9deg', delay: '2400ms' },
];

function RibbonMark() {
  return (
    <svg viewBox="0 0 140 24" aria-hidden="true" focusable="false">
      <path
        d="M2 18C24 4 44 4 68 12c24 8 44 8 70-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function EidFitrLayer({ phase }: { phase: SimplePhase }) {
  const showGreeting = phase === 'greeting' || phase === 'done';

  return (
    <div className="nazzel-sz nazzel-ef" data-phase={phase}>
      <style>{SHARED_SEASON_STYLES + EID_FITR_STYLES}</style>

      <div className="nazzel-ef-ribbons" aria-hidden="true">
        {EID_FITR_RIBBONS.map((ribbon, index) => (
          <span
            key={index}
            className="nazzel-ef-ribbon"
            style={
              {
                left: ribbon.left,
                top: ribbon.top,
                rotate: ribbon.rot,
                '--ef-rd': ribbon.delay,
              } as CSSProperties
            }
          >
            <RibbonMark />
          </span>
        ))}
      </div>

      <div className="nazzel-ef-balloons" aria-hidden="true">
        {EID_FITR_BALLOONS.map((balloon, index) => (
          <span
            key={index}
            className="nazzel-ef-balloon"
            style={
              {
                '--ef-left': balloon.left,
                '--ef-w': balloon.w,
                '--ef-dur': balloon.dur,
                '--ef-delay': balloon.delay,
                '--ef-rise': balloon.rise,
                '--ef-c1': balloon.c1,
                '--ef-c2': balloon.c2,
              } as CSSProperties
            }
          >
            <span className="nazzel-ef-bal">
              <span className="nazzel-ef-gloss" />
              <span className="nazzel-ef-knot" />
            </span>
            <svg className="nazzel-ef-string" viewBox="0 0 24 62" aria-hidden="true" focusable="false">
              <path d="M12 0 C 6 10, 20 20, 12 31 C 5 41, 18 50, 12 62" />
            </svg>
          </span>
        ))}
      </div>

      <div className="nazzel-sz-stage">
        <div className="nazzel-sz-sky">
          <CrescentMark id="nzCrescentFitr" className="nazzel-sz-crescent" />
          <StarMark className="nazzel-sz-star" delay="0ms" />
          <StarMark className="nazzel-sz-star" delay="600ms" />
          <StarMark className="nazzel-sz-star" delay="1200ms" />
        </div>

        {showGreeting && (
          <div className="nazzel-sz-greeting">
            <p className="nazzel-sz-greet-big">منصة نزّل تهنئكم بعيد الفطر المبارك</p>
            <span className="nazzel-sz-rule" aria-hidden="true" />
            <p className="nazzel-sz-greet-small">كل عام وأنتم بخير</p>
          </div>
        )}
      </div>

      {phase !== 'idle' && (
        <div className="nazzel-sz-badge">
          <CrescentMark id="nzBadgeFitr" />
          <span>عيد الفطر</span>
        </div>
      )}
    </div>
  );
}

const EID_ADHA_STYLES = `
.nazzel-season-decor.nazzel-season-decor--eid_adha {
  opacity: 1;
  z-index: 35;
}

.nazzel-ea-figure {
  position: relative;
  z-index: 3;
  width: clamp(180px, 27vw, 300px);
  animation: eaFloat 6.8s ease-in-out infinite alternate;
}

.nazzel-ea-figure svg {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
  filter: drop-shadow(0 20px 34px color-mix(in srgb, var(--nazzel-primary) 22%, transparent));
}

.nazzel-ea-wl { stop-color: #fffefb; }
.nazzel-ea-wm { stop-color: #fbf4e7; }
.nazzel-ea-wd { stop-color: #e2d4bc; }
.nazzel-ea-fl { stop-color: #f8eddd; }
.nazzel-ea-fm { stop-color: #ecd8c0; }
.nazzel-ea-fd { stop-color: #d2b28f; }
.nazzel-ea-ml { stop-color: #eeddc7; }
.nazzel-ea-md { stop-color: #cfae8b; }
.nazzel-ea-lg1 { stop-color: #d6c3a9; }
.nazzel-ea-lg2 { stop-color: #f7eee0; }
.nazzel-ea-lg3 { stop-color: #c3ae92; }
.nazzel-ea-g1 { stop-color: var(--nazzel-primary); stop-opacity: 0.3; }
.nazzel-ea-g2 { stop-color: var(--nazzel-primary); stop-opacity: 0; }

.nazzel-ea-curl {
  fill: none;
  stroke: #c3b096;
  stroke-width: 1.4;
  stroke-linecap: round;
  opacity: 0.26;
}

.nazzel-ea-lock {
  fill: none;
  stroke: #cbb89c;
  stroke-width: 1.3;
  stroke-linecap: round;
  opacity: 0.32;
}

.nazzel-ea-gloss { fill: url(#nzEaGlossG); }
.nazzel-ea-shade { fill: url(#nzEaShadeG); }
.nazzel-ea-eye { fill: #32271f; }
.nazzel-ea-hoof { fill: #4b3d32; }
.nazzel-ea-hoof-hi { fill: #7d6753; opacity: 0.5; }
.nazzel-ea-ear-inner { fill: #d3ad8e; opacity: 0.8; }
.nazzel-ea-leg-far { opacity: 0.7; }
.nazzel-ea-ground { fill: url(#nzEaGroundG); }
.nazzel-ea-contact { fill: var(--nazzel-primary); opacity: 0.16; }

.nazzel-ea-body {
  transform-box: fill-box;
  transform-origin: 50% 100%;
  animation: eaBreathe 5.8s ease-in-out infinite;
}

.nazzel-ea-head {
  transform-box: fill-box;
  transform-origin: 22% 88%;
  animation: eaHeadBob 5.8s ease-in-out infinite;
}

.nazzel-ea-ear-near {
  transform-box: fill-box;
  transform-origin: 92% 62%;
  animation: eaEarTwitch 7.6s ease-in-out infinite;
}

.nazzel-ea-halo {
  position: absolute;
  left: 50%;
  top: 46%;
  width: 150%;
  aspect-ratio: 1;
  transform: translate(-50%, -50%);
  border-radius: 50%;
  background: radial-gradient(
    circle,
    color-mix(in srgb, var(--nazzel-accent) 22%, transparent) 0%,
    transparent 66%
  );
  animation: eaHalo 5s ease-in-out infinite alternate;
}

@media (max-width: 640px) {
  .nazzel-ea-figure {
    width: clamp(150px, 46vw, 210px);
  }
}

@keyframes eaFloat {
  from {
    transform: translateY(-4px);
  }
  to {
    transform: translateY(5px);
  }
}

@keyframes eaBreathe {
  0%, 100% {
    transform: scaleY(1);
  }
  50% {
    transform: scaleY(1.02);
  }
}

@keyframes eaHeadBob {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(1.8px);
  }
}

@keyframes eaEarTwitch {
  0%, 70%, 100% {
    transform: rotate(0deg);
  }
  76% {
    transform: rotate(-8deg);
  }
  82% {
    transform: rotate(3deg);
  }
  88% {
    transform: rotate(0deg);
  }
}

@keyframes eaHalo {
  from {
    opacity: 0.4;
    transform: translate(-50%, -50%) scale(0.94);
  }
  to {
    opacity: 0.75;
    transform: translate(-50%, -50%) scale(1.06);
  }
}

@media (prefers-reduced-motion: reduce) {
  .nazzel-ea-figure,
  .nazzel-ea-halo,
  .nazzel-ea-body,
  .nazzel-ea-head,
  .nazzel-ea-ear-near {
    animation: none;
  }
}
`;

function SheepMark() {
  const body =
    'M108 60.8A24.2 24.2 0 0 1 135.5 66.6A16.3 16.3 0 0 1 153.8 79.8A16.5 16.5 0 0 1 167.3 95.4A13.9 13.9 0 0 1 159.5 112.5A16.8 16.8 0 0 1 148.4 129.1A20.9 20.9 0 0 1 121.6 135.2A19.5 19.5 0 0 1 93.8 136.6A20 20 0 0 1 71.8 126A18.5 18.5 0 0 1 51.6 113.6A12 12 0 0 1 47 84A16 16 0 0 1 59.3 78.6A19.6 19.6 0 0 1 81 67.2A21.6 21.6 0 0 1 108 60.8Z';

  const puffs: [number, number, number, number, number][] = [
    [78, 76, 24, 19, 0.2],
    [104, 70, 26, 18, 0.18],
    [132, 74, 24, 18, 0.2],
    [152, 92, 20, 17, 0.24],
    [140, 116, 22, 16, 0.26],
    [112, 120, 24, 16, 0.24],
    [86, 118, 22, 15, 0.24],
    [64, 102, 18, 15, 0.2],
    [104, 96, 30, 20, 0.1],
  ];

  const wool: [number, number, number, number][] = [
    [108.3, 69.5, -12, 0.65], [125.4, 72.6, 4, 0.69], [72.9, 81.3, -48, 0.66],
    [82.5, 85.5, -45, 0.81], [99.1, 82, -10, 0.64], [108.5, 80.6, 6, 0.76],
    [124.5, 83.7, 21, 0.72], [142.4, 84.6, 35, 0.81], [73.8, 92.9, -66, 0.87],
    [81.2, 95.9, -83, 0.84], [100.1, 96.6, -33, 0.72], [113.6, 96.8, 38, 0.77],
    [128.7, 99.6, 86, 0.84], [136.5, 97.6, 83, 0.95], [66.2, 108.7, -126, 0.66],
    [80.5, 111.1, -145, 0.7], [97.1, 112, -171, 0.77], [112.4, 112.1, 180, 0.91],
    [124.2, 108.3, 137, 0.91], [143.7, 106.2, 104, 0.7], [151.9, 108.9, 119, 0.71],
    [87.6, 123.5, -160, 0.82], [99.4, 118.4, -158, 0.88], [115, 124.4, 170, 0.75],
    [122.8, 123.1, 153, 0.64], [137.7, 119.3, 143, 0.64],
  ];

  const leg = (x: number) =>
    `M${x - 7} 108C${x - 9.5} 126 ${x - 6.6} 138 ${x - 5.8} 150C${x - 5.2} 160 ${x - 4.8} 168 ${x - 4.2} 176L${x - 3.8} 184L${x + 3.8} 184L${x + 4.2} 176C${x + 4.8} 168 ${x + 5.2} 160 ${x + 5.8} 150C${x + 6.6} 138 ${x + 9.5} 126 ${x + 7} 108Z`;

  const legs: { x: number; far?: boolean }[] = [
    { x: 130, far: true },
    { x: 70, far: true },
    { x: 150 },
    { x: 88 },
  ];

  return (
    <svg viewBox="0 0 288 212" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="nzEaWoolG" gradientUnits="userSpaceOnUse" cx="84" cy="66" r="112">
          <stop offset="0%" className="nazzel-ea-wl" />
          <stop offset="56%" className="nazzel-ea-wm" />
          <stop offset="100%" className="nazzel-ea-wd" />
        </radialGradient>
        <radialGradient id="nzEaFaceG" gradientUnits="userSpaceOnUse" cx="196" cy="70" r="72">
          <stop offset="0%" className="nazzel-ea-fl" />
          <stop offset="66%" className="nazzel-ea-fm" />
          <stop offset="100%" className="nazzel-ea-fd" />
        </radialGradient>
        <radialGradient id="nzEaMuzzleG" cx="34%" cy="24%" r="82%">
          <stop offset="0%" className="nazzel-ea-ml" />
          <stop offset="100%" className="nazzel-ea-md" />
        </radialGradient>
        <linearGradient id="nzEaLegG" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" className="nazzel-ea-lg1" />
          <stop offset="42%" className="nazzel-ea-lg2" />
          <stop offset="100%" className="nazzel-ea-lg3" />
        </linearGradient>
        <linearGradient id="nzEaShadeG" x1="0.12" y1="0" x2="0.5" y2="1">
          <stop offset="34%" stopColor="#cdb99a" stopOpacity="0" />
          <stop offset="100%" stopColor="#a98f6b" stopOpacity="0.62" />
        </linearGradient>
        <linearGradient id="nzEaRimG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="nzEaGlossG" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="nzEaLegShadeG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a98d6c" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#a98d6c" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="nzEaBellyG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="30%" stopColor="#bda887" stopOpacity="0" />
          <stop offset="100%" stopColor="#bda887" stopOpacity="0.42" />
        </linearGradient>
        <radialGradient id="nzEaGroundG" cx="50%" cy="50%" r="50%">
          <stop offset="0%" className="nazzel-ea-g1" />
          <stop offset="100%" className="nazzel-ea-g2" />
        </radialGradient>
        <clipPath id="nzEaBodyClip">
          <path d={body} />
        </clipPath>
        <filter id="nzEaSoft" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <path id="nzEaCurl" d="M0 0C4.6-3.4 10.2-.6 9.4 4.6C8.8 9 3.6 10 1.6 6.2" />
        <path id="nzEaLock" d="M0 0C5.4-3.2 11.6-1.6 12.6 3.4" />
      </defs>

      <ellipse className="nazzel-ea-ground" cx="118" cy="191" rx="90" ry="12" />
      <ellipse className="nazzel-ea-contact" cx="116" cy="188" rx="62" ry="6" />

      {legs.map((l) => (
        <g key={l.x} className={l.far ? 'nazzel-ea-leg-far' : undefined}>
          <path d={leg(l.x)} fill="url(#nzEaLegG)" stroke="#c9b79c" strokeWidth="1" strokeOpacity="0.45" />
          <rect x={l.x - 7} y={126} width={14} height={22} fill="url(#nzEaLegShadeG)" />
          <rect className="nazzel-ea-hoof" x={l.x - 5.2} y={180} width={10.4} height={8.2} rx={2.8} />
          <rect className="nazzel-ea-hoof-hi" x={l.x - 3.6} y={181.4} width={3.2} height={2.1} rx={1} />
        </g>
      ))}

      <g className="nazzel-ea-body">
        <path d={body} fill="url(#nzEaWoolG)" stroke="#dbcbb0" strokeWidth="1.3" strokeOpacity="0.5" />
        <g clipPath="url(#nzEaBodyClip)">
          <ellipse cx="108" cy="128" rx="86" ry="34" fill="url(#nzEaBellyG)" />
          <path
            d="M56 74C70 62 92 55 116 55C138 55 156 62 166 74"
            fill="none"
            stroke="url(#nzEaRimG)"
            strokeWidth="4.5"
            strokeLinecap="round"
            opacity="0.34"
          />
          <g filter="url(#nzEaSoft)" opacity="0.5">
            <ellipse cx="74" cy="128" rx="14" ry="6" fill="#b09572" />
            <ellipse cx="100" cy="134" rx="16" ry="6" fill="#b09572" />
            <ellipse cx="128" cy="131" rx="14" ry="6" fill="#b09572" />
            <ellipse cx="152" cy="120" rx="12" ry="6" fill="#b09572" />
            <ellipse cx="58" cy="112" rx="10" ry="5" fill="#b09572" />
          </g>
          <g filter="url(#nzEaSoft)">
            {puffs.map(([cx, cy, rx, ry, o], i) => (
              <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} fill="#c9b596" opacity={o} />
            ))}
          </g>
          <rect x="40" y="56" width="142" height="88" className="nazzel-ea-shade" />
          <ellipse className="nazzel-ea-gloss" cx="84" cy="78" rx="38" ry="22" />
          {wool.map(([x, y, r, sc], i) => (
            <use
              key={i}
              href="#nzEaLock"
              className="nazzel-ea-lock"
              transform={`translate(${x} ${y}) rotate(${r}) scale(${sc})`}
            />
          ))}

        </g>
      </g>


      <g className="nazzel-ea-head">
        <g transform="translate(210 66) rotate(-34)" opacity="0.8">
          <ellipse rx="13" ry="5.8" fill="url(#nzEaFaceG)" />
          <ellipse rx="8.6" ry="3" className="nazzel-ea-ear-inner" />
        </g>

        <path
          d="M150 74C164 60 182 58 194 68C200 74 199 88 190 98C179 110 160 110 148 98Z"
          fill="url(#nzEaWoolG)"
          stroke="#dbcbb0"
          strokeWidth="1.2"
          strokeOpacity="0.45"
        />

        <path
          d="M198 64C209 62 220 68 226 79C231 87 234 94 231 100C228 107 219 111 210 109C199 107 190 101 187 92C183 82 188 68 198 64Z"
          fill="url(#nzEaFaceG)"
          stroke="#c8ab8d"
          strokeWidth="1.1"
          strokeOpacity="0.45"
        />

        <ellipse cx="207" cy="107" rx="19" ry="7" fill="#c19d78" opacity="0.4" filter="url(#nzEaSoft)" />

        <ellipse
          cx="224"
          cy="99"
          rx="12"
          ry="9.2"
          transform="rotate(18 224 99)"
          fill="url(#nzEaMuzzleG)"
          stroke="#c8ab8d"
          strokeWidth="1"
          strokeOpacity="0.35"
        />

        <ellipse cx="211" cy="97" rx="14" ry="9.5" fill="#c8a37f" opacity="0.2" />
        <ellipse cx="202" cy="77" rx="11" ry="6.5" fill="#ffffff" opacity="0.22" />

        <ellipse className="nazzel-ea-eye" cx="205" cy="83" rx="4.4" ry="3.6" transform="rotate(-8 205 83)" />
        <circle cx="203.6" cy="81.8" r="1.4" fill="#ffffff" opacity="0.9" />
        <path
          d="M199.8 78.4C202.6 76.2 207.6 76.2 210.4 78.4"
          fill="none"
          stroke="#a98b6c"
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity="0.5"
        />

        <ellipse cx="230" cy="96" rx="2.2" ry="3.2" transform="rotate(22 230 96)" fill="#8a6a4f" opacity="0.75" />
        <path
          d="M225 105C229 107 233.5 106 235.5 103"
          fill="none"
          stroke="#8a6a4f"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.55"
        />

        <g>
          <ellipse cx="199" cy="74" rx="18" ry="6" fill="#c6a683" opacity="0.3" filter="url(#nzEaSoft)" />
          <circle cx="195" cy="66" r="10.5" fill="url(#nzEaWoolG)" />
          <circle cx="205" cy="61" r="9.5" fill="url(#nzEaWoolG)" />
          <circle cx="214" cy="65" r="8" fill="url(#nzEaWoolG)" />
          <circle cx="187" cy="73" r="9" fill="url(#nzEaWoolG)" />
          <use href="#nzEaCurl" className="nazzel-ea-curl" transform="translate(197 63) rotate(-10) scale(0.85)" />
          <use href="#nzEaCurl" className="nazzel-ea-curl" transform="translate(210 63) rotate(16) scale(0.8)" />
        </g>

        <g className="nazzel-ea-ear-near">
          <g transform="translate(190 74) rotate(-16)">
            <ellipse
              rx="14.5"
              ry="6.4"
              fill="url(#nzEaFaceG)"
              stroke="#c8ab8d"
              strokeWidth="1"
              strokeOpacity="0.4"
            />
            <ellipse rx="10.5" ry="3.6" className="nazzel-ea-ear-inner" />
            <path
              d="M-11 0C-6-3 3-3.4 10-1"
              fill="none"
              stroke="#b08d6c"
              strokeWidth="1"
              strokeLinecap="round"
              opacity="0.35"
            />
          </g>
        </g>
      </g>
    </svg>
  );
}

function EidAdhaLayer({ phase }: { phase: SimplePhase }) {
  const showGreeting = phase === 'greeting' || phase === 'done';

  return (
    <div className="nazzel-sz nazzel-ea" data-phase={phase}>
      <style>{SHARED_SEASON_STYLES + EID_ADHA_STYLES}</style>

      <div className="nazzel-sz-stage">
        <div className="nazzel-sz-sky">
          <CrescentMark id="nzCrescentAdha" className="nazzel-sz-crescent" />
          <StarMark className="nazzel-sz-star" delay="0ms" />
          <StarMark className="nazzel-sz-star" delay="650ms" />
          <StarMark className="nazzel-sz-star" delay="1300ms" />
        </div>

        <div className="nazzel-ea-figure">
          <span className="nazzel-ea-halo" aria-hidden="true" />
          <SheepMark />
        </div>

        {showGreeting && (
          <div className="nazzel-sz-greeting">
            <p className="nazzel-sz-greet-big">منصة نزّل تهنئكم بعيد الأضحى المبارك</p>
            <span className="nazzel-sz-rule" aria-hidden="true" />
            <p className="nazzel-sz-greet-small">كل عام وأنتم بخير</p>
          </div>
        )}
      </div>

      {phase !== 'idle' && (
        <div className="nazzel-sz-badge">
          <CrescentMark id="nzBadgeAdha" />
          <span>عيد الأضحى</span>
        </div>
      )}
    </div>
  );
}

function hasSeenIntro(): boolean {
  if (typeof window === 'undefined') {
    return true;
  }
  try {
    return window.sessionStorage.getItem(INTRO_SESSION_KEY) === '1';
  } catch {
    return true;
  }
}

function markIntroSeen(): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.sessionStorage.setItem(INTRO_SESSION_KEY, '1');
  } catch {
    // التخزين مقفول — بنكمّل عادي، أسوأ حاجة إن الاحتفال يتكرر
  }
}

function hasSeenKey(key: string): boolean {
  if (typeof window === 'undefined') {
    return true;
  }
  try {
    return window.sessionStorage.getItem(key) === '1';
  } catch {
    return true;
  }
}

function markSeenKey(key: string): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.sessionStorage.setItem(key, '1');
  } catch {
    // التخزين مقفول — بنكمّل عادي، أسوأ حاجة إن الزينة تتكرر
  }
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

/**
 * طبقة زينة الموسم.
 *
 * رأس السنة (newyear): أرقام السنة مرسومة كبالونات حقيقية (جسم بيضاوي بلمعة وعقدة
 * وخيط متعرّج)، وبتتنفخ من صغيرة لحجمها الكامل مع اهتزاز مطاطي، وبعدها بتفرقع
 * مرة واحدة بوميض صغير وشرايط زينة بتتطاير
 * وتنزل، وتظهر رسالة التهنئة. الشارة الصغيرة بالسنة بتفضل في الركن.
 *
 * الاحتفال بيظهر مرة واحدة في كل جلسة (sessionStorage). لو المستخدم مفعّل
 * «تقليل الحركة» مفيش نفخ ولا فرقعة: الأرقام والتهنئة بيظهروا ثابتين وخلاص.
 *
 * رمضان: فوانيس معلقة من فوق بتنور واحدة ورا التانية، هلال ونجوم، وبعدها التهنئة.
 * عيد الفطر: هلال ونجوم وبالونات بتطلع وشرايط زينة خفيفة، وبعدها التهنئة.
 * عيد الأضحى: خروف بأسلوب رسم بسيط مع هلال ونجوم، وبعدها التهنئة.
 *
 * الموسم الافتراضي (default) لسه زي ما هو: إطار فاضي من غير أي رسم.
 *
 * كل الألوان من متغيرات الثيم، والطبقة كلها pointer-events: none و aria-hidden.
 */
export function SeasonDecor({ season, seasonYear }: SeasonDecorProps) {
  const isNewYear = season === 'newyear';
  const activeYear = isNewYear ? seasonYear : null;
  const year = activeYear ?? new Date().getFullYear();

  const [introSeen, setIntroSeen] = useState(hasSeenIntro);
  const [phase, setPhase] = useState<NewYearPhase>('idle');

  const isSimpleSeason = season === 'ramadan' || season === 'eid_fitr' || season === 'eid_adha';
  const [simplePhase, setSimplePhase] = useState<SimplePhase>(() =>
    hasSeenKey(simpleIntroKey(season)) ? 'done' : 'idle',
  );

  useEffect(() => {
    if (!isNewYear || introSeen) {
      return;
    }
    markIntroSeen();

    if (prefersReducedMotion()) {
      setPhase('calm');
      const calmTimer = window.setTimeout(() => {
        setPhase('done');
        setIntroSeen(true);
      }, CALM_DONE_MS);
      return () => {
        window.clearTimeout(calmTimer);
      };
    }

    setPhase('inflate');
    const popTimer = window.setTimeout(() => setPhase('pop'), POP_MS);
    const greetTimer = window.setTimeout(() => setPhase('greeting'), GREETING_MS);
    const doneTimer = window.setTimeout(() => {
      setPhase('done');
      setIntroSeen(true);
    }, DONE_MS);

    return () => {
      window.clearTimeout(popTimer);
      window.clearTimeout(greetTimer);
      window.clearTimeout(doneTimer);
    };
  }, [isNewYear, introSeen]);

  useEffect(() => {
    if (!isSimpleSeason) {
      return;
    }

    const key = simpleIntroKey(season);
    if (hasSeenKey(key)) {
      setSimplePhase('done');
      return;
    }

    setSimplePhase('idle');
    markSeenKey(key);

    if (prefersReducedMotion()) {
      setSimplePhase('greeting');
      const calmTimer = window.setTimeout(() => setSimplePhase('done'), SIMPLE_CALM_DONE_MS);
      return () => {
        window.clearTimeout(calmTimer);
      };
    }

    setSimplePhase('intro');
    const greetTimer = window.setTimeout(() => setSimplePhase('greeting'), SIMPLE_GREETING_MS);
    const doneTimer = window.setTimeout(() => setSimplePhase('done'), SIMPLE_DONE_MS);

    return () => {
      window.clearTimeout(greetTimer);
      window.clearTimeout(doneTimer);
    };
  }, [isSimpleSeason, season]);

  const showStage = isNewYear && phase !== 'idle';
  const showGreeting = phase === 'greeting' || phase === 'calm' || phase === 'done';
  const showDigits = phase === 'inflate' || phase === 'pop' || phase === 'calm';
  const showBurst = phase === 'pop' || phase === 'greeting';

  return (
    <div
      aria-hidden="true"
      data-season={season}
      data-season-year={activeYear === null ? undefined : String(activeYear)}
      className={`nazzel-season-decor${
        isNewYear
          ? ` nazzel-season-decor--newyear${showStage && phase !== 'done' ? ' nazzel-season-decor--newyear-intro' : ''}`
          : ''
      }${
        isSimpleSeason ? ` nazzel-season-decor--${season}` : ''
      }`}
    >
      {isNewYear && (
        <>
          <style>{NEW_YEAR_STYLES}</style>
          <style>{WINTER_STYLES}</style>
          <SnowLayer dim={phase !== 'idle' && phase !== 'done'} />
          <div className="nazzel-ny" data-phase={phase}>
            <div className="nazzel-ny-aura" />

            {showStage && (
              <div className="nazzel-ny-stage">
                {showDigits && (
                  <div className="nazzel-ny-digits">
                    {String(year)
                      .split('')
                      .map((digit, index) => (
                        <span
                          key={`${digit}-${index}`}
                          className="nazzel-ny-digit"
                          style={
                            {
                              '--ny-index': index,
                              '--ny-tilt': `${index % 2 === 0 ? -2.6 : 2.2}deg`,
                            } as CSSProperties
                          }
                        >
                          <span className="nazzel-ny-balloon">
                            <span className="nazzel-ny-gloss" />
                            <span className="nazzel-ny-num">{digit}</span>
                            <span className="nazzel-ny-knot" />
                          </span>
                          <svg
                            className="nazzel-ny-string"
                            viewBox="0 0 24 62"
                            preserveAspectRatio="xMidYMid meet"
                            focusable="false"
                          >
                            <path d="M12 0 C 6 10, 20 20, 12 31 C 5 41, 18 50, 12 62" />
                          </svg>
                        </span>
                      ))}
                  </div>
                )}

                {showGreeting && (
                  <div className="nazzel-ny-greeting">
                    <p className="nazzel-ny-greet-big">منصة نزّل تهنئكم بعام ميلادي سعيد</p>
                    <span className="nazzel-ny-rule" aria-hidden="true" />
                    <p className="nazzel-ny-greet-small">كل عام وأنت بخير</p>
                  </div>
                )}
              </div>
            )}

            {showBurst && (
              <>
                <span className="nazzel-ny-flash" aria-hidden="true" />
                <span className="nazzel-ny-burst" aria-hidden="true">
                  {CONFETTI.map((piece, index) => (
                    <span
                      key={index}
                      className="nazzel-ny-piece"
                      style={
                        {
                          width: `${piece.width}px`,
                          height: `${piece.height}px`,
                          background: CONFETTI_COLORS[piece.color],
                          animationDelay: `${piece.delay}ms`,
                          animationDuration: `${piece.duration}ms`,
                          '--ny-dx': piece.dx,
                          '--ny-dy': piece.dy,
                          '--ny-rot': piece.rot,
                        } as CSSProperties
                      }
                    />
                  ))}
                </span>
              </>
            )}

            {phase !== 'idle' && (
              <div className="nazzel-ny-badge" dir="rtl">
                <span className="nazzel-ny-badge-dot" />
                <span>{toArabicDigits(year)}</span>
              </div>
            )}
          </div>
        </>
      )}

      {season === 'ramadan' && <RamadanLayer phase={simplePhase} />}
      {season === 'eid_fitr' && <EidFitrLayer phase={simplePhase} />}
      {season === 'eid_adha' && <EidAdhaLayer phase={simplePhase} />}
    </div>
  );
}
