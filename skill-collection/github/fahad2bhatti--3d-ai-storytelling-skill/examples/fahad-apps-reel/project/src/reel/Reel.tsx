import React from "react";
import {
  AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, spring,
  staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import * as simpleIcons from "simple-icons";
import type { Line, Episode } from "./types";
import { Alive, envAt } from "./Alive";

const FONT = "Inter, Helvetica, Arial, sans-serif";

const IMG_W = 1438;
const IMG_H = 2576;

const FAHAD_MOUTH = { x: 638, y: 1170 };
const CLOUD_MOUTH = { x: 505, y: 1962 };

// Instagram Reels safe zone (1080x1920). Caption/username/audio cover the bottom,
// like/comment buttons cover the right side, header covers the top.
const SAFE_DEBUG = false;   // true = show red zones in Studio, false before final render
const SAFE_TOP = 240;      // subtitle starts below this
const IG_BOTTOM = 420;     // Instagram UI height at the bottom
const IG_RIGHT = 130;      // Instagram buttons width on the right
const CARD_BOTTOM = 560;   // info card distance from bottom (sits on Fahad's chest)
const CARD_RIGHT = IG_RIGHT;

const SHOTS = {
  medium: { fx: 0.45, fy: 0.52, z: 1.45 },
  wide:  { fx: 0.50, fy: 0.53, z: 1.04 },
  face:  { fx: 0.43, fy: 0.48, z: 1.42 },
  buddy: { fx: 0.33, fy: 0.72, z: 1.85 },
} as const;

const MOVES = [
  { z0: 0.98, z1: 1.03, dx: 0 },
  { z0: 1.03, z1: 0.98, dx: 0 },
  { z0: 0.98, z1: 1.03, dx: 0.012 },
  { z0: 1.03, z1: 0.98, dx: -0.012 },
];

const ICON_LABELS: Record<string, string> = {
  Googleadmob: "AdMob",
  Googleplay: "Google Play",
  Android: "Android",
  Apple: "iOS",
  Flutter: "Flutter",
  Dart: "Dart",
  Firebase: "Firebase",
  Supabase: "Supabase",
  Sqlite: "SQLite",
  Google: "Google",
};

const clamp = (v: number, max: number) => Math.max(-max, Math.min(max, v));

// camera state of a shot at progress p (0..1) of its line
const cam = (shotName: Line["shot"], idx: number, p: number) => {
  const rawShot = (typeof (shotName as unknown) === "object" && shotName !== null
    ? (shotName as unknown as { shot?: string }).shot
    : String(shotName ?? "")) as keyof typeof SHOTS;
  const shot = SHOTS[rawShot] ?? SHOTS.wide;
  const move = MOVES[((idx % MOVES.length) + MOVES.length) % MOVES.length];
  return {
    s: shot.z * (move.z0 + (move.z1 - move.z0) * p),
    fx: shot.fx + move.dx * p,
    fy: shot.fy,
  };
};

/* ---------- Exact Lip-Sync Mouth ---------- */
const Mouth: React.FC<{
  open: number; x: number; y: number; w: number; h: number;
  color: string; tongue: string; round?: boolean;
}> = ({ open, x, y, w, h, color, tongue, round }) => {
  if (open < 0.05) return null;
  const o = Math.min(1, open);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w * (1 - 0.18 * o),
        height: Math.max(5, h * o),
        transform: "translateX(-50%)",
        background: color,
        borderRadius: round ? "50%" : "40% 40% 55% 55% / 22% 22% 78% 78%",
        overflow: "hidden",
        boxShadow: "inset 0 -3px 6px rgba(0,0,0,0.35)",
        filter: "blur(0.4px)",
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

/* ---------- Fixed-size Top Subtitle Box (word-by-word) ---------- */
const Subtitle: React.FC<{ line: Line }> = ({ line }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 190 } });
  const words = line.text.split(" ");
  const span = Math.max(10, line.frames - 14);
  const len = line.text.length;
  const fontSize = len > 80 ? 36 : len > 55 ? 40 : 46;
  return (
    <div
      style={{
        position: "absolute",
        top: SAFE_TOP,
        left: 56,
        right: 56,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          width: "100%",
          height: 170,
          boxSizing: "border-box",
          background: "rgba(18, 12, 32, 0.84)",
          backdropFilter: "blur(8px)",
          color: "#fff",
          fontFamily: FONT,
          fontWeight: 800,
          fontSize,
          lineHeight: 1.28,
          textAlign: "center",
          padding: "14px 30px",
          borderRadius: 30,
          border: "1.5px solid rgba(255,255,255,0.16)",
          opacity: pop,
          transform: `scale(${0.95 + 0.05 * pop})`,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignContent: "center",
          alignItems: "center",
          overflow: "hidden",
        }}
      >
        {words.map((w, i) => {
          const at = 2 + Math.floor((i / words.length) * span * 0.82);
          const p = spring({ frame: frame - at, fps, config: { damping: 16, stiffness: 220 } });
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                marginRight: i < words.length - 1 ? 12 : 0,
                opacity: p,
                transform: `translateY(${(1 - p) * 8}px)`,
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

/* ---------- Icon Tile ---------- */
const LogoTile: React.FC<{ name: string; delay: number }> = ({ name, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const icon = (simpleIcons as unknown as Record<string, { path: string; hex: string } | undefined>)["si" + name];
  const pop = spring({ frame: frame - delay, fps, config: { damping: 12, stiffness: 180 } });
  const label = ICON_LABELS[name] ?? name;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        transform: `scale(${pop})`,
        opacity: pop,
      }}
    >
      <div
        style={{
          width: 70,
          height: 70,
          borderRadius: 18,
          background: "#FFFFFF",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 6px 16px rgba(0,0,0,0.35)",
        }}
      >
        {icon ? (
          <svg viewBox="0 0 24 24" width={40} height={40}>
            <path d={icon.path} fill={`#${icon.hex}`} />
          </svg>
        ) : (
          <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 16, color: "#111" }}>{label}</span>
        )}
      </div>
      <span style={{ marginTop: 5, fontFamily: FONT, fontWeight: 700, fontSize: 16, color: "#E2E8F0" }}>
        {label}
      </span>
    </div>
  );
};

/* ---------- Compact horizontal info card ---------- */
const InfoCard: React.FC<{ line: Line }> = ({ line }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const card = line.card!;
  const appear = spring({ frame: frame - 6, fps, config: { damping: 15, stiffness: 160 } });
  const fadeOut = interpolate(frame, [line.frames - 8, line.frames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const hasLogos = !!card.logos && card.logos.length > 0;

  return (
    <div
      style={{
        position: "absolute",
        left: 48,
        right: CARD_RIGHT,
        bottom: CARD_BOTTOM,
        opacity: appear * fadeOut,
        transform: `translateY(${(1 - appear) * 50}px) scale(${0.94 + 0.06 * appear})`,
        background: "rgba(22, 16, 38, 0.92)",
        backdropFilter: "blur(12px)",
        border: "1.5px solid rgba(255,255,255,0.18)",
        borderLeft: "8px solid #FFC83D",
        boxShadow: "0 16px 40px rgba(0,0,0,0.6)",
        borderRadius: 30,
        padding: "18px 26px",
        display: "flex",
        alignItems: "center",
        gap: 22,
        fontFamily: FONT,
      }}
    >
      {hasLogos && (
        <div style={{ display: "flex", gap: 14, flexShrink: 0 }}>
          {card.logos!.map((l, i) => (
            <LogoTile key={l} name={l} delay={8 + i * 5} />
          ))}
        </div>
      )}
      <div style={{ flex: 1, textAlign: hasLogos ? "left" : "center" }}>
        {card.badge && (
          <div
            style={{
              display: "inline-block",
              background: "#FFC83D",
              color: "#1a1030",
              fontWeight: 800,
              fontSize: 18,
              padding: "3px 12px",
              borderRadius: 999,
              marginBottom: 6,
            }}
          >
            {card.badge}
          </div>
        )}
        <div style={{ fontWeight: 900, fontSize: 40, color: "#FFC83D", lineHeight: 1.12 }}>{card.title}</div>
        {card.sub && (
          <div style={{ fontWeight: 600, fontSize: 28, color: "#E2E8F0", marginTop: 4, lineHeight: 1.2 }}>
            {card.sub}
          </div>
        )}
      </div>
    </div>
  );
};

/* ---------- Scene ---------- */
const Scene: React.FC<{ line: Line; prev: Line | null; index: number; epNum: number }> = ({
  line, prev, index, epNum,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  const p = interpolate(frame, [0, line.frames], [0, 1], {
    easing: Easing.inOut(Easing.sin),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // camera glides from the previous line's end shot into this one (no hard cut)
  const cur = cam(line.shot, index, p);
  let c: { s: number; fx: number; fy: number } = cur;
  if (prev) {
    const from = cam(prev.shot, index - 1, 1);
    const e = spring({ frame, fps, config: { damping: 20, stiffness: 110, mass: 0.8 } });
    c = {
      s: from.s + (cur.s - from.s) * e,
      fx: from.fx + (cur.fx - from.fx) * e,
      fy: from.fy + (cur.fy - from.fy) * e,
    };
  }

  const gf = line.start + frame;
  const env = envAt(line.amp, frame, 5);
  // gentle punch-in with the voice + slow idle sway
  const s = c.s * (1 + 0.012 * env + 0.003 * Math.sin(gf / 38));
  const tx = clamp((0.5 - c.fx) * width * s, ((s - 1) * width) / 2);
  const ty = clamp((0.5 - c.fy) * height * s, ((s - 1) * height) / 2);

  const amp = line.amp[frame] ?? 0;
  const fahadTalking = line.speaker === "fahad" ? amp : 0;
  const buddyTalking = line.speaker === "buddy" ? amp : 0;

  const base = width / IMG_W;
  const topOffset = (height - IMG_H * base) / 2;

  return (
    <AbsoluteFill style={{ backgroundColor: "#120a24" }}>
      <Audio
        src={staticFile(`voice/ep${String(epNum).padStart(2, "0")}/line_${String(index).padStart(2, "0")}.mp3`)}
      />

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
          <Img src={staticFile("char.jpeg")} style={{ width: IMG_W, height: IMG_H, display: "block" }} />
          <Alive line={line as unknown as React.ComponentProps<typeof Alive>["line"]} />

          {buddyTalking > 0 && (
            <div
              style={{
                position: "absolute",
                left: CLOUD_MOUTH.x - 420,
                top: CLOUD_MOUTH.y - 420,
                width: 840,
                height: 840,
                borderRadius: "50%",
                background: "radial-gradient(circle, rgba(130,210,255,0.55) 0%, rgba(130,210,255,0) 65%)",
                opacity: Math.min(1, buddyTalking) * 0.8,
                mixBlendMode: "screen",
              }}
            />
          )}

          <Mouth
            open={fahadTalking}
            x={FAHAD_MOUTH.x}
            y={FAHAD_MOUTH.y}
            w={52}
            h={28}
            color="#2a0d0b"
            tongue="#a8453f"
          />
          <Mouth
            open={buddyTalking}
            x={CLOUD_MOUTH.x}
            y={CLOUD_MOUTH.y}
            w={46}
            h={36}
            color="#0b0d16"
            tongue="#d9606b"
            round
          />
        </div>
      </div>

      <AbsoluteFill
        style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(10,5,25,0.55) 100%)" }}
      />

      <Subtitle line={line} />
      {line.card && <InfoCard line={line} />}
    </AbsoluteFill>
  );
};

/* ---------- Episode Title Chip ---------- */
const TitleChip: React.FC<{ ep: Episode }> = ({ ep }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inP = spring({ frame, fps, config: { damping: 15, stiffness: 140 } });
  const out = interpolate(frame, [60, 75], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        top: 170,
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

const SafeGuide: React.FC = () => (
  <>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: SAFE_TOP - 10, background: "rgba(255,0,0,0.22)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: IG_BOTTOM, background: "rgba(255,0,0,0.22)" }} />
    <div style={{ position: "absolute", right: 0, width: IG_RIGHT - 10, top: SAFE_TOP - 10, bottom: IG_BOTTOM, background: "rgba(255,0,0,0.16)" }} />
  </>
);

export const Reel: React.FC<{ ep: Episode }> = ({ ep }) => (
  <AbsoluteFill style={{ backgroundColor: "#120a24" }}>
    {ep.lines.map((l, i) => (
      <Sequence key={i} from={l.start} durationInFrames={l.frames}>
        <Scene line={l} prev={i > 0 ? ep.lines[i - 1] : null} index={i} epNum={ep.num} />
      </Sequence>
    ))}
    <TitleChip ep={ep} />
    {SAFE_DEBUG && <SafeGuide />}
  </AbsoluteFill>
);
