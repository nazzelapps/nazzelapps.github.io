export interface InstallStep {
  id: 'download' | 'install' | 'open';
  num: string;
  title: string;
  description: string;
  previewLabel: string;
  pointerCaption: string;
}

export const INSTALL_STEPS: readonly InstallStep[] = [
  {
    id: 'download',
    num: '01',
    title: 'نزّل التطبيق',
    description: 'اختر التطبيق المناسب لجهازك من الدليل واحصل على ملف التحميل المباشر.',
    previewLabel: 'ملف التطبيق جاهز',
    pointerCaption: 'اختار النسخة وحمّلها',
  },
  {
    id: 'install',
    num: '02',
    title: 'ثبّته',
    description: 'افتح ملف التثبيت واتبع الخطوات البسيطة خلال لحظات بدون إعدادات معقدة.',
    previewLabel: 'تثبيت سريع وواضح',
    pointerCaption: 'شغّل ملف التثبيت',
  },
  {
    id: 'open',
    num: '03',
    title: 'افتحه',
    description: 'ابدأ استخدام تطبيقك العربي مباشرةً على ويندوز أو أندرويد، وقريباً للآيفون.',
    previewLabel: 'جاهز للعمل الآن',
    pointerCaption: 'التطبيق جاهز للعمل',
  },
];

export interface RectLike {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface PointerPosition {
  x: number;
  y: number;
  alignCaption: 'left' | 'right' | 'center';
}

export function computePointerPosition(
  containerRect: RectLike,
  targetRect: RectLike,
  anchorXRatio = 0.5,
  anchorYRatio = 0.58,
): PointerPosition {
  const rawX = targetRect.left - containerRect.left + targetRect.width * anchorXRatio;
  const rawY = targetRect.top - containerRect.top + targetRect.height * anchorYRatio;

  const clampedX = Math.max(16, Math.min(Math.max(16, containerRect.width - 16), rawX));
  const clampedY = Math.max(12, Math.min(Math.max(12, containerRect.height - 12), rawY));

  let alignCaption: 'left' | 'right' | 'center' = 'center';
  if (containerRect.width > 520) {
    if (clampedX < 130) {
      alignCaption = 'right';
    } else if (containerRect.width - clampedX < 130) {
      alignCaption = 'left';
    }
  }

  return {
    x: Math.round(clampedX),
    y: Math.round(clampedY),
    alignCaption,
  };
}

export function computeStepProgressPercent(
  revealedCount: number,
  totalSteps: number,
): number {
  if (totalSteps <= 1) {
    return revealedCount >= 1 ? 100 : 0;
  }
  const clamped = Math.max(0, Math.min(totalSteps, revealedCount));
  if (clamped <= 1) {
    return 0;
  }
  return Math.round(((clamped - 1) / (totalSteps - 1)) * 100);
}

export type InitialRevealMode = 'immediate' | 'animate' | 'already-passed';

export function resolveInitialRevealMode(params: {
  hasIntersectionObserver: boolean;
  prefersReducedMotion: boolean;
  rectTop: number;
  rectBottom: number;
  viewportHeight: number;
}): InitialRevealMode {
  if (!params.hasIntersectionObserver || params.prefersReducedMotion) {
    return 'immediate';
  }
  if (params.rectBottom <= 0) {
    return 'already-passed';
  }
  if (params.rectTop < params.viewportHeight * 0.92) {
    return 'animate';
  }
  return 'animate';
}

export function shouldArmBeforeScroll(params: {
  hasIntersectionObserver: boolean;
  prefersReducedMotion: boolean;
  rectTop: number;
  viewportHeight: number;
}): boolean {
  if (!params.hasIntersectionObserver || params.prefersReducedMotion) {
    return false;
  }
  return params.rectTop >= params.viewportHeight * 0.9;
}
