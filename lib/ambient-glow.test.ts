import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RESTING_GLOW_STATE,
  computeAmbientGlowTargets,
  normalizePointer,
  shouldEnablePointerGlow,
  stepAmbientGlowState,
} from './ambient-glow';

test('normalizePointer clamps cursor coordinates safely into [-1, 1]', () => {
  const center = normalizePointer(720, 450, 1440, 900);
  assert.equal(center.nx, 0);
  assert.equal(center.ny, 0);
  assert.equal(center.active, true);

  const outOfBounds = normalizePointer(5000, -100, 1440, 900);
  assert.equal(outOfBounds.nx, 1);
  assert.equal(outOfBounds.ny, -1);
});

test('computeAmbientGlowTargets keeps upper-left and lower-right responses bounded and subtle', () => {
  const upperLeft = computeAmbientGlowTargets(
    normalizePointer(100, 80, 1440, 900)
  );
  assert.ok(upperLeft.top.x < 0 && upperLeft.top.y < 0);
  assert.ok(upperLeft.top.opacity >= 0.34 && upperLeft.top.opacity <= 0.48);
  assert.ok(upperLeft.bottom.opacity >= 0.3 && upperLeft.bottom.opacity <= 0.46);

  const resting = computeAmbientGlowTargets({
    nx: 0,
    ny: 0,
    px: 0,
    py: 0,
    active: false,
  });
  assert.equal(resting.top.x, RESTING_GLOW_STATE.top.x);
  assert.equal(resting.bottom.y, RESTING_GLOW_STATE.bottom.y);
  assert.equal(resting.cursorOpacity, 0);
});

test('stepAmbientGlowState smoothly interpolates and settles so rAF loop stops at rest', () => {
  const goal = computeAmbientGlowTargets(normalizePointer(1200, 700, 1440, 900));
  let state = RESTING_GLOW_STATE;
  let settled = false;

  for (let i = 0; i < 180; i += 1) {
    const res = stepAmbientGlowState(state, goal, 0.08, 0.2);
    state = res.next;
    settled = res.settled;
    if (settled) break;
  }

  assert.equal(settled, true);
  assert.equal(state.top.x, goal.top.x);
  assert.equal(state.bottom.y, goal.bottom.y);
});

test('shouldEnablePointerGlow disables interaction on touch devices, small screens, and reduced motion', () => {
  assert.equal(
    shouldEnablePointerGlow({
      hasFinePointer: true,
      canHover: true,
      prefersReducedMotion: false,
      viewportWidth: 1440,
    }),
    true
  );

  assert.equal(
    shouldEnablePointerGlow({
      hasFinePointer: false,
      canHover: false,
      prefersReducedMotion: false,
      viewportWidth: 1024,
    }),
    false
  );

  assert.equal(
    shouldEnablePointerGlow({
      hasFinePointer: true,
      canHover: true,
      prefersReducedMotion: true,
      viewportWidth: 1440,
    }),
    false
  );

  assert.equal(
    shouldEnablePointerGlow({
      hasFinePointer: true,
      canHover: true,
      prefersReducedMotion: false,
      viewportWidth: 390,
    }),
    false
  );
});
