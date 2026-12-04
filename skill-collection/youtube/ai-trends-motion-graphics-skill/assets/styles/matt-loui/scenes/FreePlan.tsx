import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { B, mono, sans } from "../../../brand/brand";
import { Camera, Card, FocusIn, FocusWords, Label, WarmStage, ramp, useBlurOut } from "../kit";

// "And there's a free plan, so you can try it before you spend a cent."
// Big headline + pricing card whose toggle slides to Free while the price rolls down to $0.
export const FreePlan: React.FC<{ free: number; tryIt: number; cent: number; duration: number }> = ({
  free,
  tryIt,
  cent,
  duration,
}) => {
  const frame = useCurrentFrame();
  const exit = useBlurOut(duration);
  const sw = ramp(frame, free, 14); // toggle Pro → Free
  const roll = ramp(frame, free + 4, 16);
  const centP = ramp(frame, cent - 2, 12);

  return (
    <AbsoluteFill style={exit}>
      <WarmStage />
      <Camera
        keys={[
          [0, 0.97, 50, 0],
          [free, 1.0, 0, 0],
          [duration, 1.04, 0, -10],
        ]}
      >
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 120 }}>
          <div style={{ fontFamily: sans, fontSize: 104, fontWeight: 800, letterSpacing: -3, color: B.white, textShadow: "0 6px 30px rgba(0,0,0,0.5)" }}>
            <FocusWords text="There's a free plan" at={0} step={4} />
          </div>

          <FocusIn at={6} len={20} style={{ marginTop: 56 }}>
            <Card active={ramp(frame, free, 16)} style={{ width: 900, padding: "40px 50px 44px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Label>Plans</Label>
                {/* segmented toggle */}
                <div
                  style={{
                    position: "relative",
                    display: "flex",
                    padding: 6,
                    borderRadius: 999,
                    background: "rgba(255,236,220,0.1)",
                    border: `2px solid ${B.line}`,
                    fontFamily: sans,
                    fontSize: 30,
                    fontWeight: 700,
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      top: 6,
                      bottom: 6,
                      width: 130,
                      left: interpolate(sw, [0, 1], [142, 6]),
                      borderRadius: 999,
                      background: `linear-gradient(180deg, ${B.copperHi}, ${B.copper})`,
                      boxShadow: `0 6px 22px ${B.copperGlow}`,
                    }}
                  />
                  {["Free", "Pro"].map((t, i) => (
                    <div
                      key={t}
                      style={{
                        position: "relative",
                        width: 130,
                        textAlign: "center",
                        padding: "12px 0",
                        color: (i === 0 ? sw : 1 - sw) > 0.5 ? "#1f0f05" : B.greyDim,
                      }}
                    >
                      {t}
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "baseline", gap: 20, marginTop: 34, height: 200 }}>
                <div style={{ position: "relative", fontFamily: sans, fontSize: 200, fontWeight: 800, letterSpacing: -8, lineHeight: 1 }}>
                  {/* the Pro price is never stated, so it stays a blurred placeholder */}
                  <span
                    style={{
                      position: "absolute",
                      opacity: 1 - roll,
                      filter: `blur(${10 + roll * 10}px)`,
                      transform: `translateY(${-roll * 70}px)`,
                      color: B.greyDim,
                    }}
                  >
                    $••
                  </span>
                  <span
                    style={{
                      display: "inline-block",
                      opacity: roll,
                      filter: `blur(${(1 - roll) * 14}px)`,
                      transform: `translateY(${(1 - roll) * 70}px)`,
                      textShadow: `0 0 ${roll * 40}px rgba(243,160,111,0.35)`,
                    }}
                  >
                    $0
                  </span>
                </div>
                <span style={{ fontFamily: mono, fontSize: 34, fontWeight: 500, color: B.greyDim, opacity: roll }}>to start</span>
              </div>

              <div style={{ borderTop: `2px solid ${B.line}`, marginTop: 30, paddingTop: 26, minHeight: 64 }}>
                {frame >= tryIt && (
                  <span style={{ fontFamily: sans, fontSize: 48, fontWeight: 700, letterSpacing: -1, color: B.white }}>
                    <FocusWords text="Try it before you spend a" at={tryIt} step={4} />
                    <span
                      style={{
                        display: "inline-block",
                        color: B.copperHi,
                        opacity: centP,
                        filter: `blur(${(1 - centP) * 12}px)`,
                        transform: `scale(${1 + (1 - centP) * 0.3})`,
                      }}
                    >
                      cent.
                    </span>
                  </span>
                )}
              </div>
            </Card>
          </FocusIn>
        </AbsoluteFill>
      </Camera>
    </AbsoluteFill>
  );
};
