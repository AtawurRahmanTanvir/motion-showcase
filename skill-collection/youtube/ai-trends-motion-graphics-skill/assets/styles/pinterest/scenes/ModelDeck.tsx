import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { B, mono, sans } from "../../../brand/brand";
import { Icon } from "../../../brand/icons";
import { CardNote, Deck, DrawChart, GlowStage, IconTile, NeonCard, Tone, ramp, useOut } from "../kit";

// "…usually means using a model like Seedance 2.5 or Omni."
// A deck of model cards; each card draws its own chart; the deck shuffles on "or Omni".
const ModelCard: React.FC<{ tone: Tone; name: string; sub: string; note: string; values: number[]; drawAt: number }> = ({
  tone,
  name,
  sub,
  note,
  values,
  drawAt,
}) => (
  <NeonCard tone={tone} style={{ width: 860, padding: "36px 40px 34px" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
      <IconTile tone={tone}>
        <Icon name="video" size={46} color="#fff" stroke={2.3} />
      </IconTile>
      <div>
        <div style={{ fontFamily: sans, fontSize: 56, fontWeight: 800, letterSpacing: -1.5, lineHeight: 1.05 }}>{name}</div>
        <div style={{ fontFamily: mono, fontSize: 24, fontWeight: 500, color: B.greyDim, marginTop: 6 }}>{sub}</div>
      </div>
    </div>
    <div style={{ marginTop: 30, marginBottom: 26 }}>
      <DrawChart values={values} at={drawAt} len={34} width={780} height={210} tone={tone} level={0.72} levelLabel="REAL HUMAN" />
    </div>
    <CardNote tone={tone}>{note}</CardNote>
  </NeonCard>
);

export const ModelDeck: React.FC<{ omni: number; duration: number }> = ({ omni, duration }) => {
  const frame = useCurrentFrame();
  const out = useOut(duration);
  const inP = ramp(frame, 0, 18);

  return (
    <AbsoluteFill style={out}>
      <GlowStage x={50} y={65} />
      <div style={{ position: "absolute", left: 110, top: 300, width: 640 }}>
        <div style={{ opacity: ramp(frame, 2, 14), fontFamily: mono, fontSize: 28, fontWeight: 500, letterSpacing: 5, color: B.copperHi }}>
          USUALLY MEANS
        </div>
        <div
          style={{
            opacity: ramp(frame, 6, 14),
            transform: `translateY(${(1 - ramp(frame, 6, 14)) * 20}px)`,
            fontFamily: sans,
            fontSize: 92,
            fontWeight: 800,
            letterSpacing: -3,
            lineHeight: 1.02,
            color: B.white,
            marginTop: 18,
          }}
        >
          A realistic
          <br />
          motion <span style={{ color: B.copperHi }}>model</span>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          right: 140,
          top: 250,
          opacity: inP,
          transform: `translateY(${(1 - inP) * 120}px) rotateY(-8deg)`,
          filter: `blur(${(1 - inP) * 14}px)`,
        }}
      >
        <Deck
          width={860}
          switchAt={[0, omni]}
          cards={[
            <ModelCard key="s" tone="copper" name="Seedance 2.5" sub="video model" note="Moves like a real person" values={[0.1, 0.18, 0.15, 0.3, 0.42, 0.38, 0.55, 0.62, 0.7, 0.78, 0.86]} drawAt={8} />,
            <ModelCard key="o" tone="white" name="Omni" sub="video model" note="Same realism, same idea" values={[0.12, 0.2, 0.28, 0.25, 0.4, 0.5, 0.48, 0.64, 0.74, 0.8, 0.84]} drawAt={omni + 6} />,
            <ModelCard key="x" tone="red" name="Realistic models" sub="video models" note="Priced per second" values={[0.1, 0.1]} drawAt={9999} />,
          ]}
        />
      </div>
    </AbsoluteFill>
  );
};
