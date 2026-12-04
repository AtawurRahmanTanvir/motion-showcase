import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { B, mono, sans } from "../../../brand/brand";
import { Bar, Camera, Card, FocusIn, FocusWords, Label, WarmStage, defocus, ramp, useBlurOut } from "../kit";

// "another method I used to make the AI avatar, at a much more reasonable cost"
// Big headline + two-row cost card: the expensive model sits full, the new method fills short; focus shifts to it.
export const CostCompare: React.FC<{ method: number; reasonable: number; cost: number; duration: number }> = ({
  method,
  reasonable,
  duration,
}) => {
  const frame = useCurrentFrame();
  const exit = useBlurOut(duration);
  const bgIn = ramp(frame, 0, 10);

  const row1Fill = ramp(frame, 8, 22);
  const row2Fill = ramp(frame, method + 12, 26) * 0.28;
  // focus pull from row 1 to row 2 as "reasonable cost" is said
  const shift = ramp(frame, reasonable - 10, 16);

  const rows = [
    { name: "Seedance 2.5", note: "realistic motion", fill: row1Fill, tone: "red" as const, tag: "Expensive", at: 6, dim: shift, active: 0 },
    { name: "Another method", note: "used for this avatar", fill: row2Fill, tone: "copper" as const, tag: "Reasonable", at: method, dim: 0, active: shift },
  ];

  return (
    <AbsoluteFill style={{ opacity: bgIn, ...exit }}>
      <WarmStage />
      <Camera
        keys={[
          [0, 1.06, 0, 24],
          [method + 10, 1.0, 0, 0],
          [duration, 1.035, 0, -8],
        ]}
      >
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 110 }}>
          <div style={{ fontFamily: sans, fontSize: 104, fontWeight: 800, letterSpacing: -3, color: B.white, textShadow: "0 6px 30px rgba(0,0,0,0.5)" }}>
            <FocusWords text="Another method" at={0} step={4} />
          </div>

          <FocusIn at={4} style={{ marginTop: 50 }}>
            <Card style={{ width: 1360, padding: "40px 48px 44px" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <Label>Cost per long video</Label>
                <Label dot={false}>2 methods</Label>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 22, marginTop: 30 }}>
                {rows.map((r) =>
                  frame >= r.at ? (
                    <FocusIn key={r.name} at={r.at} y={16}>
                      <div
                        style={{
                          ...defocus(r.dim * 0.8),
                          padding: "26px 32px 30px",
                          borderRadius: 22,
                          background: `rgba(255,236,220,${0.07 + r.active * 0.05})`,
                          border: `2px solid rgba(246,160,110,${0.22 + r.active * 0.6})`,
                          boxShadow: `0 0 ${r.active * 44}px rgba(224,122,69,${r.active * 0.35})`,
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
                          <div style={{ display: "flex", alignItems: "baseline", gap: 20 }}>
                            <span style={{ fontFamily: sans, fontSize: 54, fontWeight: 700, letterSpacing: -1.2 }}>{r.name}</span>
                            <span style={{ fontFamily: mono, fontSize: 26, fontWeight: 500, color: B.greyDim }}>{r.note}</span>
                          </div>
                          <span
                            style={{
                              fontFamily: sans,
                              fontSize: 30,
                              fontWeight: 700,
                              padding: "8px 20px",
                              borderRadius: 999,
                              color: "#fff",
                              background: r.tone === "red" ? "rgba(227,38,63,0.85)" : "rgba(224,122,69,0.9)",
                              opacity: r.fill > 0.05 ? 1 : 0,
                            }}
                          >
                            {r.tag}
                          </span>
                        </div>
                        <div style={{ marginTop: 24 }}>
                          <Bar value={r.fill} tone={r.tone} dim={r.dim * 0.6} />
                        </div>
                      </div>
                    </FocusIn>
                  ) : (
                    <div key={r.name} style={{ height: 152 }} />
                  ),
                )}
              </div>
            </Card>
          </FocusIn>

          <div style={{ height: 80, marginTop: 40 }}>
            {frame >= reasonable - 10 && (
              <FocusIn at={reasonable - 10} y={14}>
                <span style={{ fontFamily: sans, fontSize: 60, fontWeight: 800, letterSpacing: -1.5, color: B.white }}>
                  Much more <span style={{ color: B.copperHi }}>reasonable cost</span>
                </span>
              </FocusIn>
            )}
          </div>
        </AbsoluteFill>
      </Camera>
    </AbsoluteFill>
  );
};
