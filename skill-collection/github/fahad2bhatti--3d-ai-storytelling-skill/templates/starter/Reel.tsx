import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import * as simpleIcons from "simple-icons";
import type { Line, Episode, Card } from "./types";

const FONT = "Inter, Helvetica, Arial, sans-serif";

// Update these pixel coordinates to match your base character image (public/char.jpeg)
const IMG_W = 1438;
const IMG_H = 2576;
const MAIN_MOUTH = { x: 638, y: 1170 };
const BUDDY_MOUTH = { x: 505, y: 1962 };

// Optional: set true if you place pop.wav / whoosh.wav inside public/sfx/
const ENABLE_SFX = false;

const SHOTS = {
  wide: { fx: 0.5, fy: 0.53, z: 1.04 },
  face: { fx: 0.43, fy: 0.48, z: 1.42 },
  buddy: { fx: 0.33, fy: 0.72, z: 1.85 },
} as const;

const MOVES = [
  { z0: 0.98, z1: 1.03, dx: 0 },
  { z0: 1.03, z1: 0.98, dx: 0 },
  { z0: 0.98, z1: 1.03, dx: 0.012 },
  { z0: 1.03, z1: 0.98, dx: -0.012 },
];

const clamp = (v: number, max: number) => Math.max(-max, Math.min(max, v));

const Mouth: React.FC<{
  open: number;
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  tongue: string;
  round?: boolean;
}> = ({ open, x, y, w, h, color, tongue, round }) => {
  if (open < 0.05) return null;
  const o = Math.min(1, open);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w * (1 - 0.22 * o),
        height: Math.max(4, h * o),
        transform: "translateX(-50%)",
        background: color,
        borderRadius: round ? "50%" : "40% 40% 55% 55% / 22% 22% 78% 78%",
        overflow: "hidden",
        boxShadow: "inset 0 -3px 6px rgba(0,0,0,0.35)",
        filter: "blur(0.5px)",
      }}
    >
      <div
        style={{
          position: "absolute",
          bottom: -2,
          left: "22%",
          width: "56%",
          height: "36%",
          borderRadius: "50%",
          background: tongue,
        }}
      />
    </div>
  );
};

const Subtitle: React.FC<{ line: Line }> = ({ line }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 190 } });
  const words = line.text.split(" ");
  const span = Math.max(10, line.frames - 14);
  return (
    <div
      style={{
        position: "absolute",
        top: 168,
        left: 44,
        right: 135,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          background: "rgba(18, 12, 32, 0.84)",
          color: "#fff",
          fontFamily: FONT,
          fontWeight: 700,
          fontSize: 40,
          lineHeight: 1.22,
          textAlign: "center",
          padding: "16px 26px",
          borderRadius: 24,
          border: "1.5px solid rgba(255,255,255,0.16)",
          opacity: pop,
          transform: `scale(${0.9 + 0.1 * pop})`,
        }}
      >
        {" "}
        {words.map((w, i) => {
          const at = 2 + Math.floor((i / words.length) * span * 0.82);
          const p = spring({ frame: frame - at, fps, config: { damping: 16, stiffness: 220 } });
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                marginRight: i < words.length - 1 ? 10 : 0,
                opacity: p,
                transform: `translateY(${(1 - p) * 10}px)`,
              }}
            >
              {w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const Logo: React.FC<{ name: string; delay: number }> = ({ name, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const icon = (simpleIcons as Record<string, { path: string; hex: string }>)[`si${name}`];
  const pop = spring({ frame: frame - delay, fps, config: { damping: 12, stiffness: 180 } });
  const floatY = Math.sin((frame + delay * 4) * 0.16) * 5;
  return (
    <div style={{ transform: `translateY(${floatY}px) scale(${pop})`, opacity: pop, flexShrink: 0 }}>
      {" "}
      <div
        style={{
          width: 66,
          height: 66,
          borderRadius: 18,
          background: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 8px 18px rgba(0,0,0,0.35)",
        }}
      >
        {" "}
        {icon ? (
          <svg viewBox="0 0 24 24" width={38} height={38}>
            {" "}
            <path d={icon.path} fill={`#${icon.hex}`} />
          </svg>
        ) : (
          <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 16, color: "#111" }}>{name}</span>
        )}
      </div>
    </div>
  );
};

/* ---------- Interactive Status Widgets (checkout | compare | progress | steps) ---------- */
const VisualWidget: React.FC<{ visual: Card["visual"]; totalFrames: number }> = ({ visual, totalFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!visual) return null;

  if (visual === "checkout") {
    const stamp = spring({ frame: frame - 22, fps, config: { damping: 12, stiffness: 210 } });
    return (
      <div
        style={{
          marginTop: 10,
          background: "rgba(15, 23, 42, 0.85)",
          border: "1.5px solid #334155",
          borderRadius: 14,
          padding: "8px 14px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span style={{ fontSize: 22, color: "#FFC83D", fontWeight: 900 }}>$25.00 USD</span>
        <span
          style={{
            background: "#10B981",
            color: "#06140E",
            fontWeight: 900,
            fontSize: 16,
            padding: "4px 12px",
            borderRadius: 8,
            transform: `scale(${stamp})`,
          }}
        >
          {" "}
          ✓ ONE-TIME PAID{" "}
        </span>{" "}
      </div>
    );
  }
  if (visual === "compare") {
    return (
      <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
        {" "}
        <div
          style={{
            flex: 1,
            background: "rgba(239, 68, 68, 0.18)",
            border: "1.5px solid #EF4444",
            borderRadius: 12,
            padding: "7px 10px",
            fontSize: 18,
            fontWeight: 800,
            color: "#FCA5A5",
            textDecoration: "line-through",
            textAlign: "center",
          }}
        >
          {" "}
          ✗ Old Format{" "}
        </div>{" "}
        <div
          style={{
            flex: 1.2,
            background: "rgba(16, 185, 129, 0.22)",
            border: "1.5px solid #10B981",
            borderRadius: 12,
            padding: "7px 10px",
            fontSize: 18,
            fontWeight: 900,
            color: "#4CE0B3",
            textAlign: "center",
          }}
        >
          {" "}
          ✓ Recommended{" "}
        </div>{" "}
      </div>
    );
  }
  if (visual === "progress") {
    const pct = interpolate(frame, [14, Math.max(45, totalFrames * 0.85)], [0.08, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return (
      <div
        style={{
          marginTop: 10,
          background: "rgba(15, 23, 42, 0.85)",
          border: "1.5px solid #334155",
          borderRadius: 14,
          padding: "8px 14px",
        }}
      >
        {" "}
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 17, fontWeight: 800 }}>
          {" "}
          <span style={{ color: "#4CE0B3" }}>Testing Progress</span>{" "}
          <span style={{ color: "#FFC83D" }}>{Math.round(pct * 100)}%</span>{" "}
        </div>{" "}
        <div
          style={{ marginTop: 6, height: 8, background: "#1E293B", borderRadius: 999, overflow: "hidden" }}
        >
          {" "}
          <div
            style={{
              width: `${pct * 100}%`,
              height: "100%",
              background: "linear-gradient(90deg, #5B6BFF, #4CE0B3)",
            }}
          />
        </div>
      </div>
    );
  }

  if (visual === "steps") {
    const stepIdx = frame < 30 ? 0 : frame < 60 ? 1 : 2;
    const stages = ["1. Submit ✓", "2. Review ✓", "3. LIVE 🚀"];
    return (
      <div style={{ marginTop: 10, display: "flex", gap: 6 }}>
        {stages.map((st, i) => (
          <div
            key={st}
            style={{
              flex: 1,
              padding: "7px 4px",
              borderRadius: 10,
              fontSize: 16,
              fontWeight: 900,
              textAlign: "center",
              background: i <= stepIdx ? (i === 2 ? "#10B981" : "#3B82F6") : "#1E293B",
              color: i === 2 && i <= stepIdx ? "#06140E" : "#FFFFFF",
            }}
          >
            {st}
          </div>
        ))}
      </div>
    );
  }

  return null;
};

const InfoCard: React.FC<{ line: Line }> = ({ line }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const card = line.card!;
  const appear = spring({ frame: frame - 6, fps, config: { damping: 15, stiffness: 160 } });
  const fadeOut = interpolate(frame, [line.frames - 8, line.frames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ticks = card.ticks ?? [];
  const step = Math.max(8, Math.floor(Math.max(20, line.frames - 26) / Math.max(1, ticks.length)));

  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        right: 142,
        bottom: 335,
        opacity: appear * fadeOut,
        transform: `translateY(${(1 - appear) * 45}px) scale(${0.94 + 0.06 * appear})`,
        background: "rgba(18, 12, 32, 0.86)",
        border: "1.5px solid rgba(255,255,255,0.22)",
        boxShadow: "0 16px 40px rgba(0,0,0,0.6)",
        borderRadius: 28,
        padding: "18px 20px",
        fontFamily: FONT,
      }}
    >
      {ENABLE_SFX && (
        <Sequence from={6} durationInFrames={18}>
          <Audio src={staticFile("sfx/pop.wav")} volume={0.4} />
        </Sequence>
      )}
      <div style={{ display: "flex", alignItems: "center", gap: 14, textAlign: "left" }}>
        {card.logos && card.logos.length > 0 && (
          <div style={{ display: "flex", gap: 8 }}>
            {card.logos.map((l, i) => (
              <Logo key={l} name={l} delay={8 + i * 5} />
            ))}
          </div>
        )}
        <div style={{ flex: 1 }}>
          {card.badge && (
            <div
              style={{
                display: "inline-block",
                background: "#FFC83D",
                color: "#1a1030",
                fontWeight: 900,
                fontSize: 14,
                padding: "3px 10px",
                borderRadius: 999,
                marginBottom: 4,
              }}
            >
              {card.badge}
            </div>
          )}
          <div style={{ fontWeight: 900, fontSize: 32, color: "#FFC83D", lineHeight: 1.12 }}>
            {card.title}
          </div>
          {card.sub && (
            <div style={{ fontWeight: 600, fontSize: 20, color: "#CBD5E1", marginTop: 3 }}>{card.sub}</div>
          )}
        </div>
      </div>
      <VisualWidget visual={card.visual} totalFrames={line.frames} />
      {ticks.length > 0 && (
        <div style={{ marginTop: 12, display: "flex", flexWrap: "wrap", gap: 8 }}>
          {ticks.map((item, idx) => {
            const p = spring({
              frame: frame - (10 + idx * step),
              fps,
              config: { damping: 13, stiffness: 200 },
            });
            return (
              <div
                key={idx}
                style={{
                  opacity: p,
                  transform: `scale(${0.88 + 0.12 * p})`,
                  background: "rgba(16, 185, 129, 0.16)",
                  border: "1.5px solid rgba(76, 224, 179, 0.45)",
                  borderRadius: 999,
                  padding: "6px 13px",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 7,
                }}
              >
                {" "}
                <span
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: 999,
                    background: "#10B981",
                    color: "#06140E",
                    fontWeight: 900,
                    fontSize: 13,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {" "}
                  ✓{" "}
                </span>{" "}
                <span style={{ fontWeight: 700, fontSize: 20, color: "#F8FAFC" }}>{item}</span>{" "}
              </div>
            );
          })}{" "}
        </div>
      )}{" "}
    </div>
  );
};
const Scene: React.FC<{ line: Line; index: number; epNum: number }> = ({ line, index, epNum }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const shot = SHOTS[line.shot];
  const move = MOVES[index % MOVES.length];
  const hasCard = Boolean(line.card);
  const baseZ = hasCard && line.shot === "face" ? 1.24 : hasCard && line.shot === "wide" ? 1.02 : shot.z;
  const baseFy = hasCard && line.shot === "face" ? 0.54 : hasCard && line.shot === "wide" ? 0.55 : shot.fy;
  const p = interpolate(frame, [0, line.frames], [0, 1], {
    easing: Easing.inOut(Easing.sin),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const s = baseZ * (move.z0 + (move.z1 - move.z0) * p);
  const fx = shot.fx + move.dx * p;
  const tx = clamp((0.5 - fx) * width * s, ((s - 1) * width) / 2);
  const ty = clamp((0.5 - baseFy) * height * s, ((s - 1) * height) / 2);
  const amp = line.amp[frame] ?? 0;
  const mainTalking = line.speaker === "main" ? amp : 0;
  const buddyTalking = line.speaker === "buddy" ? amp : 0;
  const base = width / IMG_W;
  const topOffset = (height - IMG_H * base) / 2;
  return (
    <AbsoluteFill style={{ backgroundColor: "#120a24" }}>
      {" "}
      <Audio
        src={staticFile(
          `voice/ep${String(epNum).padStart(2, "0")}/line_${String(index).padStart(2, "0")}.mp3`,
        )}
      />{" "}
      {ENABLE_SFX && index > 0 && (
        <Sequence from={0} durationInFrames={18}>
          {" "}
          <Audio src={staticFile("sfx/whoosh.wav")} volume={0.35} />{" "}
        </Sequence>
      )}{" "}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width,
          height,
          transform: `translate(${tx}px, ${ty}px) scale(${s})`,
          transformOrigin: "50% 50%",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: topOffset,
            width: IMG_W,
            height: IMG_H,
            transform: `scale(${base})`,
            transformOrigin: "0 0",
          }}
        >
          {" "}
          <Img src={staticFile("char.jpeg")} style={{ width: IMG_W, height: IMG_H, display: "block" }} />{" "}
          {buddyTalking > 0 && (
            <div
              style={{
                position: "absolute",
                left: BUDDY_MOUTH.x - 420,
                top: BUDDY_MOUTH.y - 420,
                width: 840,
                height: 840,
                borderRadius: "50%",
                background: "radial-gradient(circle, rgba(130,210,255,0.55) 0%, rgba(130,210,255,0) 65%)",
                opacity: Math.min(1, buddyTalking) * 0.8,
                mixBlendMode: "screen",
              }}
            />
          )}{" "}
          <Mouth
            open={mainTalking}
            x={MAIN_MOUTH.x}
            y={MAIN_MOUTH.y}
            w={52}
            h={28}
            color="#2a0d0b"
            tongue="#a8453f"
          />{" "}
          <Mouth
            open={buddyTalking}
            x={BUDDY_MOUTH.x}
            y={BUDDY_MOUTH.y}
            w={46}
            h={36}
            color="#0b0d16"
            tongue="#d9606b"
            round
          />{" "}
        </div>{" "}
      </div>{" "}
      <Subtitle line={line} /> {line.card && <InfoCard line={line} />}{" "}
    </AbsoluteFill>
  );
};
const TitleChip: React.FC<{ ep: Episode }> = ({ ep }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inP = spring({ frame, fps, config: { damping: 15, stiffness: 140 } });
  const out = interpolate(frame, [60, 75], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        top: 96,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        opacity: inP * out,
        transform: `translateY(${(1 - inP) * -20}px)`,
      }}
    >
      <div
        style={{
          background: "#FFC83D",
          color: "#1a1030",
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 26,
          padding: "7px 20px",
          borderRadius: 999,
        }}
      >
        {`EP ${String(ep.num).padStart(2, "0")} \u00B7 ${ep.title}`}
      </div>
    </div>
  );
};

export const Reel: React.FC<{ ep: Episode }> = ({ ep }) => (
  <AbsoluteFill style={{ backgroundColor: "#120a24" }}>
    {ep.lines.map((l, i) => (
      <Sequence key={i} from={l.start} durationInFrames={l.frames}>
        <Scene line={l} index={i} epNum={ep.num} />
      </Sequence>
    ))}
    <TitleChip ep={ep} />
  </AbsoluteFill>
);
