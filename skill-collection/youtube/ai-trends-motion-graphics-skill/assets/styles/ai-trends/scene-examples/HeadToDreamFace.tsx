import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { BlurText, Cursor, DarkBg, DreamFaceIcon, Drift, GlassCard, Pill, PopIn, useEnter } from "../primitives";
import { Icon } from "../icons";
import { C, fontFamily } from "../theme";

// "First, head over to DreamFace using the link…" — ends on the click that opens the site.
export const HeadToDreamFace: React.FC<{
  link: number;
  click: number;
  duration: number;
}> = ({ link, click, duration }) => {
  const frame = useCurrentFrame();
  const cardIn = useEnter(link, 16);

  const cp = interpolate(frame, [link + 4, click], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const cx = interpolate(cp, [0, 1], [1500, 1268]);
  const cy = interpolate(cp, [0, 1], [820, 560]);
  const pressed = frame >= click && frame < click + 6;

  // Exit: zoom into the button and white out into the light browser scene
  const out = interpolate(frame, [click + 2, duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });

  return (
    <AbsoluteFill>
      <DarkBg />
      <AbsoluteFill style={{ transform: `scale(${1 + out * 0.9})`, transformOrigin: "1250px 560px", filter: `blur(${out * 10}px)` }}>
        <Drift amount={0.05}>
          <AbsoluteFill style={{ alignItems: "center", fontFamily, color: C.text }}>
            <PopIn delay={2} style={{ marginTop: 200 }}>
              <Pill variant="red" size={30}>Step 1</Pill>
            </PopIn>
            <div style={{ fontSize: 92, fontWeight: 800, letterSpacing: -2.5, marginTop: 26 }}>
              <BlurText text="Head over to DreamFace" delay={6} />
            </div>
          </AbsoluteFill>

          {frame >= link && (
            <div
              style={{
                position: "absolute",
                left: 460,
                top: 500,
                opacity: cardIn,
                filter: `blur(${(1 - cardIn) * 16}px)`,
                transform: `translateY(${(1 - cardIn) * 80}px) scale(${0.9 + cardIn * 0.1})`,
              }}
            >
              <GlassCard style={{ width: 1000, padding: "30px 34px", display: "flex", alignItems: "center", gap: 26 }}>
                <DreamFaceIcon size={92} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 44, fontWeight: 800 }}>DreamFace</div>
                  <div style={{ fontSize: 26, color: C.textDim, display: "flex", alignItems: "center", gap: 10, marginTop: 6 }}>
                    <Icon name="link" size={26} color={C.textDim} /> Link below this video
                  </div>
                </div>
                <div
                  style={{
                    padding: "20px 40px",
                    borderRadius: 999,
                    fontSize: 30,
                    fontWeight: 700,
                    background: pressed ? C.redDeep : `linear-gradient(180deg,#f2475d,${C.red} 50%,${C.redDeep})`,
                    transform: `scale(${pressed ? 0.94 : 1})`,
                    boxShadow: "0 12px 28px rgba(227,38,63,0.45), inset 0 2px 0 rgba(255,255,255,0.3)",
                  }}
                >
                  Open
                </div>
              </GlassCard>
            </div>
          )}
          {frame >= link + 4 && <Cursor x={cx} y={cy} scale={1.2} clickAt={click} />}
        </Drift>
      </AbsoluteFill>
      <AbsoluteFill style={{ backgroundColor: C.bgLight, opacity: out }} />
    </AbsoluteFill>
  );
};
