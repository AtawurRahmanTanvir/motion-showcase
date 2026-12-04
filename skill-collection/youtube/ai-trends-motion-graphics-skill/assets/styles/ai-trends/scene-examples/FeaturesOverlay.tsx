import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { DreamFaceIcon, Pill, PopIn, useExit } from "../primitives";
import { Icon } from "../icons";
import { fontFamily } from "../theme";

// Feature chips (taken from the DreamFace home screen) in a gold row along the bottom.
const FEATURES = [
  { icon: "user" as const, label: "Avatar Video" },
  { icon: "video" as const, label: "AI Video" },
  { icon: "image" as const, label: "AI Image" },
  { icon: "wand" as const, label: "Video Enhance" },
];

const STAGGER = 6;

const GoldChip: React.FC<{ index: number; icon: (typeof FEATURES)[number]["icon"]; label: string }> = ({
  index,
  icon,
  label,
}) => {
  const frame = useCurrentFrame();
  const t = frame - index * STAGGER;
  // a light sweep runs across each chip once, right after it lands, then every ~2s
  const sweep = interpolate((t - 10) % 60, [0, 16], [-40, 140], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const float = Math.sin((frame + index * 9) / 14) * 4;
  return (
    <PopIn delay={index * STAGGER} y={70} from={0.5} blur={14}>
      <div
        style={{
          position: "relative",
          overflow: "hidden",
          transform: `translateY(${float}px)`,
          display: "flex",
          alignItems: "center",
          gap: 14,
          padding: "18px 34px",
          borderRadius: 999,
          fontFamily,
          fontWeight: 800,
          fontSize: 40,
          letterSpacing: -0.5,
          color: "#2a1d00",
          background: "linear-gradient(180deg, #fff1a6 0%, #ffd23f 38%, #f5b301 75%, #d99600 100%)",
          boxShadow:
            "0 16px 40px rgba(255,190,20,0.45), 0 0 0 2px rgba(255,236,150,0.6), inset 0 3px 0 rgba(255,255,255,0.7), inset 0 -3px 0 rgba(150,90,0,0.35)",
          whiteSpace: "nowrap",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(105deg, transparent ${sweep - 25}%, rgba(255,255,255,0.75) ${sweep}%, transparent ${sweep + 25}%)`,
          }}
        />
        <Icon name={icon} size={42} color="#2a1d00" stroke={2.4} />
        <span style={{ position: "relative" }}>{label}</span>
      </div>
    </PopIn>
  );
};

export const FeaturesOverlay: React.FC<{ duration: number }> = ({ duration }) => {
  const frame = useCurrentFrame();
  const exit = useExit(duration);
  return (
    <AbsoluteFill style={exit}>
      <AbsoluteFill
        style={{
          background: "linear-gradient(180deg, transparent 50%, rgba(0,0,0,0.65) 100%)",
          opacity: interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" }),
        }}
      />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 95 }}>
        <PopIn delay={0} y={30} style={{ marginBottom: 26 }}>
          <Pill variant="glass" size={30}>
            <DreamFaceIcon size={40} /> A ton of features to try
          </Pill>
        </PopIn>
        <div style={{ display: "flex", gap: 24 }}>
          {FEATURES.map((f, i) => (
            <GoldChip key={f.label} index={i + 1} icon={f.icon} label={f.label} />
          ))}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
