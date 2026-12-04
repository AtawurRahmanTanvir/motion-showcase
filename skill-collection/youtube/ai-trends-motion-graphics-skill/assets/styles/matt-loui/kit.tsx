import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { B, mono, sans } from "../../brand/brand";

// "Matt Loui" motion language: calm keynote-style UI, depth-of-field focus pulls,
// staggered rows, slow camera moves, one glowing active element at a time.

export const EASE = Easing.bezier(0.22, 1, 0.36, 1); // soft out-quint
export const EASE_IO = Easing.bezier(0.65, 0, 0.35, 1);

export const ramp = (frame: number, from: number, len: number, ease = EASE) =>
  interpolate(frame, [from, from + len], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });

/** Focus-pull entrance: blur 18→0, rise 24px, scale .97→1, fade. */
export const FocusIn: React.FC<{
  at?: number;
  len?: number;
  y?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ at = 0, len = 18, y = 24, style, children }) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, at, len);
  return (
    <div
      style={{
        opacity: p,
        filter: `blur(${(1 - p) * 18}px)`,
        transform: `translateY(${(1 - p) * y}px) scale(${0.97 + 0.03 * p})`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Depth of field for whatever is NOT the subject: 0 = in focus, 1 = pushed back. */
export const defocus = (d: number): React.CSSProperties => ({
  filter: `blur(${d * 5}px)`,
  opacity: 1 - d * 0.6,
  transition: "none",
});

/** Scene exit: soft blur-out over the last `len` frames. */
export const useBlurOut = (duration: number, len = 10): React.CSSProperties => {
  const frame = useCurrentFrame();
  const p = ramp(frame, duration - len, len, Easing.in(Easing.cubic));
  return { opacity: 1 - p, filter: `blur(${p * 20}px)`, transform: `scale(${1 - p * 0.03})` };
};

/** Camera: interpolate scale / x / y through keyframes [frame, scale, x, y]. */
export const Camera: React.FC<{ keys: [number, number, number, number][]; children: React.ReactNode }> = ({
  keys,
  children,
}) => {
  const frame = useCurrentFrame();
  const f = keys.map((k) => k[0]);
  const opt = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const, easing: EASE_IO };
  const s = interpolate(frame, f, keys.map((k) => k[1]), opt);
  const x = interpolate(frame, f, keys.map((k) => k[2]), opt);
  const y = interpolate(frame, f, keys.map((k) => k[3]), opt);
  return <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) scale(${s})` }}>{children}</AbsoluteFill>;
};

/**
 * Warm stage: dark base lit by copper light (brand reference image) - a hot copper wash on the
 * right, a floor glow, and a soft diagonal light beam drifting slowly, so black never reads flat.
 */
export const WarmStage: React.FC<{ glow?: number }> = ({ glow = 1 }) => {
  const frame = useCurrentFrame();
  const beam = 58 + Math.sin(frame / 70) * 6; // beam position drifts a little
  return (
    <AbsoluteFill style={{ backgroundColor: B.black }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 55% 75% at 100% 55%, rgba(200,86,34,${0.75 * glow}), rgba(120,45,15,${0.35 * glow}) 45%, transparent 75%),
            radial-gradient(ellipse 75% 40% at 45% 110%, rgba(190,80,32,${0.55 * glow}), transparent 70%),
            radial-gradient(ellipse 45% 50% at 8% 0%, rgba(110,42,16,${0.4 * glow}), transparent 70%)`,
        }}
      />
      {/* diagonal light beam */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(112deg, transparent ${beam - 9}%, rgba(255,190,150,${0.1 * glow}) ${beam - 3}%, rgba(255,225,200,${0.2 * glow}) ${beam}%, rgba(255,190,150,${0.08 * glow}) ${beam + 3}%, transparent ${beam + 10}%)`,
          mixBlendMode: "screen",
        }}
      />
      <AbsoluteFill
        style={{ background: "radial-gradient(ellipse 120% 95% at 50% 50%, transparent 60%, rgba(0,0,0,0.45) 100%)" }}
      />
    </AbsoluteFill>
  );
};

/** Small mono label with a copper dot: "● COST PER VIDEO". */
export const Label: React.FC<{ children: React.ReactNode; dot?: boolean; style?: React.CSSProperties }> = ({
  children,
  dot = true,
  style,
}) => (
  <div
    style={{
      fontFamily: mono,
      fontSize: 26,
      fontWeight: 500,
      letterSpacing: 3,
      textTransform: "uppercase",
      color: B.greyDim,
      display: "flex",
      alignItems: "center",
      gap: 14,
      ...style,
    }}
  >
    {dot && (
      <span style={{ width: 11, height: 11, borderRadius: 6, background: B.copper, boxShadow: `0 0 12px ${B.copper}` }} />
    )}
    {children}
  </div>
);

/**
 * Warm glass card: lit copper rim (always visible), soft inner highlight and a light streak
 * sweeping across. `active` brightens the rim and adds an outer glow for the element in focus.
 */
export const Card: React.FC<{ active?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({
  active = 0,
  style,
  children,
}) => {
  const frame = useCurrentFrame();
  const streak = interpolate(frame % 150, [0, 70], [-25, 125], { extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "relative",
        borderRadius: 32,
        background: `linear-gradient(140deg, rgba(255,205,170,${0.75 + active * 0.25}), rgba(224,122,69,${0.45 + active * 0.4}) 35%, rgba(255,214,186,0.18) 65%, rgba(246,150,95,${0.55 + active * 0.35}))`,
        boxShadow: `0 40px 90px rgba(0,0,0,0.5), 0 0 ${30 + active * 50}px rgba(224,122,69,${0.18 + active * 0.3})`,
        ...style,
        padding: 2, // the gradient rim; content padding goes on the inner panel
      }}
    >
      <div
        style={{
          position: "relative",
          overflow: "hidden",
          borderRadius: 30,
          height: "100%",
          background: `linear-gradient(160deg, rgba(64,46,35,0.96), rgba(38,29,23,0.96) 40%, rgba(28,21,16,0.97))`,
          boxShadow: "inset 0 2px 0 rgba(255,230,210,0.22)",
          fontFamily: sans,
          color: B.white,
          padding: style?.padding,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            background: `linear-gradient(105deg, transparent ${streak - 10}%, rgba(255,225,200,0.13) ${streak}%, transparent ${streak + 10}%)`,
          }}
        />
        <div style={{ position: "relative" }}>{children}</div>
      </div>
    </div>
  );
};

/** Glass capsule with copper rim and a travelling light streak (brand reference image). */
export const GlassCapsule: React.FC<{ streakAt?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({
  streakAt = 0,
  style,
  children,
}) => {
  const frame = useCurrentFrame();
  const s = interpolate((frame - streakAt) % 90, [0, 40], [-30, 130], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "relative",
        overflow: "hidden",
        borderRadius: 999,
        padding: "22px 44px",
        background: "linear-gradient(180deg, rgba(84,56,40,0.88), rgba(36,26,19,0.92))",
        border: "2.5px solid rgba(246,170,120,0.85)",
        boxShadow: "0 24px 60px rgba(0,0,0,0.5), inset 0 2px 0 rgba(255,225,205,0.3), 0 0 50px rgba(224,122,69,0.35)",
        backdropFilter: "blur(18px)",
        fontFamily: sans,
        color: B.white,
        ...style,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(100deg, transparent ${s - 12}%, rgba(255,226,205,0.22) ${s}%, transparent ${s + 12}%)`,
        }}
      />
      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 16 }}>{children}</div>
    </div>
  );
};

/** Progress bar with copper gradient fill and a glowing head. */
export const Bar: React.FC<{ value: number; tone?: "copper" | "red"; dim?: number }> = ({
  value,
  tone = "copper",
  dim = 0,
}) => {
  const c1 = tone === "red" ? "#8f1426" : B.copperDeep;
  const c2 = tone === "red" ? B.red : B.copper;
  const head = tone === "red" ? "#ff6b7d" : B.copperHi;
  return (
    <div style={{ position: "relative", height: 16, borderRadius: 9, background: "rgba(255,240,230,0.14)" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: `${value * 100}%`,
          borderRadius: 6,
          background: `linear-gradient(90deg, ${c1}, ${c2})`,
          boxShadow: `0 0 ${18 * (1 - dim)}px ${tone === "red" ? "rgba(227,38,63,0.5)" : B.copperGlow}`,
          opacity: 1 - dim * 0.5,
        }}
      />
      {value > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: `calc(${value * 100}% - 13px)`,
            top: -5,
            width: 26,
            height: 26,
            borderRadius: 13,
            background: head,
            boxShadow: `0 0 ${20 * (1 - dim)}px ${head}`,
            opacity: 1 - dim * 0.6,
          }}
        />
      )}
    </div>
  );
};

/** Words revealed one by one with a focus pull (for captions / headlines). */
export const FocusWords: React.FC<{ text: string; at?: number; step?: number; style?: React.CSSProperties }> = ({
  text,
  at = 0,
  step = 3,
  style,
}) => {
  const frame = useCurrentFrame();
  return (
    <span style={style}>
      {text.split(" ").map((w, i) => {
        const p = ramp(frame, at + i * step, 14);
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              marginRight: "0.28em",
              opacity: p,
              filter: `blur(${(1 - p) * 12}px)`,
              transform: `translateY(${(1 - p) * 10}px)`,
            }}
          >
            {w}
          </span>
        );
      })}
    </span>
  );
};
