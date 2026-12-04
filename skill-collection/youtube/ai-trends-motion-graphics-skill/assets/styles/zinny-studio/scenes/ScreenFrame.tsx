import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { B, mono, sans } from "../../../brand/brand";
import { Icon } from "../../../brand/icons";
import { CopperStage, DreamFaceLogo, GlassFrame, Mix, Rise, ramp, useFadeOut } from "../kit";

// Screen recording inside a glossy glass window with a step chip bottom-left.
// Recording plays from its own start (recordingFrom).
export const ScreenFrame: React.FC<{ recordingFrom: number; below: number; duration: number }> = ({
  recordingFrom,
  below,
  duration,
}) => {
  const frame = useCurrentFrame();
  const exit = useFadeOut(duration);
  const inP = ramp(frame, 0, 18);
  const push = 0.84 + inP * 0.05 + ramp(frame, 0, duration) * 0.04;

  return (
    <AbsoluteFill style={exit}>
      <CopperStage />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ transform: `translateY(${(1 - inP) * 80 + 10}px) scale(${push})`, opacity: inP }}>
          <GlassFrame radius={34} pad={0} sheen={10}>
            <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "18px 26px" }}>
              <DreamFaceLogo size={46} />
              <span style={{ fontFamily: sans, fontSize: 34, fontWeight: 700 }}>DreamFace</span>
              <span style={{ fontFamily: mono, fontSize: 22, color: B.greyDim, marginLeft: 12 }}>home</span>
            </div>
            <div style={{ width: 1720, height: 900, overflow: "hidden", borderTop: `2px solid ${B.line}` }}>
              <OffthreadVideo
                src={staticFile("lexro.mp4")}
                startFrom={recordingFrom}
                muted
                style={{ width: 1720, height: 968, objectFit: "cover", objectPosition: "top" }}
              />
            </div>
          </GlassFrame>
        </div>
      </AbsoluteFill>

      {/* no presenter PiP here: the user adds their own circle cam while editing */}

      {/* step chip bottom-left (kept ≥95px off the bottom for breathing room) */}
      <div style={{ position: "absolute", left: 80, bottom: 95 }}>
        <Rise at={10} y={24}>
          <GlassFrame radius={22} pad="16px 28px" sheen={70}>
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <span
                style={{
                  fontFamily: mono,
                  fontSize: 30,
                  fontWeight: 500,
                  color: B.copperHi,
                  padding: "4px 12px",
                  borderRadius: 10,
                  border: "2px solid rgba(243,160,111,0.6)",
                }}
              >
                01
              </span>
              <Mix text="Open the link *below*" size={46} />
              <div style={{ opacity: ramp(frame, below - 2, 10), transform: `translateY(${Math.sin(frame / 5) * 4}px)` }}>
                <Icon name="arrowDown" size={44} color={B.copperHi} stroke={2.8} />
              </div>
            </div>
          </GlassFrame>
        </Rise>
      </div>
    </AbsoluteFill>
  );
};
