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

const NEW_YEAR_STYLES = `
.nazzel-season-decor.nazzel-season-decor--newyear {
  opacity: 1;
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
  padding: 0 6vw;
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
  direction: ltr;
  font-weight: 800;
  font-size: clamp(4rem, 16vw, 10.5rem);
  line-height: 0.92;
  letter-spacing: -0.05em;
  filter: drop-shadow(
    0 12px 38px color-mix(in srgb, var(--nazzel-accent) 30%, transparent)
  );
}

.nazzel-ny[data-phase="greeting"] .nazzel-ny-digits,
.nazzel-ny[data-phase="done"] .nazzel-ny-digits {
  display: none;
}

.nazzel-ny-digit {
  display: inline-block;
  transform-origin: 50% 82%;
  background-image:
    radial-gradient(
      120% 86% at 30% 18%,
      rgba(255, 255, 255, 0.98) 0%,
      rgba(255, 255, 255, 0.3) 24%,
      transparent 44%
    ),
    radial-gradient(
      86% 58% at 72% 88%,
      color-mix(in srgb, var(--nazzel-accent) 58%, #ffffff) 0%,
      transparent 52%
    ),
    linear-gradient(
      180deg,
      #ffffff 0%,
      var(--nazzel-accent) 46%,
      var(--nazzel-primary) 100%
    );
  background-size: 210% 210%, 100% 100%, 100% 100%;
  background-position: 26% 16%, 0 0, 0 0;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  will-change: transform, background-position;
}

.nazzel-ny[data-phase="inflate"] .nazzel-ny-digit {
  animation: nyBalloon ${INFLATE_MS}ms cubic-bezier(0.24, 1.02, 0.32, 1) both;
  animation-delay: calc(var(--ny-index, 0) * 85ms);
}

.nazzel-ny[data-phase="pop"] .nazzel-ny-digit {
  animation: nyBurst 200ms cubic-bezier(0.3, 0, 0.8, 0.4) forwards;
}

.nazzel-ny[data-phase="calm"] .nazzel-ny-digit {
  animation: none;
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
    transform: scale(0.16, 0.1) rotate(var(--ny-tilt, 0deg));
    filter: blur(7px);
    background-position: 26% 16%, 0 0, 0 0;
  }
  30% {
    opacity: 1;
    transform: scale(0.58, 0.46) rotate(calc(var(--ny-tilt, 0deg) * 0.7));
    filter: blur(0);
  }
  52% {
    transform: scale(0.86, 0.78) rotate(calc(var(--ny-tilt, 0deg) * 1.2));
  }
  68% {
    transform: scale(1.03, 0.94) rotate(calc(var(--ny-tilt, 0deg) * 0.4));
  }
  80% {
    transform: scale(0.96, 1.04) rotate(calc(var(--ny-tilt, 0deg) * 1.1));
  }
  90% {
    transform: scale(1.05, 0.99) rotate(calc(var(--ny-tilt, 0deg) * 0.7));
  }
  100% {
    opacity: 1;
    transform: scale(1.1, 1.08) rotate(var(--ny-tilt, 0deg));
    filter: blur(0);
    background-position: 78% 64%, 0 0, 0 0;
  }
}

@keyframes nyBurst {
  0% {
    opacity: 1;
    transform: scale(1.1, 1.08);
    filter: blur(0);
  }
  55% {
    opacity: 0.85;
    transform: scale(1.28, 1.26);
    filter: blur(1px);
  }
  100% {
    opacity: 0;
    transform: scale(1.5, 1.48);
    filter: blur(14px);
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
 * رأس السنة (newyear): أرقام السنة بتتنفخ زي البالون (كبر تدريجي + تمدد غير متساوي
 * ولمعة بتلف على السطح)، وبعدها بتفرقع مرة واحدة بوميض صغير وشرايط زينة بتتطاير
 * وتنزل، وتظهر رسالة التهنئة. الشارة الصغيرة بالسنة بتفضل في الركن.
 *
 * الاحتفال بيظهر مرة واحدة في كل جلسة (sessionStorage). لو المستخدم مفعّل
 * «تقليل الحركة» مفيش نفخ ولا فرقعة: الأرقام والتهنئة بيظهروا ثابتين وخلاص.
 *
 * باقي المواسم (default / ramadan / eid_fitr / eid_adha) لسه زي ما هي: إطار فاضي،
 * من غير أي رسم، لحد ما زينتها تتبني.
 *
 * كل الألوان من متغيرات الثيم، والطبقة كلها pointer-events: none و aria-hidden.
 */
export function SeasonDecor({ season, seasonYear }: SeasonDecorProps) {
  const isNewYear = season === 'newyear';
  const activeYear = isNewYear ? seasonYear : null;
  const year = activeYear ?? new Date().getFullYear();

  const [introSeen, setIntroSeen] = useState(hasSeenIntro);
  const [phase, setPhase] = useState<NewYearPhase>('idle');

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

  const showStage = isNewYear && phase !== 'idle';
  const showGreeting = phase === 'greeting' || phase === 'calm' || phase === 'done';
  const showDigits = phase === 'inflate' || phase === 'pop' || phase === 'calm';
  const showBurst = phase === 'pop' || phase === 'greeting';

  return (
    <div
      aria-hidden="true"
      data-season={season}
      data-season-year={activeYear === null ? undefined : String(activeYear)}
      className={`nazzel-season-decor${isNewYear ? ' nazzel-season-decor--newyear' : ''}`}
    >
      {isNewYear && (
        <>
          <style>{NEW_YEAR_STYLES}</style>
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
                          {digit}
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
              <div className="nazzel-ny-badge" dir="ltr">
                <span className="nazzel-ny-badge-dot" />
                <span>{year}</span>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
