import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { AppTile, BlurText, Burst, DarkBg, Drift, GlassCard, Pill, PopIn, useEnter, useExit } from "../primitives";
import { Icon } from "../icons";
import { C, fontFamily } from "../theme";

// Full-screen MG: realistic motion → Seedance 2.5 → long video → bill adds up fast.
export const SeedanceCost: React.FC<{
  seedance: number;
  omni: number;
  longVideo: number;
  addsUp: number;
  duration: number;
}> = ({ seedance, omni, longVideo, addsUp, duration }) => {
  const frame = useCurrentFrame();
  const exit = useExit(duration);

  // Phase A headline moves up and fades once the tile arrives
  const headOut = interpolate(frame - seedance, [0, 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  // Phase B → C: tile slides left when the cost card arrives
  const cardIn = useEnter(longVideo, 18);
  const tileX = interpolate(cardIn, [0, 1], [0, -470]);

  // Counter + block fill
  const fill = interpolate(frame - longVideo, [6, addsUp - longVideo], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.quad),
  });
  const minutes = Math.max(1, Math.round(fill * 30));
  const blocks = 28;
  const lit = Math.floor(fill * blocks);
  const stamped = frame >= addsUp;

  return (
    <AbsoluteFill style={exit}>
      <DarkBg />
      <Drift>
        {/* Phase A */}
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            opacity: 1 - headOut,
            filter: `blur(${headOut * 14}px)`,
            transform: `translateY(${-headOut * 80}px)`,
          }}
        >
          <div style={{ fontFamily, fontWeight: 800, fontSize: 100, color: C.text, letterSpacing: -2 }}>
            <BlurText text="Move like a real human" />
          </div>
          <PopIn delay={14} style={{ marginTop: 34 }}>
            <Pill variant="red" size={34}>
              <Icon name="sparkles" size={36} /> Realistic AI avatar
            </Pill>
          </PopIn>
        </AbsoluteFill>

        {/* Phase B: model tile */}
        {frame >= seedance && (
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
            <div
              style={{
                transform: `translateX(${tileX}px)`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <PopIn delay={seedance} from={0.4}>
                <AppTile size={260} bg="linear-gradient(145deg,#3b3b42,#141417)">
                  {/* generic video-model icon: Seedance has no logo of its own */}
                  <Icon name="video" size={140} color="#ff5a6e" stroke={1.9} />
                </AppTile>
              </PopIn>
              <div style={{ fontFamily, fontWeight: 800, fontSize: 64, color: C.text, marginTop: 38 }}>
                <BlurText text="Seedance 2.5" delay={seedance + 6} />
              </div>
              <div style={{ display: "flex", gap: 14, marginTop: 18 }}>
                <PopIn delay={seedance + 14}>
                  <Pill variant="glass" size={28}>Realistic motion</Pill>
                </PopIn>
                {frame >= omni && (
                  <PopIn delay={omni} x={-30}>
                    <Pill variant="red" size={28}>or Omni</Pill>
                  </PopIn>
                )}
              </div>
            </div>
          </AbsoluteFill>
        )}

        {/* Phase C: cost card */}
        {frame >= longVideo && (
          <div
            style={{
              position: "absolute",
              left: 790,
              top: 250,
              opacity: cardIn,
              filter: `blur(${(1 - cardIn) * 16}px)`,
              transform: `translateX(${(1 - cardIn) * 260}px) scale(${0.85 + cardIn * 0.15})`,
            }}
          >
            <GlassCard style={{ width: 860, padding: "52px 58px", position: "relative" }}>
              <div style={{ fontSize: 26, fontWeight: 600, letterSpacing: 4, color: C.textDim }}>
                LONG VIDEO
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 6 }}>
                <div style={{ fontSize: 108, fontWeight: 800, letterSpacing: -3, opacity: stamped ? 0.45 : 1 }}>
                  {minutes} min
                </div>
                <Pill variant="red" size={30} style={{ opacity: fill > 0.5 ? 1 : 0.35 }}>
                  <Icon name="dollar" size={30} /> Cost
                </Pill>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 18, marginTop: 34 }}>
                {new Array(blocks).fill(0).map((_, i) => (
                  <div
                    key={i}
                    style={{
                      height: 70,
                      borderRadius: 16,
                      background: i < lit ? (stamped ? C.redDim : C.red) : "rgba(255,255,255,0.06)",
                      boxShadow: i < lit && !stamped ? "0 6px 18px rgba(227,38,63,0.35)" : "none",
                    }}
                  />
                ))}
              </div>
            </GlassCard>
          </div>
        )}

        {/* Phase D: stamp */}
        {stamped && (
          <div style={{ position: "absolute", left: 1220, top: 560 }}>
            <Burst delay={addsUp} inner={260} outer={460} count={18} />
            <PopIn delay={addsUp} from={1.7} rotate={-12} blur={10}>
              <div
                style={{
                  transform: "translate(-50%,-50%) rotate(-7deg)",
                  padding: "24px 60px",
                  borderRadius: 24,
                  fontFamily,
                  fontWeight: 800,
                  fontSize: 84,
                  color: "#fff",
                  background: `linear-gradient(180deg, #f2475d, ${C.red} 50%, ${C.redDeep})`,
                  boxShadow: "0 24px 60px rgba(227,38,63,0.55), inset 0 2px 0 rgba(255,255,255,0.35)",
                  whiteSpace: "nowrap",
                }}
              >
                ADDS UP FAST
              </div>
            </PopIn>
          </div>
        )}
      </Drift>
    </AbsoluteFill>
  );
};
