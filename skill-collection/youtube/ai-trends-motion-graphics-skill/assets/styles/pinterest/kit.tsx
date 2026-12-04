import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { B, mono, sans } from "../../brand/brand";

// "Pinterest" motion language (from two Pinterest UI-animation reels): neon-rimmed dark cards
// that glow from the edge, decks of cards that shuffle front-to-back, charts that draw
// themselves inside the cards, a glowing prompt bar with a travelling gradient rim,
// 3D-tilted floating panels and glowing focus boxes snapping onto rows.
// All colours come from the brand kit: rims cycle copper / red / white instead of neon.

export const EASE = Easing.bezier(0.22, 1, 0.36, 1);
export const EASE_IO = Easing.bezier(0.65, 0, 0.35, 1);

export const ramp = (frame: number, from: number, len: number, ease = EASE) =>
  interpolate(frame, [from, from + len], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });

/** Rim tones (brand). */
export const RIM = {
  copper: { a: B.copperHi, b: B.copper, glow: "rgba(224,122,69,0.55)" },
  red: { a: "#ff6b7d", b: B.red, glow: "rgba(227,38,63,0.5)" },
  white: { a: "#ffffff", b: "#d9d2cc", glow: "rgba(255,240,230,0.35)" },
} as const;
export type Tone = keyof typeof RIM;

/** Black stage with a copper glow pool (brand rule: dark always carries copper light). */
export const GlowStage: React.FC<{ x?: number; y?: number }> = ({ x = 50, y = 60 }) => {
  const frame = useCurrentFrame();
  const pulse = 0.85 + Math.sin(frame / 25) * 0.08;
  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0706" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 55% 50% at ${x}% ${y}%, rgba(210,92,36,${0.6 * pulse}), rgba(100,36,14,0.32) 50%, transparent 78%),
            radial-gradient(ellipse 45% 40% at 95% 5%, rgba(180,70,28,0.42), transparent 70%)`,
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage: "radial-gradient(rgba(255,220,200,0.07) 1.3px, transparent 1.3px)",
          backgroundSize: "34px 34px",
          maskImage: "radial-gradient(ellipse 70% 70% at 50% 50%, black, transparent)",
        }}
      />
    </AbsoluteFill>
  );
};

/** Dark card with a bright neon-style rim and inner edge glow. */
export const NeonCard: React.FC<{ tone?: Tone; glow?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({
  tone = "copper",
  glow = 1,
  style,
  children,
}) => {
  const r = RIM[tone];
  return (
    <div
      style={{
        position: "relative",
        borderRadius: 34,
        background: `linear-gradient(160deg, ${r.a}, ${r.b} 45%, ${r.a})`,
        boxShadow: `0 0 ${36 * glow}px ${r.glow}, 0 0 ${90 * glow}px ${r.glow.replace(/[\d.]+\)$/, "0.25)")}, 0 40px 80px rgba(0,0,0,0.6)`,
        ...style,
        padding: 3, // the rim; `style.padding` applies to the inner panel
      }}
    >
      <div
        style={{
          borderRadius: 31,
          height: "100%",
          padding: style?.padding,
          background: "linear-gradient(180deg, #1c1511, #0f0b09 60%)",
          boxShadow: `inset 0 0 40px ${r.glow.replace(/[\d.]+\)$/, "0.18)")}, inset 0 2px 0 rgba(255,235,220,0.15)`,
          fontFamily: sans,
          color: B.white,
          overflow: "hidden",
          position: "relative",
        }}
      >
        {children}
      </div>
    </div>
  );
};

/** Rounded icon tile with a tone rim, used in card headers. */
export const IconTile: React.FC<{ tone?: Tone; size?: number; children: React.ReactNode }> = ({ tone = "copper", size = 84, children }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size * 0.3,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      border: `2.5px solid ${RIM[tone].a}`,
      background: "rgba(255,235,220,0.06)",
      boxShadow: `0 0 18px ${RIM[tone].glow}`,
    }}
  >
    {children}
  </div>
);

/** Footer bullet line inside a card: coloured dot + text in an inset box. */
export const CardNote: React.FC<{ tone?: Tone; children: React.ReactNode }> = ({ tone = "copper", children }) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      gap: 14,
      padding: "16px 20px",
      borderRadius: 18,
      background: "rgba(255,235,220,0.07)",
      border: "1.5px solid rgba(255,214,186,0.18)",
      fontFamily: sans,
      fontSize: 30,
      fontWeight: 600,
      color: "rgba(255,245,238,0.92)",
    }}
  >
    <span style={{ width: 14, height: 14, borderRadius: 7, background: RIM[tone].b, boxShadow: `0 0 10px ${RIM[tone].glow}`, flexShrink: 0 }} />
    {children}
  </div>
);

/**
 * Line chart that draws itself (stroke-dashoffset) with a glowing head dot and a dashed level line.
 * `values` are 0..1, drawn left→right over `len` frames from `at`.
 */
export const DrawChart: React.FC<{
  values: number[];
  at: number;
  len?: number;
  width: number;
  height: number;
  tone?: Tone;
  level?: number;
  levelLabel?: string;
}> = ({ values, at, len = 30, width, height, tone = "copper", level, levelLabel }) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, at, len, Easing.inOut(Easing.quad));
  const pts = values.map((v, i) => [(i / (values.length - 1)) * width, height - v * height] as const);
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  let total = 0;
  for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  // head position along the polyline
  let remain = total * p;
  let head = pts[0];
  for (let i = 1; i < pts.length; i++) {
    const seg = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (remain <= seg) {
      const t = seg ? remain / seg : 0;
      head = [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t];
      break;
    }
    remain -= seg;
    head = pts[i];
  }
  const r = RIM[tone];
  return (
    <svg width={width} height={height + 10} style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id={`fill-${tone}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={r.b} stopOpacity="0.35" />
          <stop offset="1" stopColor={r.b} stopOpacity="0" />
        </linearGradient>
        <clipPath id={`clip-${tone}-${at}`}>
          <rect x="0" y="-20" width={head[0]} height={height + 40} />
        </clipPath>
      </defs>
      {level !== undefined && (
        <>
          <line x1="0" x2={width} y1={height - level * height} y2={height - level * height} stroke="rgba(255,235,220,0.4)" strokeWidth="2" strokeDasharray="8 8" />
          {levelLabel && (
            <text x={0} y={height - level * height - 12} textAnchor="start" fill="rgba(255,235,220,0.75)" fontFamily={mono} fontSize="20" fontWeight="500">
              {levelLabel}
            </text>
          )}
        </>
      )}
      <path d={`${d} L${width},${height} L0,${height} Z`} fill={`url(#fill-${tone})`} clipPath={`url(#clip-${tone}-${at})`} />
      <path
        d={d}
        fill="none"
        stroke={r.a}
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={total}
        strokeDashoffset={total * (1 - p)}
        style={{ filter: `drop-shadow(0 0 8px ${r.glow})` }}
      />
      {p > 0.01 && <circle cx={head[0]} cy={head[1]} r="10" fill="#fff" style={{ filter: `drop-shadow(0 0 12px ${r.a})` }} />}
    </svg>
  );
};

/**
 * Deck of cards: index `front` is in front; others stack behind (smaller, higher, dimmer).
 * Changing `front` at a frame shuffles: the old front card drops forward and fades, the next one rises.
 * `switchAt[i]` = frame where card i becomes the front card.
 */
export const Deck: React.FC<{ switchAt: number[]; cards: React.ReactNode[]; width: number }> = ({ switchAt, cards, width }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "relative", width }}>
      {cards.map((card, i) => {
        // continuous "position in stack": 0 = front, 1,2.. behind, negative = gone forward
        let pos = i;
        for (let k = 1; k < switchAt.length; k++) pos -= ramp(frame, switchAt[k], 16, EASE_IO);
        const gone = Math.max(0, -pos); // 0..1 as it leaves
        const depth = Math.max(0, pos);
        const scale = 1 - depth * 0.07 + gone * 0.08;
        const y = -depth * 58 + gone * 140;
        const opacity = depth > 2.5 ? 0 : (1 - depth * 0.28) * (1 - gone);
        return (
          <div
            key={i}
            style={{
              position: i === 0 ? "relative" : "absolute",
              left: 0,
              top: 0,
              width,
              zIndex: 10 - Math.round(depth * 2),
              transform: `translateY(${y}px) scale(${scale}) rotate(${gone * -6}deg)`,
              transformOrigin: "50% 0%",
              opacity,
              filter: `blur(${depth * 2.5 + gone * 10}px) brightness(${1 - depth * 0.35})`,
            }}
          >
            {card}
          </div>
        );
      })}
    </div>
  );
};

/** Prompt bar whose rim is a rotating copper/red/white gradient with bloom. */
export const GlowPrompt: React.FC<{ text: string; at: number; cps?: number; width?: number }> = ({ text, at, cps = 22, width = 1300 }) => {
  const frame = useCurrentFrame();
  const n = Math.max(0, Math.min(text.length, Math.floor(((frame - at) / 30) * cps)));
  const angle = frame * 3;
  const caretOn = Math.floor(frame / 15) % 2 === 0 || n < text.length;
  return (
    <div style={{ position: "relative", width }}>
      <div
        style={{
          position: "absolute",
          inset: -14,
          borderRadius: 60,
          background: `conic-gradient(from ${angle}deg, ${B.copper}, ${B.red}, #ffffff, ${B.copperHi}, ${B.copper})`,
          filter: "blur(26px)",
          opacity: 0.55,
        }}
      />
      <div
        style={{
          position: "relative",
          borderRadius: 48,
          padding: 3,
          background: `conic-gradient(from ${angle}deg, ${B.copperHi}, ${B.red}, #ffffff, ${B.copper}, ${B.copperHi})`,
        }}
      >
        <div style={{ borderRadius: 45, background: "#120d0a", padding: "34px 44px 26px" }}>
          <div style={{ fontFamily: sans, fontSize: 54, fontWeight: 700, color: B.white, minHeight: 66, letterSpacing: -1 }}>
            {text.slice(0, n)}
            <span style={{ display: "inline-block", width: 4, height: 54, marginLeft: 4, verticalAlign: -8, background: B.copperHi, opacity: caretOn ? 1 : 0 }} />
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 22 }}>
            <span style={{ fontFamily: mono, fontSize: 26, fontWeight: 500, color: B.greyDim }}>✦ Prompt</span>
            <span
              style={{
                width: 64,
                height: 64,
                borderRadius: 32,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: `linear-gradient(180deg, ${B.copperHi}, ${B.copper})`,
                boxShadow: `0 0 24px ${B.copperGlow}`,
                color: "#1d0e05",
                fontSize: 34,
                fontWeight: 800,
                fontFamily: sans,
              }}
            >
              ↑
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

/** Glowing focus box that snaps onto a target rect (x,y,w,h) and pulses. */
export const FocusBox: React.FC<{ at: number; rect: [number, number, number, number]; tone?: Tone }> = ({ at, rect, tone = "copper" }) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, at, 10);
  if (p <= 0) return null;
  const [x, y, w, h] = rect;
  const grow = (1 - p) * 30;
  const r = RIM[tone];
  return (
    <div
      style={{
        position: "absolute",
        left: x - grow,
        top: y - grow,
        width: w + grow * 2,
        height: h + grow * 2,
        borderRadius: 16,
        border: `3.5px solid ${r.a}`,
        boxShadow: `0 0 ${20 + Math.sin(frame / 6) * 8}px ${r.glow}, inset 0 0 18px ${r.glow}`,
        opacity: p,
        pointerEvents: "none",
      }}
    />
  );
};

export const useOut = (duration: number, len = 9): React.CSSProperties => {
  const frame = useCurrentFrame();
  const p = ramp(frame, duration - len, len, Easing.in(Easing.cubic));
  return { opacity: 1 - p, filter: `blur(${p * 14}px)`, transform: `scale(${1 + p * 0.04})` };
};
