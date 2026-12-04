import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { B, mono, sans, serif } from "../../brand/brand";

// "Zinny Studio" motion language: everything sits on warm copper light behind smoked glass.
// Glossy glass frames with a peach rim and a sweeping light reflection, captions that mix
// bold Inter with one serif-italic word, chapter cards with a giant ghost word, warm flare cuts.

export const EASE = Easing.bezier(0.22, 1, 0.36, 1);

export const ramp = (frame: number, from: number, len: number, ease = EASE) =>
  interpolate(frame, [from, from + len], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });

/** Rise + unblur + scale-up entrance. */
export const Rise: React.FC<{ at?: number; len?: number; y?: number; from?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({
  at = 0,
  len = 16,
  y = 30,
  from = 0.92,
  style,
  children,
}) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, at, len);
  return (
    <div
      style={{
        opacity: p,
        filter: `blur(${(1 - p) * 14}px)`,
        transform: `translateY(${(1 - p) * y}px) scale(${from + (1 - from) * p})`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const useFadeOut = (duration: number, len = 9): React.CSSProperties => {
  const frame = useCurrentFrame();
  const p = ramp(frame, duration - len, len, Easing.in(Easing.cubic));
  return { opacity: 1 - p, filter: `blur(${p * 16}px)` };
};

/**
 * Copper stage: black on the left melting into rust/copper on the right, wide soft light beams
 * and thin bright diagonal streaks drifting slowly (the look of the user's brand reference image).
 */
export const CopperStage: React.FC = () => {
  const frame = useCurrentFrame();
  const d = frame * 0.12; // slow drift in %
  const streak = (pos: number, w: number, a: number) =>
    `linear-gradient(118deg, transparent ${pos - w}%, rgba(255,150,90,${a}) ${pos}%, transparent ${pos + w}%)`;
  return (
    <AbsoluteFill style={{ backgroundColor: B.black }}>
      <AbsoluteFill
        style={{
          background: `linear-gradient(100deg, #0b0705 0%, #1c0f08 30%, #4a1e0c 62%, #8a3712 85%, #a8461a 100%)`,
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 70% at 78% 35%, rgba(230,120,60,0.35), transparent 70%)" }} />
      {/* wide soft beams */}
      <AbsoluteFill style={{ background: streak(48 + (d % 30), 14, 0.16), mixBlendMode: "screen" }} />
      <AbsoluteFill style={{ background: streak(78 + ((d * 0.7) % 20), 9, 0.2), mixBlendMode: "screen" }} />
      {/* thin bright streaks */}
      <AbsoluteFill style={{ background: streak(60 + ((d * 1.3) % 35), 0.6, 0.85), mixBlendMode: "screen" }} />
      <AbsoluteFill style={{ background: streak(88 + ((d * 0.9) % 15), 0.4, 0.7), mixBlendMode: "screen" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 120% 100% at 40% 50%, transparent 55%, rgba(0,0,0,0.5) 100%)" }} />
    </AbsoluteFill>
  );
};

/** Light reflection band sweeping across glass. */
const Sheen: React.FC<{ speed?: number; offset?: number; strength?: number }> = ({ speed = 0.5, offset = 0, strength = 0.32 }) => {
  const frame = useCurrentFrame();
  const x = ((frame * speed + offset) % 160) - 30;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        background: `linear-gradient(100deg, transparent ${x - 9}%, rgba(255,232,210,${strength * 0.5}) ${x - 3}%, rgba(255,245,235,${strength}) ${x}%, rgba(255,232,210,${strength * 0.5}) ${x + 3}%, transparent ${x + 9}%)`,
        mixBlendMode: "screen",
      }}
    />
  );
};

/** Smoked glass panel with a bright peach rim, copper glow and a moving reflection. */
export const GlassFrame: React.FC<{ radius?: number; pad?: number | string; style?: React.CSSProperties; sheen?: number; children: React.ReactNode }> = ({
  radius = 30,
  pad = 0,
  style,
  sheen = 0,
  children,
}) => (
  <div
    style={{
      position: "relative",
      borderRadius: radius,
      padding: 2.5,
      background: "linear-gradient(150deg, rgba(255,214,186,0.95), rgba(224,122,69,0.75) 40%, rgba(255,190,150,0.35) 70%, rgba(246,150,95,0.9))",
      boxShadow: "0 40px 90px rgba(0,0,0,0.55), 0 0 60px rgba(224,122,69,0.32)",
      ...style,
    }}
  >
    <div
      style={{
        position: "relative",
        overflow: "hidden",
        borderRadius: radius - 2,
        padding: pad,
        background: "linear-gradient(165deg, rgba(70,46,32,0.82), rgba(30,20,14,0.88) 55%, rgba(22,15,11,0.92))",
        boxShadow: "inset 0 2px 0 rgba(255,230,210,0.25)",
        fontFamily: sans,
        color: B.white,
      }}
    >
      <div style={{ position: "relative" }}>{children}</div>
      <Sheen offset={sheen} />
    </div>
  </div>
);

/** Text where *wrapped* words render in the accent serif italic: "Head over to *DreamFace*". */
export const Mix: React.FC<{ text: string; size: number; accent?: string; weight?: number; style?: React.CSSProperties }> = ({
  text,
  size,
  accent = B.copperHi,
  weight = 700,
  style,
}) => (
  <span style={{ fontFamily: sans, fontSize: size, fontWeight: weight, letterSpacing: -size * 0.02, color: B.white, whiteSpace: "nowrap", ...style }}>
    {text.split(/(\*[^*]+\*)/).map((part, i) =>
      part.startsWith("*") ? (
        <span key={i} style={{ fontFamily: serif, fontStyle: "italic", fontWeight: 400, fontSize: size * 1.12, letterSpacing: 0, color: accent }}>
          {part.slice(1, -1)}
        </span>
      ) : (
        <span key={i}>{part}</span>
      ),
    )}
  </span>
);

/** Small glass capsule caption with an optional icon. */
export const Chip: React.FC<{ icon?: React.ReactNode; size?: number; children: React.ReactNode }> = ({ icon, size = 40, children }) => (
  <GlassFrame radius={999} pad={`${size * 0.38}px ${size * 0.75}px`} sheen={40}>
    <div style={{ display: "flex", alignItems: "center", gap: size * 0.4 }}>
      {icon}
      {children}
    </div>
  </GlassFrame>
);

/** Two-line chip: tiny mono kicker + mixed headline (lower-left over the presenter). */
export const KickerChip: React.FC<{ kicker: string; text: string; size?: number }> = ({ kicker, text, size = 48 }) => (
  <GlassFrame radius={24} pad={`${size * 0.34}px ${size * 0.6}px ${size * 0.4}px`} sheen={80}>
    <div style={{ fontFamily: mono, fontSize: 24, fontWeight: 500, letterSpacing: 3, color: B.greyDim, textTransform: "uppercase" }}>{kicker}</div>
    <div style={{ marginTop: 4 }}>
      <Mix text={text} size={size} />
    </div>
  </GlassFrame>
);

/** Giant low-opacity word behind a title (chapter cards, "PERFECT FOR"). */
export const GhostWord: React.FC<{ text: string; at?: number; size?: number }> = ({ text, at = 0, size = 300 }) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, at, 24);
  return (
    <div
      style={{
        fontFamily: sans,
        fontWeight: 800,
        fontSize: size,
        letterSpacing: -size * 0.03,
        textTransform: "uppercase",
        color: "rgba(255,220,195,0.13)",
        whiteSpace: "nowrap",
        opacity: p,
        transform: `scale(${1.08 - 0.08 * p}) translateX(${(frame - at) * -0.4}px)`,
        filter: `blur(${(1 - p) * 10}px)`,
      }}
    >
      {text}
    </div>
  );
};

/** Warm light flare used as a cut: bright copper bloom that fades out. */
export const Flare: React.FC<{ at: number; len?: number }> = ({ at, len = 12 }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [at - 3, at, at + len], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (o <= 0) return null;
  return (
    <AbsoluteFill
      style={{
        opacity: o,
        background: "radial-gradient(ellipse 80% 90% at 70% 30%, rgba(255,236,215,1), rgba(240,160,100,0.9) 35%, rgba(150,70,30,0.7) 70%, rgba(40,20,10,0.5))",
      }}
    />
  );
};

/** Circular picture-in-picture with a glowing copper ring. */
export const PipCircle: React.FC<{ size?: number; children: React.ReactNode }> = ({ size = 220, children }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: "50%",
      padding: 5,
      background: "conic-gradient(from 200deg, #ffd9bd, #e07a45, #7a2f10, #f3a06f, #ffd9bd)",
      boxShadow: "0 0 40px rgba(240,140,80,0.6), 0 20px 50px rgba(0,0,0,0.5)",
    }}
  >
    <div style={{ width: "100%", height: "100%", borderRadius: "50%", overflow: "hidden" }}>{children}</div>
  </div>
);

export const DreamFaceLogo: React.FC<{ size?: number }> = ({ size = 56 }) => (
  <Img src={staticFile("dreamface-icon.png")} style={{ width: size, height: size, borderRadius: size * 0.24, display: "block" }} />
);
