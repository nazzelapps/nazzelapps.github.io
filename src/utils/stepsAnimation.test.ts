import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INSTALL_STEPS,
  computePointerPosition,
  computeStepProgressPercent,
  resolveInitialRevealMode,
  shouldArmBeforeScroll,
} from './stepsAnimation';

test('INSTALL_STEPS has the three required Arabic steps in order', () => {
  assert.equal(INSTALL_STEPS.length, 3);
  assert.deepEqual(
    INSTALL_STEPS.map((step) => step.title),
    ['نزّل التطبيق', 'ثبّته', 'افتحه'],
  );
  for (const step of INSTALL_STEPS) {
    assert.ok(step.pointerCaption.length > 0);
    assert.ok(!/وكيل|وكلاء|ذكاء اصطناعي|AI/i.test(`${step.title} ${step.description} ${step.pointerCaption}`));
  }
});

test('computePointerPosition calculates relative coordinates and clamps safely', () => {
  const container = { left: 100, top: 200, width: 900, height: 320 };
  const target = { left: 700, top: 360, width: 200, height: 60 };
  const pos = computePointerPosition(container, target);
  assert.equal(pos.x, 700);
  assert.equal(pos.y, 195);
  assert.equal(pos.alignCaption, 'center');

  const farLeft = computePointerPosition(container, { left: 80, top: 200, width: 40, height: 20 });
  assert.equal(farLeft.x, 16);
  assert.equal(farLeft.alignCaption, 'right');

  const farRight = computePointerPosition(container, { left: 990, top: 200, width: 60, height: 20 });
  assert.equal(farRight.x, 884);
  assert.equal(farRight.alignCaption, 'left');
});

test('computeStepProgressPercent maps revealed steps to RTL line fill percentage', () => {
  assert.equal(computeStepProgressPercent(0, 3), 0);
  assert.equal(computeStepProgressPercent(1, 3), 0);
  assert.equal(computeStepProgressPercent(2, 3), 50);
  assert.equal(computeStepProgressPercent(3, 3), 100);
  assert.equal(computeStepProgressPercent(5, 3), 100);
});

test('fallback rules show content immediately when reduced motion or IntersectionObserver is unavailable', () => {
  assert.equal(
    resolveInitialRevealMode({
      hasIntersectionObserver: false,
      prefersReducedMotion: false,
      rectTop: 1200,
      rectBottom: 1500,
      viewportHeight: 900,
    }),
    'immediate',
  );
  assert.equal(
    resolveInitialRevealMode({
      hasIntersectionObserver: true,
      prefersReducedMotion: true,
      rectTop: 1200,
      rectBottom: 1500,
      viewportHeight: 900,
    }),
    'immediate',
  );
  assert.equal(
    resolveInitialRevealMode({
      hasIntersectionObserver: true,
      prefersReducedMotion: false,
      rectTop: -400,
      rectBottom: -10,
      viewportHeight: 900,
    }),
    'already-passed',
  );
  assert.equal(
    shouldArmBeforeScroll({
      hasIntersectionObserver: true,
      prefersReducedMotion: false,
      rectTop: 1050,
      viewportHeight: 900,
    }),
    true,
  );
  assert.equal(
    shouldArmBeforeScroll({
      hasIntersectionObserver: true,
      prefersReducedMotion: true,
      rectTop: 1050,
      viewportHeight: 900,
    }),
    false,
  );
});
