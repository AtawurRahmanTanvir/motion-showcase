import React from "react";
import { AbsoluteFill, OffthreadVideo, interpolate, staticFile, useCurrentFrame } from "remotion";
import { B, FPS } from "../brand/brand";
import { EASE_IO, WarmStage } from "../styles/mattloui/kit";

// The source footage, laid out per time range: full-frame, or shrunk into a rounded frame with a
// copper neon rim on a warm stage (so titles sit above it instead of covering it), with optional
// keyframed zoom (crop) into part of the screen and a gentle 3D float for character/logo images.

export type Rect = [number, number, number, number]; // x, y, w, h
export type FrameState = { box: Rect; crop: Rect; float: number };

const FULL_RECT: Rect = [0, 0, 1920, 1080];
export const FULL: FrameState = { box: FULL_RECT, crop: FULL_RECT, float: 0 };

/** Layout boxes on the 1920x1080 canvas. */
export const BOX = {
  top: [200, 190, 1520, 850] as Rect, // title zone above (y 50-170)
  center: [90, 50, 1740, 980] as Rect, // no title: big and centred
  upper: [200, 40, 1520, 830] as Rect, // caption row below (bottom 95px)
  right: [650, 160, 1210, 760] as Rect, // text column on the left (x 60-600)
};

export type Seg = { start: number; end: number; box: Rect; crop?: Rect; float?: number };

const TR = 0.6; // seconds per layout transition

const target = (segs: Seg[], t: number): FrameState => {
  const s = segs.find((x) => t >= x.start && t < x.end);
  return s ? { box: s.box, crop: s.crop ?? FULL_RECT, float: s.float ?? 0 } : FULL;
};

const lerpRect = (a: Rect, b: Rect, p: number): Rect => a.map((v, i) => v + (b[i] - v) * p) as Rect;

export const stateAt = (segs: Seg[], t: number): FrameState => {
  // most recent layout change at or before t
  const changes = segs.flatMap((s) => [s.start, s.end]).filter((c) => c <= t);
  if (!changes.length) return target(segs, t);
  const c = Math.max(...changes);
  const prev = target(segs, c - 1e-3);
  const cur = target(segs, c);
  const p = interpolate(t, [c, c + TR], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_IO });
  return { box: lerpRect(prev.box, cur.box, p), crop: lerpRect(prev.crop, cur.crop, p), float: prev.float + (cur.float - prev.float) * p };
};

export const FramedSource: React.FC<{ src: string; segs: Seg[] }> = ({ src, segs }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const { box, crop, float } = stateAt(segs, t);
  const [bx, by, bw, bh] = box;
  const [sx, sy, sw, sh] = crop;
  const s = Math.min(bw / sw, bh / sh);
  const w = sw * s;
  const h = sh * s;
  const x = bx + (bw - w) / 2;
  const y = by + (bh - h) / 2;
  const framed = Math.min(1, Math.max(0, (1920 - bw) / 120));
  const rotY = Math.sin(frame / 40) * 7 * float;
  const rotX = (4 + Math.sin(frame / 55) * 3) * float;
  const bob = Math.sin(frame / 30) * 10 * float;

  return (
    <AbsoluteFill style={{ backgroundColor: B.black }}>
      {framed > 0 && (
        <AbsoluteFill style={{ opacity: framed }}>
          <WarmStage />
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ perspective: 2200 }}>
        <div
          style={{
            position: "absolute",
            left: x,
            top: y,
            width: w,
            height: h,
            borderRadius: 28 * framed,
            overflow: "hidden",
            transform: `translateY(${bob}px) rotateY(${rotY}deg) rotateX(${rotX}deg)`,
            boxShadow: `0 0 ${34 * framed}px rgba(240,130,70,${0.55 * framed}), 0 0 ${90 * framed}px rgba(224,122,69,${0.25 * framed}), 0 ${40 * framed}px ${90 * framed}px rgba(0,0,0,${0.6 * framed})`,
          }}
        >
          <OffthreadVideo
            src={staticFile(src)}
            style={{ position: "absolute", maxWidth: "none", width: 1920 * s, height: 1080 * s, left: -sx * s, top: -sy * s }}
          />
          {/* neon rim drawn over the footage edge */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: 28 * framed,
              border: `${3 * framed}px solid rgba(250,160,105,${0.95 * framed})`,
              boxShadow: `inset 0 0 ${18 * framed}px rgba(240,130,70,${0.35 * framed})`,
              pointerEvents: "none",
            }}
          />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
