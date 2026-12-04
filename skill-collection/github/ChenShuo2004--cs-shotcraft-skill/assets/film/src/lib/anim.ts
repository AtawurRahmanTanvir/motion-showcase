import { Easing, interpolate, spring } from 'remotion';

/** The app's own `--ease` — every deceleration in the film uses it. */
export const EASE = Easing.bezier(0.22, 1, 0.36, 1);
/** A camera move: leaves reluctantly, arrives gently. Slower out than in, so a
 *  push feels like weight being moved rather than a value being tweened. */
export const EASE_CAM = Easing.bezier(0.5, 0, 0.16, 1);

type Range = [number, number];

/** Eased 0→1 across a frame range, clamped at both ends. */
export const t = (frame: number, [a, b]: Range, easing = EASE) =>
  interpolate(frame, [a, b], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing,
  });

/** Non-overshooting spring: the default curve for anything appearing. */
export const enter = (frame: number, fps: number, delay = 0, damping = 200) =>
  spring({ frame, fps, delay, config: { damping, mass: 0.9, stiffness: 110 } });

/** A touch of overshoot — reserved for emphasis (a press, a stamp landing). */
export const pop = (frame: number, fps: number, delay = 0) =>
  spring({ frame, fps, delay, config: { damping: 13, mass: 0.6, stiffness: 170 } });

/** Staggered delay table. */
export const stagger = (i: number, step = 4, base = 0) => base + i * step;

/** Typewriter: how many characters should be visible by now. */
export const typed = (frame: number, start: number, cps: number, total: number, fps = 60) =>
  Math.max(0, Math.min(total, Math.floor(((frame - start) / fps) * cps)));

/** Linear interpolation between two numbers. */
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

export type Key<T> = { at: number; v: T };

/**
 * Keyframe track for a number: `track(f, [{at: 0, v: 1}, {at: 90, v: 0.6}])`.
 *
 * Every segment is eased individually with `EASE_CAM`, so a value that holds,
 * moves, holds again never shows a corner where the move begins or ends.
 */
export const track = (frame: number, keys: Key<number>[], easing = EASE_CAM) => {
  if (frame <= keys[0].at) return keys[0].v;
  for (let i = 1; i < keys.length; i++) {
    if (frame <= keys[i].at) {
      const p = t(frame, [keys[i - 1].at, keys[i].at], easing);
      return lerp(keys[i - 1].v, keys[i].v, p);
    }
  }
  return keys[keys.length - 1].v;
};
