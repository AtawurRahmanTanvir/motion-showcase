/**
 * One camera over one window, written as a shot list.
 *
 * `at` is the frame a shot is *reached*; `move` is how long the travel into it
 * takes, so the move runs from `at - move` to `at`, and everything between one
 * shot's `at` and the next shot's `at - move` is a hold.
 *
 * It is written this way because the obvious alternative — one keyframe list
 * per channel — has a failure mode that is very hard to see and very easy to
 * ship: forget a hold keyframe on *one* channel and that channel keeps
 * interpolating straight through the shot, drifting the window by a few
 * hundredths of a pixel per frame. Too slow to read as movement, and more than
 * enough to re-antialias every glyph in the UI on every frame. The text
 * shimmers and nothing in the timeline looks wrong.
 *
 * Holds are generated from the table here, so they cannot be forgotten.
 */

import { EASE, track, type Key } from './anim';

export interface Shot {
  /** Frame at which the camera has arrived at this framing. */
  at: number;
  /** Length of the travel into it, in frames. 0 = the opening framing. */
  move: number;
  /** Where the camera is looking, in window ("shell") pixels. */
  px: number;
  py: number;
  /** How close. 1 = the window is drawn at its natural size. */
  k: number;
  /** Where that point lands on screen, in composition pixels. Keeping the
   *  landing point in the table is what leaves room for the caption: the
   *  framed column gets pushed to whichever side the caption is not on. */
  cx: number;
  cy: number;
}

type Chan = 'px' | 'py' | 'k' | 'cx' | 'cy';

export interface Camera {
  px: number;
  py: number;
  k: number;
  cx: number;
  cy: number;
  /** 0→1 through whichever move is currently under way — drives motion blur. */
  moving: number;
  /** 0→1, from the optional opacity track. */
  opacity: number;
}

/** Expand the shot list into one keyframe track per channel, holds included. */
const channel = (shots: Shot[], key: Chan): Key<number>[] => {
  const keys: Key<number>[] = [];
  shots.forEach((shot, i) => {
    if (i > 0 && shot.move > 0) {
      // Hold the previous shot's value right up to the start of this move
      keys.push({ at: shot.at - shot.move, v: shots[i - 1][key] });
    }
    keys.push({ at: shot.at, v: shot[key] });
  });
  return keys;
};

/**
 * Build the camera function.
 *
 * `opacity` is an optional keyframe track for the window arriving and leaving;
 * omit it and the window is present for the whole film.
 *
 * `speedScale` normalises the motion-blur ramp; 55 suits 1920×1080 at 60fps.
 * At 30fps (this skill's default for shot-card films) pass ~28.
 */
export const makeCamera = (
  shots: Shot[],
  opacity?: Key<number>[],
  speedScale = 55,
) => {
  const tracks = {
    px: channel(shots, 'px'),
    py: channel(shots, 'py'),
    k: channel(shots, 'k'),
    cx: channel(shots, 'cx'),
    cy: channel(shots, 'cy'),
  };

  const frame = (f: number) => ({
    px: track(f, tracks.px),
    py: track(f, tracks.py),
    k: track(f, tracks.k),
    cx: track(f, tracks.cx),
    cy: track(f, tracks.cy),
  });

  /**
   * How fast the framing is changing right now, normalised to roughly 0→1.
   *
   * Sampled from the composite rather than from any one track, so a move that
   * is only a zoom counts just as much as one that is only a pan. Exactly zero
   * while parked, which is what lets the blur filter be dropped entirely.
   */
  const camSpeed = (f: number) => {
    const a = frame(f - 1);
    const b = frame(f + 1);
    const dPan = Math.hypot(b.cx - a.cx, b.cy - a.cy) / 2;
    const dTarget = (Math.hypot(b.px - a.px, b.py - a.py) * b.k) / 2;
    const dZoom = (Math.abs(b.k - a.k) / 2) * 900;
    return Math.min(1, (dPan + dTarget + dZoom) / speedScale);
  };

  return (f: number): Camera => ({
    ...frame(f),
    moving: camSpeed(f),
    opacity: opacity && opacity.length ? track(f, opacity, EASE) : 1,
  });
};

export interface Geom {
  /** Composition size. */
  W: number;
  H: number;
  /** Window size, in shell pixels. */
  shellW: number;
  shellH: number;
}

/**
 * Screen transform for a window laid out centred in the composition: scale
 * about its own centre, then translate so the point the camera is looking at
 * lands where the camera wants it.
 */
export const stageTransform = (cam: Camera, g: Geom) => ({
  tx: cam.cx - g.W / 2 - cam.k * (cam.px - g.shellW / 2),
  ty: cam.cy - g.H / 2 - cam.k * (cam.py - g.shellH / 2),
});

/**
 * Where the window's edges land on screen at this frame.
 *
 * Use it before placing a caption: at k > 1 the window is wider than the frame
 * and which side has free space depends on where in the window the camera is
 * looking. A caption sitting on top of the product is always this calculation
 * not being done.
 */
export const edges = (cam: Camera, g: Geom) => ({
  left: cam.cx - cam.px * cam.k,
  right: cam.cx + (g.shellW - cam.px) * cam.k,
  top: cam.cy - cam.py * cam.k,
  bottom: cam.cy + (g.shellH - cam.py) * cam.k,
});
