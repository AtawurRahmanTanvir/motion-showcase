import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { B, mono, sans } from "../../../brand/brand";
import { Icon } from "../../../brand/icons";
import { DrawChart, FocusBox, GlowStage, IconTile, NeonCard, ramp, useOut } from "../kit";

// "And on a long video, that bill adds up fast."
// 3D-tilted floating panel: length counter + cost chart climbing; red focus box snaps on the bill row.
export const BillUp: React.FC<{ long: number; bill: number; fast: number; duration: number }> = ({ long, bill, fast, duration }) => {
  const frame = useCurrentFrame();
  const out = useOut(duration);
  const inP = ramp(frame, 0, 20);
  const rotY = interpolate(frame, [0, duration], [16, 4]);
  const minutes = Math.round(interpolate(ramp(frame, long, 26), [0, 1], [1, 30]));
  const shake = frame >= fast && frame < fast + 8 ? Math.sin(frame * 2.2) * (8 - (frame - fast)) : 0;

  const rows = [
    { label: "Video length", value: `${minutes} min` },
    { label: "Model cost", value: "per second" },
    { label: "Your bill", value: frame >= fast ? "Adds up fast" : "…" },
  ];

  return (
    <AbsoluteFill style={out}>
      <GlowStage x={45} y={55} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", perspective: 1800 }}>
        <div
          style={{
            opacity: inP,
            filter: `blur(${(1 - inP) * 16}px)`,
            transform: `rotateY(${rotY}deg) rotateX(6deg) scale(${0.9 + inP * 0.1}) translateX(${shake}px)`,
          }}
        >
          <NeonCard tone={frame >= fast ? "red" : "copper"} style={{ width: 1500, padding: "40px 48px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
              <IconTile tone="red">
                <Icon name="dollar" size={46} color="#fff" stroke={2.4} />
              </IconTile>
              <div style={{ fontFamily: sans, fontSize: 60, fontWeight: 800, letterSpacing: -1.5 }}>On a long video</div>
            </div>
            <div style={{ display: "flex", gap: 44, marginTop: 34 }}>
              <div style={{ position: "relative", width: 560 }}>
                {rows.map((r, i) => (
                  <div
                    key={r.label}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      height: 96,
                      padding: "0 22px",
                      borderBottom: i < 2 ? "2px solid rgba(255,214,186,0.18)" : "none",
                      opacity: ramp(frame, 6 + i * 6, 12),
                    }}
                  >
                    <span style={{ fontFamily: mono, fontSize: 28, fontWeight: 500, color: B.greyDim }}>{r.label}</span>
                    <span style={{ fontFamily: sans, fontSize: 42, fontWeight: 800, color: i === 2 && frame >= fast ? "#ff7a8a" : B.white }}>{r.value}</span>
                  </div>
                ))}
                <FocusBox at={bill} rect={[0, 196, 560, 92]} tone="red" />
              </div>
              <div style={{ flex: 1, paddingTop: 10 }}>
                <DrawChart
                  values={[0.04, 0.07, 0.1, 0.16, 0.2, 0.29, 0.36, 0.48, 0.6, 0.76, 0.95]}
                  at={long}
                  len={bill + 24 - long}
                  width={780}
                  height={260}
                  tone="red"
                  level={0.25}
                  levelLabel="BUDGET"
                />
              </div>
            </div>
          </NeonCard>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
