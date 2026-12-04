import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { B, mono, sans } from "../../../brand/brand";
import { EASE_IO, GlowPrompt, GlowStage, ramp, useOut } from "../kit";

// "Here's the problem though. Getting an AI avatar to move like a real human…"
// Glowing prompt bar types the goal, then tilts back in 3D as the label lands.
export const PromptProblem: React.FC<{ type: number; human: number; duration: number }> = ({ type, human, duration }) => {
  const frame = useCurrentFrame();
  const out = useOut(duration);
  const inP = ramp(frame, 0, 18);
  const tilt = ramp(frame, human + 6, 26, EASE_IO);

  return (
    <AbsoluteFill style={out}>
      <GlowStage y={55} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", perspective: 1600 }}>
        <div
          style={{
            opacity: ramp(frame, 0, 12),
            transform: `translateY(${-300 + (1 - inP) * -30}px)`,
            fontFamily: mono,
            fontSize: 30,
            fontWeight: 500,
            letterSpacing: 6,
            color: B.copperHi,
            position: "absolute",
          }}
        >
          THE PROBLEM
        </div>
        <div
          style={{
            opacity: inP,
            filter: `blur(${(1 - inP) * 16}px)`,
            transform: `scale(${0.85 + inP * 0.15}) rotateX(${tilt * 22}deg) translateY(${tilt * -40}px)`,
          }}
        >
          <GlowPrompt text="Make my AI avatar move like a real human" at={type} cps={24} />
        </div>
        <div
          style={{
            position: "absolute",
            top: 720,
            opacity: ramp(frame, human, 14),
            transform: `translateY(${(1 - ramp(frame, human, 14)) * 30}px)`,
            fontFamily: sans,
            fontSize: 72,
            fontWeight: 800,
            letterSpacing: -2,
            color: B.white,
            textShadow: "0 6px 30px rgba(0,0,0,0.6)",
          }}
        >
          …like a <span style={{ color: B.copperHi }}>real human</span>
        </div>
      </AbsoluteFill>
      {/* subtle vignette swell on the tilt */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,${interpolate(tilt, [0, 1], [0, 0.35])}))` }} />
    </AbsoluteFill>
  );
};
