import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Pill, PopIn, useEnter, useExit } from "../primitives";
import { Icon } from "../icons";
import { C, fontFamily } from "../theme";

// Horizontal ticket along the bottom: "use my promo code at checkout for 10% extra credits".
export const CouponOverlay: React.FC<{
  code: number;
  checkout: number;
  ten: number;
  duration: number;
}> = ({ code, checkout, ten, duration }) => {
  const frame = useCurrentFrame();
  const exit = useExit(duration);
  const inP = useEnter(code, 15);
  const pct = Math.round(
    interpolate(frame, [code + 4, ten], [0, 10], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }),
  );
  const shine = interpolate((frame - ten) % 60, [0, 20], [-120, 220], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={exit}>
      <AbsoluteFill
        style={{
          background: "linear-gradient(180deg, transparent 55%, rgba(0,0,0,0.6) 100%)",
          opacity: interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" }),
        }}
      />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 95 }}>
        <PopIn delay={0} y={30} style={{ marginBottom: 22 }}>
          <Pill variant="glass" size={30}>
            <Icon name="clock" size={32} /> Stick around till the end
          </Pill>
        </PopIn>
        <div
          style={{
            opacity: frame < code ? 0 : inP,
            filter: `blur(${(1 - inP) * 18}px)`,
            transform: `translateY(${(1 - inP) * 120}px) scale(${0.9 + inP * 0.1})`,
          }}
        >
          <div
            style={{
              position: "relative",
              overflow: "hidden",
              display: "flex",
              alignItems: "center",
              gap: 34,
              padding: "26px 34px",
              borderRadius: 32,
              background: "linear-gradient(180deg, rgba(40,40,44,0.95), rgba(20,20,23,0.95))",
              border: "1.5px solid rgba(255,255,255,0.1)",
              boxShadow: "0 40px 80px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.08)",
              fontFamily,
              color: C.text,
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: `linear-gradient(105deg, transparent ${shine - 30}%, rgba(255,255,255,0.10) ${shine}%, transparent ${shine + 30}%)`,
              }}
            />
            <div
              style={{
                width: 96,
                height: 96,
                borderRadius: 26,
                background: `linear-gradient(180deg,#f2475d,${C.redDeep})`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 10px 24px rgba(227,38,63,0.45)",
              }}
            >
              <Icon name="gift" size={54} />
            </div>
            <div>
              <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: 4, color: C.textDim }}>PROMO CODE</div>
              <div style={{ fontSize: 40, fontWeight: 700, marginTop: 2 }}>
                <span style={{ color: C.red }}>extra</span> credits
              </div>
            </div>
            <div style={{ fontSize: 112, fontWeight: 800, letterSpacing: -4, lineHeight: 1 }}>+{pct}%</div>
            {/* perforation */}
            <div style={{ alignSelf: "stretch", borderLeft: "3px dashed rgba(255,255,255,0.16)", margin: "-26px 0" }} />
            <div style={{ width: 340 }}>
              {frame >= checkout && (
                <PopIn delay={checkout} x={-30}>
                  <Pill variant="red" size={30}>
                    <Icon name="tag" size={30} /> Use at checkout
                  </Pill>
                </PopIn>
              )}
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
