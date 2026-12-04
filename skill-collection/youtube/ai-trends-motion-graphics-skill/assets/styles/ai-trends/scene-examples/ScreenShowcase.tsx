import React from "react";
import { AbsoluteFill, Easing, interpolate, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { DreamFaceIcon, LightBg, Pill, PopIn, useEnter } from "../primitives";
import { Icon } from "../icons";
import { fontFamily } from "../theme";

// Screen recording framed as a floating window on the warm light canvas (Demo's UI scenes).
export const ScreenShowcase: React.FC<{
  recordingFrom: number;
  below: number;
  duration: number;
}> = ({ recordingFrom, below, duration }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const inP = useEnter(0, 18);
  const push = interpolate(frame, [0, duration], [0, 1], { easing: Easing.inOut(Easing.quad) });
  const scale = 0.72 + inP * 0.06 + push * 0.07;
  const outP = interpolate(frame, [duration - 7, duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ opacity: 1 - outP, filter: `blur(${outP * 14}px)` }}>
      <LightBg />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div
          style={{
            width,
            height,
            transform: `translateY(${(1 - inP) * 160 + 50}px) scale(${scale})`,
            borderRadius: 30,
            overflow: "hidden",
            boxShadow: "0 60px 120px rgba(0,0,0,0.25), 0 0 0 2px rgba(0,0,0,0.06)",
            background: "#fff",
          }}
        >
          <div
            style={{
              height: 54,
              background: "#f6f5f2",
              display: "flex",
              alignItems: "center",
              gap: 12,
              paddingLeft: 24,
              borderBottom: "1.5px solid rgba(0,0,0,0.06)",
            }}
          >
            {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
              <div key={c} style={{ width: 18, height: 18, borderRadius: 9, background: c }} />
            ))}
            <div
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                fontFamily,
                fontSize: 22,
                fontWeight: 600,
                color: "#666",
                marginRight: 100,
              }}
            >
              <DreamFaceIcon size={30} /> DreamFace
            </div>
          </div>
          <OffthreadVideo
            src={staticFile("lexro.mp4")}
            startFrom={recordingFrom}
            muted
            style={{ width, height: height - 54, objectFit: "cover", objectPosition: "top" }}
          />
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", top: 40, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        {frame >= below && (
          <PopIn delay={below} y={-30}>
            <Pill variant="light" size={32}>
              <Icon name="arrowDown" size={34} /> Link below this video
            </Pill>
          </PopIn>
        )}
      </div>
    </AbsoluteFill>
  );
};
