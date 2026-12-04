import React from "react";
import { AbsoluteFill, Freeze, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { B, mono, sans } from "../../../brand/brand";
import { Icon } from "../../../brand/icons";
import { CopperStage, GlassFrame, Mix, Rise, ramp } from "../kit";

const FEATURES = [
  { icon: "user" as const, label: "Avatar Video" },
  { icon: "video" as const, label: "AI Video" },
  { icon: "image" as const, label: "AI Image" },
  { icon: "wand" as const, label: "Video Enhance" },
];

// "DreamFace has a ton of features you can try out": numbered icon list on the left,
// the presenter framed in glass on the right (lip-synced: same source time, muted).
export const FeatureSplit: React.FC<{ presenterFrom: number; freezeAt?: number; duration: number }> = ({
  presenterFrom,
  freezeAt,
}) => {
  const frame = useCurrentFrame();
  const inP = ramp(frame, 0, 18);

  return (
    <AbsoluteFill>
      <CopperStage />
      <div style={{ position: "absolute", left: 90, top: 190 }}>
        <Rise at={2}>
          <Mix text="A ton of *features*" size={84} weight={800} />
        </Rise>
        <div style={{ display: "flex", flexDirection: "column", gap: 26, marginTop: 50 }}>
          {FEATURES.map((f, i) => (
            <Rise key={f.label} at={10 + i * 7} y={20}>
              <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
                <GlassFrame radius={20} pad={14} sheen={i * 30}>
                  <Icon name={f.icon} size={46} color={B.copperHi} stroke={2.4} />
                </GlassFrame>
                <span style={{ fontFamily: mono, fontSize: 28, fontWeight: 500, color: B.greyDim }}>0{i + 1}</span>
                <span style={{ fontFamily: sans, fontSize: 52, fontWeight: 700, color: B.white }}>{f.label}</span>
              </div>
            </Rise>
          ))}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          right: 80,
          top: 170,
          opacity: inP,
          transform: `translateX(${(1 - inP) * 120}px) scale(${0.94 + inP * 0.06})`,
          filter: `blur(${(1 - inP) * 12}px)`,
        }}
      >
        <GlassFrame radius={34} pad={0} sheen={50}>
          <div style={{ width: 960, height: 740, overflow: "hidden" }}>
            {/* hold the last clean frame: the source ends with a white blob transition */}
            <Freeze frame={Math.min(frame, freezeAt ?? Infinity)}>
              <OffthreadVideo
                src={staticFile("lexro.mp4")}
                startFrom={presenterFrom}
                muted
                style={{ width: 1316, height: 740, objectFit: "cover", marginLeft: -200 }}
              />
            </Freeze>
          </div>
        </GlassFrame>
      </div>
    </AbsoluteFill>
  );
};
