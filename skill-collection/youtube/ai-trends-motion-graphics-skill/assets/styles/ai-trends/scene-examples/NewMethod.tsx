import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { BlurText, Burst, DarkBg, Drift, Pill, PopIn, useEnter, useExit } from "../primitives";
import { Icon } from "../icons";
import { C, fontFamily } from "../theme";

// Product-card layout from the Demo (3D tile left, title block right).
export const NewMethod: React.FC<{
  cost: number;
  freePlan: number;
  cent: number;
  duration: number;
}> = ({ cost, freePlan, cent, duration }) => {
  const frame = useCurrentFrame();
  const exit = useExit(duration);
  const tileIn = useEnter(0, 14, 0.9);
  // floating 3D tile: slow tilt + bob
  const rotY = interpolate(frame, [0, duration], [28, 8]) + Math.sin(frame / 18) * 3;
  const rotX = 10 + Math.sin(frame / 23) * 4;
  const bob = Math.sin(frame / 20) * 12;

  return (
    <AbsoluteFill style={exit}>
      <DarkBg />
      <Drift amount={0.05}>
        <div
          style={{
            position: "absolute",
            left: 230,
            top: 330,
            perspective: 1200,
            opacity: tileIn,
            filter: `blur(${(1 - tileIn) * 20}px)`,
          }}
        >
          <div
            style={{
              width: 380,
              height: 380,
              borderRadius: 96,
              transform: `translateY(${bob + (1 - tileIn) * 120}px) rotateY(${rotY}deg) rotateX(${rotX}deg) rotateZ(-8deg) scale(${0.6 + tileIn * 0.4})`,
              background: `linear-gradient(150deg, #f04a5f 0%, ${C.red} 45%, #8f0d21 100%)`,
              boxShadow:
                "inset 0 6px 0 rgba(255,255,255,0.28), inset 0 -18px 30px rgba(0,0,0,0.25), 18px 30px 0 #7a0a1b, 0 60px 90px rgba(0,0,0,0.6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon name="user" size={200} color="#f4f4f4" stroke={2} />
          </div>
          <div
            style={{
              width: 340,
              height: 50,
              margin: "70px auto 0",
              borderRadius: "50%",
              background: "radial-gradient(ellipse, rgba(0,0,0,0.75), transparent 70%)",
              transform: `scaleX(${1 - bob / 120})`,
            }}
          />
        </div>

        <div style={{ position: "absolute", left: 830, top: 300, fontFamily, color: C.text }}>
          <PopIn delay={4} x={-30}>
            <Pill variant="glass" size={30}>
              <Icon name="sparkles" size={30} color="#ff6b5c" /> Another method
            </Pill>
          </PopIn>
          <div style={{ fontSize: 96, fontWeight: 800, letterSpacing: -2.5, lineHeight: 1.05, marginTop: 30 }}>
            <BlurText text="Realistic AI avatars" delay={8} />
          </div>
          <div style={{ fontSize: 46, fontWeight: 500, color: C.textDim, marginTop: 14 }}>
            <BlurText text="at a much more reasonable cost" delay={cost} speed={0.8} />
          </div>
          <div style={{ display: "flex", gap: 20, marginTop: 50 }}>
            {frame >= freePlan && (
              <div style={{ position: "relative" }}>
                <Burst delay={freePlan} inner={170} outer={290} color={C.green} count={14} />
                <PopIn delay={freePlan} from={0.3}>
                  <Pill variant="green" size={36}>
                    <Icon name="check" size={36} stroke={3} /> Free plan
                  </Pill>
                </PopIn>
              </div>
            )}
            {frame >= cent && (
              <PopIn delay={cent} x={-40}>
                <Pill variant="glass" size={36}>
                  <Icon name="dollar" size={36} /> $0 to try
                </Pill>
              </PopIn>
            )}
          </div>
        </div>
      </Drift>
    </AbsoluteFill>
  );
};
