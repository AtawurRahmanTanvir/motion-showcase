import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { B, mono, sans } from "../brand/brand";
import { Icon } from "../brand/icons";
import { Chip, CopperStage, GhostWord, GlassFrame, Mix, Rise, ramp } from "../styles/zinny/kit";

// Shared building blocks for V43. Everything is brand kit; devices come from the style kits.
// Tutorial overlays stay simple: one glass chip at a time, bottom-left, ≥95px above the bottom edge.

type IconName = React.ComponentProps<typeof Icon>["name"];

/** Fade in at 0 and out over the last frames of a Sequence. */
export const useInOut = (duration: number, inLen = 12, outLen = 9) => {
  const frame = useCurrentFrame();
  const i = inLen <= 1 ? 1 : ramp(frame, 0, inLen);
  const o = ramp(frame, duration - outLen, outLen, Easing.in(Easing.cubic));
  return { p: i * (1 - o), outP: o };
};

/** Darkens + blurs the source underneath and adds copper light, so a card can sit over a busy screen. */
export const Dimmer: React.FC<{ duration: number; amount?: number; inLen?: number }> = ({ duration, amount = 1, inLen = 10 }) => {
  const { p } = useInOut(duration, inLen, 10);
  return (
    <AbsoluteFill
      style={{
        opacity: p * amount,
        backdropFilter: "blur(14px) brightness(0.45)",
        background:
          "radial-gradient(ellipse 70% 70% at 50% 60%, rgba(160,64,24,0.35), transparent 70%), rgba(12,8,6,0.45)",
      }}
    />
  );
};

/** Bottom-left glass step chip: "03  ElevenLabs key → *.env*". */
export const StepChip: React.FC<{ duration: number; num?: string; icon?: IconName; text: string; kicker?: string }> = ({
  duration,
  num,
  icon,
  text,
  kicker,
}) => {
  const { p } = useInOut(duration);
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 70,
          bottom: 95,
          opacity: p,
          filter: `blur(${(1 - p) * 12}px)`,
          transform: `translateY(${(1 - p) * 30}px)`,
        }}
      >
        <GlassFrame radius={24} pad="18px 30px 20px" sheen={30}>
          {kicker && (
            <div style={{ fontFamily: mono, fontSize: 24, fontWeight: 500, letterSpacing: 3, color: B.greyDim, textTransform: "uppercase", marginBottom: 4 }}>
              {kicker}
            </div>
          )}
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            {num && (
              <span
                style={{
                  fontFamily: mono,
                  fontSize: 32,
                  fontWeight: 500,
                  color: B.copperHi,
                  padding: "4px 12px",
                  borderRadius: 10,
                  border: "2px solid rgba(243,160,111,0.6)",
                }}
              >
                {num}
              </span>
            )}
            {icon && <Icon name={icon} size={46} color={B.copperHi} stroke={2.4} />}
            <Mix text={text} size={50} />
          </div>
        </GlassFrame>
      </div>
    </AbsoluteFill>
  );
};

/** Row of glass chips along the bottom; chip i appears at marks[i]. Layout is reserved from frame 0. */
export const ChipRow: React.FC<{
  duration: number;
  marks: number[];
  items: { icon?: IconName; text: string }[];
  header?: string;
  size?: number;
}> = ({ duration, marks, items, header, size = 40 }) => {
  const frame = useCurrentFrame();
  const { p } = useInOut(duration);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 58%, rgba(10,6,4,0.6) 100%)", opacity: p }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 95 }}>
        {header && (
          <div style={{ opacity: p, transform: `translateY(${(1 - p) * 20}px)`, marginBottom: 20 }}>
            <GlassFrame radius={24} pad="12px 34px 16px" sheen={50}>
              <Mix text={header} size={54} weight={800} />
            </GlassFrame>
          </div>
        )}
        <div style={{ display: "flex", gap: 18, opacity: p }}>
          {items.map((it, i) => {
            const q = ramp(frame, marks[i], 14);
            return (
              <div key={it.text} style={{ opacity: q, filter: `blur(${(1 - q) * 12}px)`, transform: `translateY(${(1 - q) * 40}px) scale(${0.85 + q * 0.15})` }}>
                <Chip size={size} icon={it.icon ? <Icon name={it.icon} size={size} color={B.copperHi} stroke={2.4} /> : undefined}>
                  <span style={{ fontFamily: sans, fontSize: size, fontWeight: 700 }}>{it.text}</span>
                </Chip>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Zinny chapter card: mono kicker, glass number tile, ghost word, mixed title. */
export const ChapterCard: React.FC<{ duration: number; kicker: string; num: string; ghost: string; title: string }> = ({
  duration,
  kicker,
  num,
  ghost,
  title,
}) => {
  const frame = useCurrentFrame();
  const { p } = useInOut(duration, 8, 8);
  const zoom = 1 + ramp(frame, 0, duration) * 0.04;
  return (
    <AbsoluteFill style={{ opacity: p }}>
      <CopperStage />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", transform: `scale(${zoom})` }}>
        <div style={{ position: "absolute", top: 360 }}>
          <GhostWord text={ghost} at={2} size={320} />
        </div>
        <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Rise at={0} y={14}>
            <div style={{ fontFamily: mono, fontSize: 30, fontWeight: 500, letterSpacing: 8, color: B.greyDim }}>{kicker}</div>
          </Rise>
          <Rise at={3} from={0.7} style={{ marginTop: 22 }}>
            <GlassFrame radius={34} pad="18px 46px 22px" sheen={20}>
              <span style={{ fontFamily: sans, fontSize: 120, fontWeight: 800, lineHeight: 1 }}>{num}</span>
            </GlassFrame>
          </Rise>
          <Rise at={8} style={{ marginTop: 34 }}>
            <Mix text={title} size={104} weight={800} />
          </Rise>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Centered emphasis line over the presenter / screen (big, bottom-centre). */
export const PunchLine: React.FC<{ duration: number; text: string; size?: number }> = ({ duration, text, size = 64 }) => {
  const { p } = useInOut(duration);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 95 }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 60%, rgba(10,6,4,0.55) 100%)", opacity: p }} />
      <div style={{ opacity: p, filter: `blur(${(1 - p) * 14}px)`, transform: `translateY(${(1 - p) * 30}px) scale(${0.92 + p * 0.08})` }}>
        <GlassFrame radius={30} pad="20px 44px 24px" sheen={10}>
          <Mix text={text} size={size} weight={800} />
        </GlassFrame>
      </div>
    </AbsoluteFill>
  );
};
