import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { B, mono, sans } from "../../../brand/brand";
import { Icon } from "../../../brand/icons";
import { Chip, CopperStage, DreamFaceLogo, GhostWord, GlassFrame, Mix, Rise, ramp, useFadeOut } from "../kit";

// "First, head over to DreamFace using the link…" as a Zinny chapter card:
// mono kicker, glass number tile, giant ghost word, mixed title, tool pills.
export const ChapterStep: React.FC<{ dream: number; link: number; duration: number }> = ({ dream, link, duration }) => {
  const frame = useCurrentFrame();
  const exit = useFadeOut(duration);
  const zoom = 1 + ramp(frame, 0, duration) * 0.04;

  return (
    <AbsoluteFill style={exit}>
      <CopperStage />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", transform: `scale(${zoom})` }}>
        <div style={{ position: "absolute", top: 330 }}>
          <GhostWord text="DreamFace" at={2} size={320} />
        </div>
        <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Rise at={0} y={14}>
            <div style={{ fontFamily: mono, fontSize: 28, fontWeight: 500, letterSpacing: 8, color: B.greyDim }}>STEP ONE</div>
          </Rise>
          <Rise at={4} from={0.7} style={{ marginTop: 22 }}>
            <GlassFrame radius={34} pad="18px 46px 22px" sheen={20}>
              <span style={{ fontFamily: sans, fontSize: 120, fontWeight: 800, lineHeight: 1 }}>1</span>
            </GlassFrame>
          </Rise>
          <Rise at={10} style={{ marginTop: 34 }}>
            <Mix text="Head over to *DreamFace*" size={104} weight={800} />
          </Rise>
          <div style={{ display: "flex", gap: 24, marginTop: 50, height: 110 }}>
            {frame >= dream - 4 && (
              <Rise at={dream - 4} y={24}>
                <Chip icon={<DreamFaceLogo size={58} />} size={44}>
                  <span style={{ fontFamily: sans, fontSize: 44, fontWeight: 700 }}>DreamFace</span>
                </Chip>
              </Rise>
            )}
            {frame >= link - 4 && (
              <Rise at={link - 4} y={24}>
                <Chip icon={<Icon name="link" size={44} color={B.copperHi} stroke={2.6} />} size={44}>
                  <Mix text="Link *below*" size={44} />
                </Chip>
              </Rise>
            )}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
