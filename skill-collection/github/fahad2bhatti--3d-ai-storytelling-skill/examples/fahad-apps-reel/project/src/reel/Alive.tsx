import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EYES, IMG } from "./eyes";
import { HANDS, HANDS_DEBUG } from "./hands";

type AliveLine = {
  speaker: string;
  start: number;
  frames: number;
  emote?: string | null;
  pose?: string | null;
  amp?: number[];
};

const POSES: Record<string, string> = {};

type Who = "main" | "buddy";
const FONT = "Inter, Helvetica, Arial, sans-serif";

const EMOTE_ANCHOR: Record<Who, { x: number; y: number; dir: "left" | "down-left" }> = {
  main: { x: 835, y: 800, dir: "left" },
  buddy: { x: 640, y: 1640, dir: "down-left" },
};

const smooth = (x: number) => {
  const c = Math.max(0, Math.min(1, x));
  return c * c * (3 - 2 * c);
};

// smoothed voice envelope (0..1) around frame f
export const envAt = (amp: number[] | undefined, f: number, r = 4) => {
  if (!amp) return 0;
  let s = 0;
  for (let k = -r; k <= r; k++) s += amp[Math.max(0, f + k)] ?? 0;
  return s / (2 * r + 1);
};

const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

// 7-frame blink shape: 0 open ... 1 closed
const blinkShape = (t: number) => {
  if (t < 0 || t >= 7) return 0;
  return t < 2 ? t / 2 : t < 3 ? 1 : 1 - (t - 3) / 4;
};

const blinkAmount = (gf: number, seed: number) => {
  const period = 96 + ((seed * 37) % 40);
  const t = (gf + seed * 29) % period;
  return blinkShape(t);
};

// Discrete eye jumps (saccades) instead of constant sine jitter
const saccade = (gf: number, who: Who) => {
  const seg = 46 + (who === "buddy" ? 13 : 0);
  const i = Math.floor(gf / seg) + (who === "buddy" ? 1000 : 0);
  const t = gf % seg;
  const cur = { x: (hash(i) - 0.5) * 2, y: (hash(i + 7) - 0.5) * 2 };
  const prev = { x: (hash(i - 1) - 0.5) * 2, y: (hash(i + 6) - 0.5) * 2 };
  const e = smooth(t / 3);
  return { x: prev.x + (cur.x - prev.x) * e, y: prev.y + (cur.y - prev.y) * e };
};

const gazeFor = (who: Who, line: AliveLine, local: number, gf: number, close: number) => {
  const cfg = EYES[who].gaze;
  const speaking = (line.speaker === "buddy") === (who === "buddy");
  const thinking = speaking && line.emote === "think";
  const target = thinking ? cfg.think : cfg.partner;
  const period = who === "buddy" ? 118 : 137;
  const t = (gf + (who === "buddy" ? 40 : 0)) % period;
  const glance = !thinking && t < 22 ? Math.min(1, Math.sin((t / 22) * Math.PI) * 1.4) : 0;
  const k = (1 - 0.85 * glance) * smooth(local / 6);
  const sac = saccade(gf, who);
  const j = thinking ? 0.5 : 1.4;
  return { x: target.x * k + sac.x * j, y: target.y * k + sac.y * j + close * 3 };
};

const Eyes: React.FC<{ who: Who; line: AliveLine }> = ({ who, line }) => {
  const frame = useCurrentFrame();
  const gf = line.start + frame;
  const cfg = EYES[who];
  const speaking = (line.speaker === "buddy") === (who === "buddy");
  // scheduled blink + a natural blink when the turn changes (listener a bit later)
  const turn = speaking ? blinkShape(frame - 3) : blinkShape(frame - 9);
  const close = Math.max(blinkAmount(gf, who === "buddy" ? 3 : 1), turn);
  const g = gazeFor(who, line, frame, gf, close);
  const plate = `url("${staticFile("char_noeyes.jpeg")}")`;
  return (
    <>
      {cfg.patches.map((p, i) => (
        <div
          key={"patch" + i}
          style={{
            position: "absolute",
            left: p.x,
            top: p.y,
            width: p.w,
            height: p.h,
            backgroundImage: plate,
            backgroundRepeat: "no-repeat",
            backgroundPosition: `-${p.x}px -${p.y}px`,
            backgroundSize: `${IMG.w}px ${IMG.h}px`,
          }}
        />
      ))}
      {cfg.pupils.map((q, i) => {
        const bar = q.shape === "bar";
        return (
          <div
            key={"pupil" + i}
            style={{
              position: "absolute",
              left: q.cx - q.rx,
              top: q.cy - q.ry,
              width: q.rx * 2,
              height: q.ry * 2,
              borderRadius: bar ? q.rx : "50%",
              background: bar
                ? "linear-gradient(180deg, #2c1d1d 0%, #150e10 100%)"
                : "radial-gradient(ellipse at 42% 32%, #3b2b2b 0%, #1c1415 75%)",
              transform: `translate(${g.x * q.follow}px, ${g.y * q.follow}px) rotate(${q.tilt}deg) scaleY(${1 - 0.9 * close})`,
              filter: "blur(0.7px)",
            }}
          />
        );
      })}
    </>
  );
};

/* ---------- Hands: region of the original image moves with the voice ---------- */
const Hands: React.FC<{ line: AliveLine }> = ({ line }) => {
  const frame = useCurrentFrame();
  const gf = line.start + frame;
  const talking = line.speaker === "fahad";
  const env = talking ? envAt(line.amp, frame, 5) * smooth(frame / 8) : 0;
  const src = `url("${staticFile("char.jpeg")}")`;
  return (
    <>
      {HANDS.map((h, i) => {
        const a = h.amount;
        const idle = Math.sin(gf * 0.05 + i) * 0.6;
        const dy = idle - env * 6 * a;
        const dx = Math.sin(gf * 0.11 + 1) * 4 * env * a;
        const rot = (Math.sin(gf * 0.16) * 2.2 * env + idle * 0.3) * a;
        const mask = "radial-gradient(ellipse at center, #000 52%, rgba(0,0,0,0) 100%)";
        return (
          <div
            key={"hand" + i}
            style={{
              position: "absolute",
              left: h.x,
              top: h.y,
              width: h.w,
              height: h.h,
              backgroundImage: src,
              backgroundRepeat: "no-repeat",
              backgroundPosition: `-${h.x}px -${h.y}px`,
              backgroundSize: `${IMG.w}px ${IMG.h}px`,
              WebkitMaskImage: mask,
              maskImage: mask,
              transformOrigin: `${h.px * 100}% ${h.py * 100}%`,
              transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg)`,
              outline: HANDS_DEBUG ? "4px solid red" : "none",
            }}
          />
        );
      })}
    </>
  );
};

/* ---------- Emote bubbles ---------- */
const STAR = "M0,-1 L0.25,-0.25 L1,0 L0.25,0.25 L0,1 L-0.25,0.25 L-1,0 L-0.25,-0.25 Z";

const Icon: React.FC<{ kind: string; frame: number }> = ({ kind, frame }) => {
  if (kind === "think") {
    return (
      <>
        {[-22, 0, 22].map((x, i) => (
          <circle key={i} cx={x} cy={4} r={6 + 3.5 * Math.max(0, Math.sin(frame * 0.25 - i * 0.9))} fill="#6d4cff" />
        ))}
      </>
    );
  }
  if (kind === "question") {
    return (
      <text x="0" y="22" textAnchor="middle" fontSize="64" fontWeight="800" fill="#6d4cff" fontFamily={FONT}>
        ?
      </text>
    );
  }
  if (kind === "surprise") {
    return (
      <text x="0" y="22" textAnchor="middle" fontSize="64" fontWeight="800" fill="#e5484d" fontFamily={FONT}>
        !
      </text>
    );
  }
  if (kind === "idea") {
    const glow = 0.55 + 0.45 * Math.sin(frame * 0.3);
    return (
      <>
        {[-90, -50, -130, -15, -165].map((a, i) => (
          <line
            key={i}
            x1={Math.cos((a * Math.PI) / 180) * 27}
            y1={-8 + Math.sin((a * Math.PI) / 180) * 27}
            x2={Math.cos((a * Math.PI) / 180) * 36}
            y2={-8 + Math.sin((a * Math.PI) / 180) * 36}
            stroke="#FFC83D"
            strokeWidth="4"
            strokeLinecap="round"
            opacity={glow}
          />
        ))}
        <circle cx="0" cy="-8" r="19" fill="#FFC83D" />
        <rect x="-9" y="10" width="18" height="11" rx="3" fill="#8a6a00" />
        <rect x="-6" y="23" width="12" height="6" rx="3" fill="#8a6a00" />
      </>
    );
  }
  if (kind === "happy") {
    return (
      <>
        <path d={STAR} transform={`translate(-14,-8) scale(17) rotate(${frame * 2})`} fill="#FFC83D" />
        <path d={STAR} transform={`translate(16,-14) scale(11) rotate(${-frame * 3})`} fill="#FF8A3D" />
        <path d={STAR} transform={`translate(10,16) scale(9) rotate(${frame * 3})`} fill="#FFC83D" />
      </>
    );
  }
  return null;
};

const Emote: React.FC<{ kind: string; who: Who; frames: number }> = ({ kind, who, frames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: frame - 4, fps, config: { damping: 10, stiffness: 170 } });
  const out = interpolate(frame, [frames - 8, frames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const a = EMOTE_ANCHOR[who];
  const R = 46;
  const float = Math.sin(frame * 0.12) * 5;
  const tail =
    a.dir === "left"
      ? [
          { x: -58, y: 30, r: 8 },
          { x: -74, y: 44, r: 5 },
        ]
      : [
          { x: -40, y: 58, r: 8 },
          { x: -54, y: 76, r: 5 },
        ];
  return (
    <div
      style={{
        position: "absolute",
        left: a.x - R,
        top: a.y - R + float,
        width: R * 2,
        height: R * 2,
        transform: `scale(${pop})`,
        transformOrigin: "50% 100%",
        opacity: Math.min(1, pop) * out,
      }}
    >
      <svg viewBox="-50 -50 100 100" width={R * 2} height={R * 2} style={{ overflow: "visible" }}>
        {tail.map((t, i) => (
          <circle key={i} cx={t.x} cy={t.y} r={t.r} fill="#fff" stroke="#2b1f4a" strokeWidth="3" />
        ))}
        <circle r="46" fill="#fff" stroke="#2b1f4a" strokeWidth="4" />
        <Icon kind={kind} frame={frame} />
      </svg>
    </div>
  );
};

export const Alive: React.FC<{ line: AliveLine }> = ({ line }) => {
  const frame = useCurrentFrame();
  const posePath = line.pose ? POSES[line.pose] : undefined;
  const poseOpacity = interpolate(frame, [0, 6, line.frames - 6, line.frames], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const speaker: Who = line.speaker === "buddy" ? "buddy" : "main";
  return (
    <>
      {posePath && (
        <Img
          src={staticFile(posePath)}
          style={{ position: "absolute", left: 0, top: 0, width: IMG.w, height: IMG.h, opacity: poseOpacity }}
        />
      )}
      <Hands line={line} />
      <Eyes who="main" line={line} />
      <Eyes who="buddy" line={line} />
      {line.emote && <Emote kind={line.emote} who={speaker} frames={line.frames} />}
    </>
  );
};
