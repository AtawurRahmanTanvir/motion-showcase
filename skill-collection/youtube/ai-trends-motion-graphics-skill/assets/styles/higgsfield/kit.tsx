import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, useCurrentFrame } from "remotion";
import { B, sans } from "../../brand/brand";
import { Icon } from "../../brand/icons";

// "Higgsfield" motion language (from the Higgsfield "faceless channel" tutorial): calm dark
// spotlight stage, frosted-glass node cards joined by thin elbow wires that draw themselves,
// tiny caps satellite tags on hairline leaders, heavy wide caps headlines that resolve from
// blur, glass pills with one accent pill on the presenter, big italic lockups over the desk,
// caps text placed in the room in 3D, kinetic caps that swing in on X, numbered tiles that
// collect at the bottom, glass waveform cards, a 3D cover-flow of media cards.
// Everything moves with blur: things arrive out of focus and leave with a motion smear.
// Colours/fonts from the brand kit: the reference's electric blue accent becomes copper.

export const EASE = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_IO = Easing.bezier(0.65, 0, 0.35, 1);

export const ramp = (frame: number, from: number, len: number, ease = EASE) =>
  interpolate(frame, [from, from + len], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

/** Glass tokens (warm-neutral, brand). */
export const G = {
  fill: "linear-gradient(165deg, rgba(64,52,44,0.82), rgba(24,19,16,0.9) 60%)",
  pill: "linear-gradient(180deg, rgba(58,48,41,0.86), rgba(26,21,18,0.9))",
  rim: "rgba(255,232,214,0.30)",
  rimHi: "rgba(255,242,232,0.62)",
  wire: "rgba(255,230,212,0.55)",
  hairline: "rgba(255,230,212,0.38)",
  accent: `linear-gradient(180deg, ${B.copperHi}, ${B.copper} 70%)`,
  accentText: `linear-gradient(180deg, #ffd2b0 0%, ${B.copperHi} 38%, ${B.copper} 100%)`,
};

/** Heavy caps: Inter 900, tight tracking, stretched a little wider like the reference's display face. */
export const capsStyle = (size: number, weight = 900): React.CSSProperties => ({
  fontFamily: sans,
  fontWeight: weight,
  fontSize: size,
  letterSpacing: "-0.03em",
  textTransform: "uppercase",
  lineHeight: 1.02,
  color: B.white,
});

/** "*word*" → copper accent span. */
export const Accent: React.FC<{ text: string; color?: string }> = ({ text, color = B.copperHi }) => (
  <>
    {text.split(/(\*[^*]+\*)/).map((p, i) =>
      p.startsWith("*") ? (
        <span key={i} style={{ color }}>
          {p.slice(1, -1)}
        </span>
      ) : (
        <React.Fragment key={i}>{p}</React.Fragment>
      ),
    )}
  </>
);

/** Fade in at the start of a Sequence and out at its end. */
export const useInOut = (duration: number, inLen = 10, outLen = 10) => {
  const f = useCurrentFrame();
  return ramp(f, 0, inLen) * (1 - ramp(f, duration - outLen, outLen, EASE_IO));
};

/** Near-black stage with a slow drifting spotlight (grey-warm) and a copper pool, heavy vignette. */
export const SpotStage: React.FC<{ x?: number; y?: number; copper?: number }> = ({ x = 30, y = 38, copper = 1 }) => {
  const f = useCurrentFrame();
  const dx = Math.sin(f / 70) * 5;
  const dy = Math.cos(f / 90) * 4;
  return (
    <AbsoluteFill style={{ backgroundColor: "#0b0807" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 38% 52% at ${x + dx}% ${y + dy}%, rgba(170,146,132,0.36), rgba(90,72,62,0.14) 55%, transparent 75%),
            radial-gradient(ellipse 40% 45% at ${84 - dx}% ${78 - dy}%, rgba(224,122,69,${0.3 * copper}), transparent 72%),
            radial-gradient(ellipse 30% 30% at 92% 8%, rgba(150,120,104,0.16), transparent 70%)`,
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 80% at 50% 50%, transparent 55%, rgba(0,0,0,0.65))" }} />
    </AbsoluteFill>
  );
};

/** Arrive out of focus (blur + drift + slight scale), optionally leave with a motion smear. */
export const BlurIn: React.FC<{
  at?: number;
  len?: number;
  blur?: number;
  dx?: number;
  dy?: number;
  scale?: number;
  outAt?: number;
  outLen?: number;
  smearX?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ at = 0, len = 14, blur = 16, dx = 0, dy = 16, scale = 0.97, outAt, outLen = 9, smearX = 60, style, children }) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, len);
  const q = outAt === undefined ? 0 : ramp(f, outAt, outLen, EASE_IO);
  return (
    <div
      style={{
        opacity: Math.min(1, p * 1.4) * (1 - q),
        filter: `blur(${blur * (1 - p) + 14 * q}px)`,
        transform: `translate(${dx * (1 - p) + smearX * q}px, ${dy * (1 - p)}px) scale(${scale + (1 - scale) * p})`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Heavy wide caps headline, word by word from blur. */
export const Headline: React.FC<{
  text: string;
  at?: number;
  size?: number;
  stagger?: number;
  outAt?: number;
  align?: "center" | "left";
  style?: React.CSSProperties;
}> = ({ text, at = 0, size = 72, stagger = 3, outAt, align = "center", style }) => {
  const words = text.split(" ");
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: align === "center" ? "center" : "flex-start",
        gap: `0 ${size * 0.26}px`,
        transform: "scaleX(1.08)",
        transformOrigin: align === "center" ? "50% 50%" : "0% 50%",
        ...capsStyle(size),
        ...style,
      }}
    >
      {words.map((w, i) => (
        <BlurIn key={i} at={at + i * stagger} len={14} dx={-18} dy={0} blur={18} outAt={outAt} smearX={40}>
          <Accent text={w} />
        </BlurIn>
      ))}
    </div>
  );
};

/** Small outlined pill tag ("STEP 01"). */
export const StepTag: React.FC<{ text: string; at?: number }> = ({ text, at = 0 }) => (
  <BlurIn at={at} dy={0} blur={10} scale={0.9}>
    <div
      style={{
        display: "inline-block",
        padding: "10px 26px",
        borderRadius: 999,
        border: `2px solid ${G.rimHi}`,
        background: "rgba(30,24,20,0.6)",
        fontFamily: sans,
        fontWeight: 600,
        fontSize: 30,
        letterSpacing: "0.04em",
        color: B.white,
      }}
    >
      {text}
    </div>
  </BlurIn>
);

/** Section card: step tag + two-line heavy caps title, centred on the stage. */
export const StepCard: React.FC<{ step: string; title: string; at?: number; outAt?: number }> = ({ step, title, at = 0, outAt }) => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 34 }}>
    <StepTag text={step} at={at} />
    <div style={{ maxWidth: 1200, textAlign: "center" }}>
      <Headline text={title} at={at + 8} size={78} outAt={outAt} />
    </div>
  </AbsoluteFill>
);

/** Frosted-glass node card: icon top-left, caps label bottom-left. */
export const GlassNode: React.FC<{
  x: number;
  y: number;
  w?: number;
  h?: number;
  icon?: React.ComponentProps<typeof Icon>["name"];
  label: string;
  at?: number;
  activeAt?: number;
}> = ({ x, y, w = 260, h = 210, icon, label, at = 0, activeAt }) => {
  const f = useCurrentFrame();
  const a = activeAt === undefined ? 0 : ramp(f, activeAt, 12);
  const lab = ramp(f, at + 5, 14);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h }}>
      <BlurIn at={at} dy={10} blur={14} scale={0.88} style={{ width: "100%", height: "100%" }}>
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: 26,
            background: G.fill,
            border: `2px solid ${a > 0 ? `rgba(243,160,111,${0.3 + 0.6 * a})` : G.rim}`,
            boxShadow: `inset 0 2px 0 rgba(255,242,232,0.32), inset 0 0 30px rgba(255,220,196,0.05), 0 26px 60px rgba(0,0,0,0.6)${
              a > 0 ? `, 0 0 ${50 * a}px rgba(224,122,69,${0.5 * a})` : ""
            }`,
            padding: "26px 26px 24px",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          {icon ? <Icon name={icon} size={44} color={a > 0.5 ? B.copperHi : B.white} stroke={1.9} /> : <div />}
          <div
            style={{
              ...capsStyle(34, 700),
              letterSpacing: "-0.01em",
              lineHeight: 1.05,
              whiteSpace: "pre-line",
              opacity: lab,
              filter: `blur(${6 * (1 - lab)}px)`,
              color: a > 0.5 ? B.white : B.white,
            }}
          >
            {label}
          </div>
        </div>
      </BlurIn>
    </div>
  );
};

/** Elbow path (horizontal → vertical → horizontal) with rounded corners. */
export const elbow = (x1: number, y1: number, x2: number, y2: number, r0 = 20) => {
  if (Math.abs(y2 - y1) < 1) return `M ${x1} ${y1} H ${x2}`;
  const mx = (x1 + x2) / 2;
  const sx = Math.sign(x2 - x1) || 1;
  const sy = Math.sign(y2 - y1);
  const r = Math.min(r0, Math.abs(y2 - y1) / 2, Math.abs(mx - x1));
  return `M ${x1} ${y1} H ${mx - sx * r} Q ${mx} ${y1} ${mx} ${y1 + sy * r} V ${y2 - sy * r} Q ${mx} ${y2} ${mx + sx * r} ${y2} H ${x2}`;
};

/** Thin wire that draws itself, with a travelling light pulse and end dots. Lives in a full-frame SVG. */
export const Wire: React.FC<{ d: string; at?: number; len?: number; end?: [number, number]; start?: [number, number]; dashed?: boolean }> = ({
  d,
  at = 0,
  len = 16,
  end,
  start,
  dashed,
}) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, len, EASE_IO);
  const pulse = ((f - at - len) / 45) % 1.4;
  return (
    <g>
      <path
        d={d}
        pathLength={1}
        fill="none"
        stroke={G.wire}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeDasharray={dashed ? "0.012 0.018" : "1 1"}
        strokeDashoffset={dashed ? 0 : 1 - p}
        opacity={dashed ? p : 1}
      />
      {p >= 1 && pulse >= 0 && pulse <= 1 && (
        <path
          d={d}
          pathLength={1}
          fill="none"
          stroke={B.copperHi}
          strokeWidth={3}
          strokeLinecap="round"
          strokeDasharray="0.08 1.2"
          strokeDashoffset={-pulse * 1.1 + 0.08}
          style={{ filter: "drop-shadow(0 0 6px rgba(243,160,111,0.9))" }}
        />
      )}
      {start && <circle cx={start[0]} cy={start[1]} r={4.5} fill={B.white} opacity={p > 0 ? 0.9 : 0} />}
      {end && <circle cx={end[0]} cy={end[1]} r={4.5} fill={B.white} opacity={ramp(f, at + len - 3, 5)} />}
    </g>
  );
};

/** Tiny caps tag on a hairline leader from an anchor point (the mind-map satellites). */
export const Satellite: React.FC<{ ax: number; ay: number; lx: number; ly: number; text: string; at?: number }> = ({ ax, ay, lx, ly, text, at = 0 }) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, 12, EASE_IO);
  const t = ramp(f, at + 6, 12);
  const above = ly < ay;
  const ty = ly + (above ? -8 : 8);
  return (
    <>
      <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
        <path
          d={`M ${ax} ${ay} Q ${ax} ${(ay + ly) / 2} ${lx} ${ly}`}
          pathLength={1}
          fill="none"
          stroke={G.hairline}
          strokeWidth={1.6}
          strokeDasharray="1 1"
          strokeDashoffset={1 - p}
        />
        <circle cx={ax} cy={ay} r={3.5} fill={B.white} opacity={p > 0 ? 0.85 : 0} />
      </svg>
      <div
        style={{
          position: "absolute",
          left: lx,
          top: ty,
          transform: `translate(-50%, ${above ? "-100%" : "0"})`,
          fontFamily: sans,
          fontWeight: 700,
          fontSize: 21,
          letterSpacing: "0.06em",
          textTransform: "uppercase",
          color: B.greyDim,
          whiteSpace: "nowrap",
          opacity: t,
          filter: `blur(${5 * (1 - t)}px)`,
        }}
      >
        {text}
      </div>
    </>
  );
};

/** Slow camera over a canvas: keyframes {f, x, y, s} (translate px / scale), eased between. */
export const Camera: React.FC<{ keys: { f: number; x: number; y: number; s: number }[]; children: React.ReactNode }> = ({ keys, children }) => {
  const f = useCurrentFrame();
  const fs = keys.map((k) => k.f);
  const v = (sel: (k: (typeof keys)[number]) => number) =>
    keys.length === 1 ? sel(keys[0]) : interpolate(f, fs, keys.map(sel), { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_IO });
  return (
    <AbsoluteFill style={{ transform: `translate(${v((k) => k.x)}px, ${v((k) => k.y)}px) scale(${v((k) => k.s)})`, transformOrigin: "50% 50%" }}>
      {children}
    </AbsoluteFill>
  );
};

/** Glass pill (or the one accent pill) used over the presenter. */
export const GlassPill: React.FC<{ text: string; accent?: boolean; size?: number }> = ({ text, accent, size = 36 }) => (
  <div
    style={{
      padding: `${size * 0.36}px ${size * 0.8}px`,
      borderRadius: 999,
      background: accent ? G.accent : G.pill,
      border: `2px solid ${accent ? "rgba(255,214,186,0.85)" : G.rimHi}`,
      boxShadow: accent
        ? `0 0 34px ${B.copperGlow}, inset 0 2px 0 rgba(255,240,228,0.45), 0 14px 30px rgba(0,0,0,0.45)`
        : "inset 0 2px 0 rgba(255,242,232,0.3), 0 14px 30px rgba(0,0,0,0.5)",
      fontFamily: sans,
      fontWeight: accent ? 800 : 600,
      fontSize: size,
      letterSpacing: "0.01em",
      textTransform: "uppercase",
      color: B.white,
      whiteSpace: "nowrap",
      textShadow: accent ? "0 1px 6px rgba(120,40,10,0.5)" : "0 1px 8px rgba(0,0,0,0.6)",
    }}
  >
    {text}
  </div>
);

/** Row or stack of pills joined by small operators ("≈", "=", "&"), each arriving on its word. */
export const PillChain: React.FC<{
  items: { text: string; at: number; accent?: boolean }[];
  ops?: string[];
  dir?: "row" | "column";
  size?: number;
  outAt?: number;
  style?: React.CSSProperties;
}> = ({ items, ops = [], dir = "row", size = 36, outAt, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: "flex", flexDirection: dir, alignItems: "center", gap: dir === "row" ? 16 : 6, ...style }}>
      {items.map((it, i) => (
        <React.Fragment key={i}>
          {i > 0 && (
            <div
              style={{
                fontFamily: sans,
                fontWeight: 700,
                fontSize: size * (dir === "row" ? 0.8 : 0.6),
                textTransform: "uppercase",
                textShadow: "0 2px 8px rgba(0,0,0,0.7)",
                color: B.greyDim,
                opacity: ramp(f, it.at - 4, 8) * (outAt === undefined ? 1 : 1 - ramp(f, outAt, 8)),
                lineHeight: 1,
              }}
            >
              {ops[i - 1] ?? "≈"}
            </div>
          )}
          <BlurIn at={it.at} dx={dir === "row" ? -40 : 0} dy={dir === "row" ? 0 : 14} blur={14} scale={0.9} outAt={outAt} smearX={dir === "row" ? 50 : 0}>
            <GlassPill text={it.text} accent={it.accent} size={size} />
          </BlurIn>
        </React.Fragment>
      ))}
    </div>
  );
};

/** Two-line lockup over the desk: small heavy caps + giant italic copper caps sliding in with a smear. */
export const Lockup: React.FC<{ small: string; big: string; at?: number; outAt?: number; bottom?: number; size?: number; shiftX?: number }> = ({
  small,
  big,
  at = 0,
  outAt,
  bottom = 110,
  size = 132,
  shiftX = 0,
}) => {
  const f = useCurrentFrame();
  const p = ramp(f, at + 4, 13);
  const q = outAt === undefined ? 0 : ramp(f, outAt, 9, EASE_IO);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: bottom, transform: `translateX(${shiftX}px)` }}>
      {/* soft shade so the lockup reads over busy footage (desk, hoodie prints) */}
      <AbsoluteFill
        style={{
          left: -shiftX - 200,
          right: shiftX - 200,
          background: "linear-gradient(0deg, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.45) 30%, transparent 48%)",
          opacity: ramp(f, at, 10) * (1 - q),
        }}
      />
      <BlurIn at={at} dy={12} blur={10} outAt={outAt} smearX={0}>
        <div style={{ ...capsStyle(46), transform: "scaleX(1.08)", textShadow: "0 4px 18px rgba(0,0,0,0.7)", marginBottom: -6 }}>{small}</div>
      </BlurIn>
      <div
        style={{
          ...capsStyle(size, 900),
          fontStyle: "italic",
          letterSpacing: "-0.035em",
          background: G.accentText,
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
          padding: "0 30px 10px",
          whiteSpace: "nowrap",
          opacity: Math.min(1, p * 1.5) * (1 - q),
          transform: `translateX(${-260 * (1 - p) + 120 * q}px) skewX(${-8 * (1 - p)}deg) scaleX(${1.06 + 0.25 * (1 - p)})`,
          filter: `blur(${22 * (1 - p) + 16 * q}px) drop-shadow(0 6px 22px rgba(0,0,0,0.55)) drop-shadow(0 0 26px rgba(224,122,69,0.35))`,
        }}
      >
        {big}
      </div>
    </AbsoluteFill>
  );
};

/** Caps text placed in the room in 3D (turned towards the presenter), lines rising out of depth. */
export const RoomText: React.FC<{
  lines: string[];
  at: number[];
  x: number;
  y: number;
  size?: number;
  turn?: number;
  outAt?: number;
  children?: React.ReactNode;
}> = ({ lines, at, x, y, size = 66, turn = 20, outAt, children }) => {
  const f = useCurrentFrame();
  const q = outAt === undefined ? 0 : ramp(f, outAt, 9, EASE_IO);
  return (
    <div style={{ position: "absolute", left: x, top: y, perspective: 1100, opacity: 1 - q, filter: `blur(${12 * q}px)` }}>
      <div style={{ transform: `rotateY(${turn}deg) rotateX(4deg)`, transformOrigin: "0% 50%", transformStyle: "preserve-3d" }}>
        {lines.map((l, i) => {
          const p = ramp(f, at[i] ?? at[0], 14);
          return (
            <div
              key={i}
              style={{
                ...capsStyle(size),
                transform: `translateZ(${-260 * (1 - p)}px) translateY(${18 * (1 - p)}px) scaleX(1.08)`,
                transformOrigin: "0% 50%",
                opacity: Math.min(1, p * 1.5),
                filter: `blur(${14 * (1 - p)}px)`,
                textShadow: "0 6px 24px rgba(0,0,0,0.65), 0 2px 4px rgba(0,0,0,0.5)",
                whiteSpace: "nowrap",
              }}
            >
              <Accent text={l} />
            </div>
          );
        })}
        {children}
      </div>
    </div>
  );
};

/** Big caps that swing in on X (out of focus) and swing away; for full-frame list beats. */
export const KineticCaps: React.FC<{ lines: string[]; at: number; outAt?: number; size?: number; align?: "left" | "center" }> = ({
  lines,
  at,
  outAt,
  size = 104,
  align = "left",
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ perspective: 1200, textAlign: align }}>
      {lines.map((l, i) => {
        const p = ramp(f, at + i * 4, 16);
        const q = outAt === undefined ? 0 : ramp(f, outAt + i * 2, 12, EASE_IO);
        return (
          <div
            key={i}
            style={{
              ...capsStyle(size, 800),
              letterSpacing: "-0.01em",
              transform: `rotateX(${-75 * (1 - p) + 70 * q}deg) translateY(${30 * (1 - p) - 40 * q}px)`,
              transformOrigin: "50% 100%",
              opacity: Math.min(1, p * 1.4) * (1 - q),
              filter: `blur(${16 * (1 - p) + 14 * q}px)`,
            }}
          >
            <Accent text={l} />
          </div>
        );
      })}
    </div>
  );
};

/** Numbered glass tile (collects in a row at the bottom as list items are named). */
export const NumberTile: React.FC<{ n: number; label: string; at: number; w?: number }> = ({ n, label, at, w = 300 }) => (
  <BlurIn at={at} dy={24} blur={12} scale={0.92}>
    <div
      style={{
        width: w,
        height: 150,
        borderRadius: 22,
        background: G.fill,
        border: `2px solid ${G.rim}`,
        boxShadow: "inset 0 2px 0 rgba(255,242,232,0.3), 0 20px 44px rgba(0,0,0,0.55)",
        padding: "20px 22px",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div
        style={{
          width: 34,
          height: 34,
          borderRadius: 8,
          background: G.accent,
          boxShadow: `0 0 16px ${B.copperGlow}`,
          fontFamily: sans,
          fontWeight: 800,
          fontSize: 21,
          color: B.white,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {n}
      </div>
      <div style={{ ...capsStyle(27, 700), letterSpacing: "0", lineHeight: 1.08, whiteSpace: "pre-line" }}>{label}</div>
    </div>
  </BlurIn>
);

/** Glass card with a label and a live waveform; `hotAt` turns it copper and louder. */
export const WaveCard: React.FC<{ label: string; at?: number; hotAt?: number; w?: number }> = ({ label, at = 0, hotAt, w = 640 }) => {
  const f = useCurrentFrame();
  const hot = hotAt === undefined ? 0 : ramp(f, hotAt, 14);
  const H = 120;
  const pts: string[] = [];
  for (let i = 0; i <= 160; i++) {
    const u = i / 160;
    const env = Math.exp(-Math.pow((u - 0.5) / (0.2 + 0.06 * hot), 2));
    const v =
      (Math.sin(u * 38 + f * 0.35) * 0.55 + Math.sin(u * 71 - f * 0.22) * 0.3 + Math.sin(u * 13 + f * 0.12) * 0.15) * env * (0.35 + 0.65 * hot);
    pts.push(`${(u * (w - 80)).toFixed(1)},${(H / 2 + v * H * 0.46).toFixed(1)}`);
  }
  const poly = pts.join(" ");
  return (
    <BlurIn at={at} dy={16} blur={14} scale={0.92}>
      <div
        style={{
          width: w,
          borderRadius: 28,
          background: G.fill,
          border: `2px solid ${hot > 0 ? `rgba(243,160,111,${0.3 + 0.55 * hot})` : G.rimHi}`,
          boxShadow: `inset 0 2px 0 rgba(255,242,232,0.32), 0 26px 60px rgba(0,0,0,0.6)${hot > 0 ? `, 0 0 ${60 * hot}px rgba(224,122,69,${0.4 * hot})` : ""}`,
          padding: "26px 40px 22px",
          boxSizing: "border-box",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14, ...capsStyle(32, 700), letterSpacing: "0.01em" }}>
          <Icon name="mic" size={34} color={B.white} stroke={2} />
          {label}
        </div>
        <svg width={w - 80} height={H} style={{ display: "block", marginTop: 8, overflow: "visible" }}>
          <defs>
            <linearGradient id="wv" x1="0" x2="1">
              <stop offset="0" stopColor={hot > 0.5 ? B.copperDeep : "#6d645e"} stopOpacity={0.2} />
              <stop offset="0.5" stopColor={hot > 0.5 ? B.copperHi : "#e8e0da"} />
              <stop offset="1" stopColor={hot > 0.5 ? B.copperDeep : "#6d645e"} stopOpacity={0.2} />
            </linearGradient>
          </defs>
          <polyline points={poly} fill="none" stroke="url(#wv)" strokeWidth={3 + 2 * hot} style={{ filter: hot > 0.5 ? "drop-shadow(0 0 10px rgba(243,160,111,0.8))" : undefined }} />
        </svg>
      </div>
    </BlurIn>
  );
};

/** 3D cover-flow of media cards: `times[i]` = frame where card i is centred; caption swaps with blur. */
export const CoverFlow: React.FC<{ items: { src: string; label: string }[]; times: number[]; w?: number; h?: number }> = ({ items, times, w = 820, h = 470 }) => {
  const f = useCurrentFrame();
  const idx = times.length > 1 ? interpolate(f, times, times.map((_, i) => i), { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_IO }) : 0;
  const vel = Math.abs(
    (times.length > 1 ? interpolate(f + 1, times, times.map((_, i) => i), { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_IO }) : 0) - idx,
  );
  const cur = Math.round(idx);
  const capP = 1 - Math.min(1, Math.abs(idx - cur) * 2.5);
  return (
    <AbsoluteFill style={{ perspective: 1600, alignItems: "center", justifyContent: "center" }}>
      {items
        .map((it, i) => ({ it, i, d: i - idx }))
        .sort((a, b) => Math.abs(b.d) - Math.abs(a.d))
        .map(({ it, i, d }) => (
          <div
            key={i}
            style={{
              position: "absolute",
              width: w,
              height: h,
              top: `calc(50% - ${h / 2 + 40}px)`,
              left: `calc(50% - ${w / 2}px)`,
              borderRadius: 30,
              overflow: "hidden",
              border: `2px solid ${G.rimHi}`,
              boxShadow: "0 30px 70px rgba(0,0,0,0.65)",
              transform: `translateX(${d * 430}px) translateZ(${-Math.min(2.5, Math.abs(d)) * 260}px) rotateY(${-Math.max(-1.5, Math.min(1.5, d)) * 30}deg)`,
              filter: `blur(${Math.min(10, vel * 90) + Math.min(3, Math.abs(d) * 2)}px) brightness(${1 - Math.min(0.5, Math.abs(d) * 0.35)})`,
              opacity: Math.abs(d) > 2.6 ? 0 : 1,
            }}
          >
            <Img src={it.src} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        ))}
      <div
        style={{
          position: "absolute",
          top: `calc(50% + ${h / 2 - 10}px)`,
          ...capsStyle(40, 700),
          letterSpacing: "0.02em",
          opacity: capP,
          filter: `blur(${8 * (1 - capP)}px)`,
        }}
      >
        {items[Math.max(0, Math.min(items.length - 1, cur))].label}
      </div>
    </AbsoluteFill>
  );
};

/** Copper focus ring that draws around a number/row in a screen recording. */
export const FocusRing: React.FC<{ x: number; y: number; w: number; h: number; at: number; r?: number }> = ({ x, y, w, h, at, r = 18 }) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, 14, EASE_IO);
  return (
    <svg style={{ position: "absolute", left: x - 6, top: y - 6, overflow: "visible" }} width={w + 12} height={h + 12}>
      <rect
        x={3}
        y={3}
        width={w + 6}
        height={h + 6}
        rx={r}
        pathLength={1}
        fill="none"
        stroke={B.copperHi}
        strokeWidth={4}
        strokeDasharray="1 1"
        strokeDashoffset={1 - p}
        style={{ filter: "drop-shadow(0 0 10px rgba(243,160,111,0.85))" }}
      />
    </svg>
  );
};

/** Blur-dissolve cover: fades the stage in over the footage while everything is out of focus. */
export const StageIn: React.FC<{ duration: number; children: React.ReactNode; inLen?: number; outLen?: number }> = ({ duration, children, inLen = 9, outLen = 9 }) => {
  const f = useCurrentFrame();
  const p = ramp(f, 0, inLen, EASE_IO) * (1 - ramp(f, duration - outLen, outLen, EASE_IO));
  return <AbsoluteFill style={{ opacity: p, filter: `blur(${(1 - p) * 18}px)` }}>{children}</AbsoluteFill>;
};
