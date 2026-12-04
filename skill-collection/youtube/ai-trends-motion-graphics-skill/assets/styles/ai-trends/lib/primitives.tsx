import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { C, fontFamily } from "./theme";

// ---------- motion helpers ----------

export const useEnter = (delay = 0, damping = 16, mass = 0.7) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping, mass } });
};

/** Scale + blur + fade pop-in, the signature entrance of the Demo video. */
export const PopIn: React.FC<{
  delay?: number;
  from?: number;
  y?: number;
  x?: number;
  blur?: number;
  rotate?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ delay = 0, from = 0.6, y = 0, x = 0, blur = 18, rotate = 0, style, children }) => {
  const p = useEnter(delay);
  const frame = useCurrentFrame();
  const opacity = interpolate(frame - delay, [0, 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        transform: `translate(${(1 - p) * x}px, ${(1 - p) * y}px) scale(${from + (1 - from) * p}) rotate(${(1 - p) * rotate}deg)`,
        filter: `blur(${(1 - p) * blur}px)`,
        opacity,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Characters reveal left→right, each sliding up out of a blur. */
export const BlurText: React.FC<{
  text: string;
  delay?: number;
  speed?: number; // frames per char
  style?: React.CSSProperties;
}> = ({ text, delay = 0, speed = 1.2, style }) => {
  const frame = useCurrentFrame();
  return (
    <span style={{ display: "inline-block", whiteSpace: "pre", ...style }}>
      {text.split("").map((ch, i) => {
        const t = frame - delay - i * speed;
        const p = interpolate(t, [0, 9], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        });
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: p,
              filter: `blur(${(1 - p) * 10}px)`,
              transform: `translateY(${(1 - p) * 14}px)`,
            }}
          >
            {ch}
          </span>
        );
      })}
    </span>
  );
};

/** Exit: blur + fade + slight scale, applied near the end of a scene. */
export const useExit = (duration: number, len = 8) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [duration - len, duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });
  return {
    opacity: 1 - p,
    filter: `blur(${p * 16}px)`,
    transform: `scale(${1 + p * 0.06})`,
  } as React.CSSProperties;
};

/** Slow camera push-in used on every MG scene. */
export const Drift: React.FC<{ amount?: number; children: React.ReactNode }> = ({
  amount = 0.06,
  children,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const s = 1 + interpolate(frame, [0, durationInFrames], [0, amount]);
  return <AbsoluteFill style={{ transform: `scale(${s})` }}>{children}</AbsoluteFill>;
};

// ---------- backgrounds ----------

// Dot grid on warm black, lit by brand copper light (brand rule: dark always carries copper).
export const DarkBg: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: C.bg,
      backgroundImage:
        "radial-gradient(rgba(255,230,210,0.05) 1.2px, transparent 1.2px), radial-gradient(ellipse 60% 55% at 85% 100%, rgba(200,86,34,0.38), transparent 70%), radial-gradient(ellipse 45% 45% at 5% 0%, rgba(150,58,22,0.28), transparent 70%)",
      backgroundSize: "26px 26px, 100% 100%, 100% 100%",
    }}
  />
);

export const LightBg: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: C.bgLight,
      backgroundImage:
        "linear-gradient(rgba(0,0,0,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.035) 1px, transparent 1px)",
      backgroundSize: "44px 44px",
    }}
  />
);

// ---------- surfaces ----------

export const GlassCard: React.FC<{
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ style, children }) => (
  <div
    style={{
      background: "linear-gradient(180deg, rgba(58,43,33,0.95), rgba(30,22,17,0.95))",
      border: `2px solid ${C.cardBorder}`,
      borderRadius: 36,
      boxShadow: "0 40px 80px rgba(0,0,0,0.55), inset 0 2px 0 rgba(255,230,210,0.12), 0 0 40px rgba(224,122,69,0.15)",
      fontFamily,
      color: C.text,
      ...style,
    }}
  >
    {children}
  </div>
);

/** Glossy capsule. variant: red (accent), glass (outlined dark), green (positive - brand copper). */
export const Pill: React.FC<{
  variant?: "red" | "glass" | "green" | "light";
  size?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ variant = "glass", size = 30, style, children }) => {
  const base: React.CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    gap: size * 0.4,
    padding: `${size * 0.42}px ${size * 0.85}px`,
    borderRadius: 999,
    fontFamily,
    fontWeight: 700,
    fontSize: size,
    letterSpacing: -0.3,
    whiteSpace: "nowrap",
  };
  const variants: Record<string, React.CSSProperties> = {
    red: {
      color: "#fff",
      background: `linear-gradient(180deg, #f2475d 0%, ${C.red} 45%, ${C.redDeep} 100%)`,
      boxShadow:
        "0 14px 34px rgba(227,38,63,0.45), inset 0 2px 0 rgba(255,255,255,0.35), inset 0 -2px 0 rgba(0,0,0,0.2)",
    },
    green: {
      color: "#fff",
      background: "linear-gradient(180deg, #f6ad7d 0%, #e07a45 50%, #a9461d 100%)",
      boxShadow:
        "0 14px 34px rgba(224,122,69,0.45), inset 0 2px 0 rgba(255,255,255,0.35)",
    },
    glass: {
      color: "#fff",
      background: "linear-gradient(180deg, rgba(70,70,76,0.9), rgba(28,28,32,0.95))",
      border: "2px solid rgba(255,255,255,0.28)",
      boxShadow: "0 10px 28px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.25)",
    },
    light: {
      color: "#fff",
      background: "linear-gradient(180deg, #2b2b2f, #121214)",
      boxShadow: "0 14px 30px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.2)",
    },
  };
  return <div style={{ ...base, ...variants[variant], ...style }}>{children}</div>;
};

/** Rounded app tile like the Blender / Claude icons in the Demo. */
export const AppTile: React.FC<{
  size?: number;
  light?: boolean;
  bg?: string;
  children: React.ReactNode;
}> = ({ size = 220, light, bg, children }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size * 0.26,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background:
        bg ??
        (light
          ? "linear-gradient(180deg,#ffffff,#f0efec)"
          : "linear-gradient(180deg,#2e2e33,#18181b)"),
      border: light ? "1.5px solid rgba(0,0,0,0.06)" : "1.5px solid rgba(255,255,255,0.1)",
      boxShadow: light
        ? "0 26px 50px rgba(0,0,0,0.14)"
        : "0 30px 60px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.12)",
    }}
  >
    {children}
  </div>
);

/** Official DreamFace app icon (public/dreamface-icon.png, white corners clipped by the radius). */
export const DreamFaceIcon: React.FC<{ size?: number; style?: React.CSSProperties }> = ({ size = 92, style }) => (
  <Img
    src={staticFile("dreamface-icon.png")}
    style={{ width: size, height: size, borderRadius: size * 0.24, display: "block", ...style }}
  />
);

/** Radiating red strokes around a point (the "NOT ANYMORE" burst). */
export const Burst: React.FC<{
  delay?: number;
  count?: number;
  inner?: number;
  outer?: number;
  color?: string;
}> = ({ delay = 0, count = 16, inner = 260, outer = 420, color = C.red }) => {
  const frame = useCurrentFrame();
  const t = frame - delay;
  const grow = interpolate(t, [0, 7], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const fade = interpolate(t, [10, 22], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  if (t < 0) return null;
  return (
    <svg
      width={outer * 2 + 40}
      height={outer * 2 + 40}
      viewBox={`${-outer - 20} ${-outer - 20} ${outer * 2 + 40} ${outer * 2 + 40}`}
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        transform: "translate(-50%,-50%)",
        opacity: fade,
        overflow: "visible",
      }}
    >
      {new Array(count).fill(0).map((_, i) => {
        const a = (i / count) * Math.PI * 2 + (i % 2) * 0.12;
        const r1 = inner + (i % 3) * 18;
        const r2 = r1 + (outer - inner) * (0.45 + (i % 2) * 0.25) * grow;
        return (
          <line
            key={i}
            x1={Math.cos(a) * r1}
            y1={Math.sin(a) * r1}
            x2={Math.cos(a) * r2}
            y2={Math.sin(a) * r2}
            stroke={color}
            strokeWidth={5}
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
};

/** Full-frame red flash wipe used between A-roll and MG scenes. */
export const RedFlash: React.FC<{ at: number; len?: number }> = ({ at, len = 6 }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [at - 2, at, at + len], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  if (o <= 0) return null;
  return <AbsoluteFill style={{ backgroundColor: C.red, opacity: o }} />;
};

/** Mouse cursor arrow. */
export const Cursor: React.FC<{ x: number; y: number; scale?: number; clickAt?: number }> = ({
  x,
  y,
  scale = 1,
  clickAt,
}) => {
  const frame = useCurrentFrame();
  const press =
    clickAt === undefined
      ? 0
      : interpolate(frame - clickAt, [0, 3, 8], [0, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
  const ring =
    clickAt === undefined
      ? 0
      : interpolate(frame - clickAt, [0, 14], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `scale(${scale * (1 - press * 0.15)})`, transformOrigin: "0 0" }}>
      {clickAt !== undefined && frame >= clickAt && ring < 1 && (
        <div
          style={{
            position: "absolute",
            left: -30 * ring,
            top: -30 * ring,
            width: 60 * ring,
            height: 60 * ring,
            borderRadius: 999,
            border: "3px solid rgba(255,255,255,0.8)",
            opacity: 1 - ring,
          }}
        />
      )}
      <svg width="44" height="52" viewBox="0 0 22 26" style={{ filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.4))" }}>
        <path d="M2 1 L2 20 L7 15.5 L10.5 23.5 L13.8 22 L10.4 14.3 L17 14 Z" fill="#111" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    </div>
  );
};
