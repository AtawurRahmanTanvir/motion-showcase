import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { B, mono, sans } from "../brand/brand";
import { Icon } from "../brand/icons";
import { GlassFrame, Mix, Rise, ramp } from "../styles/zinny/kit";
import { CardNote, DrawChart, GlowStage, IconTile, NeonCard, Tone } from "../styles/pinterest/kit";
import { Burst } from "../lexro/primitives";
import { Dimmer, useInOut } from "./parts";

// ---------- 0-11.4s: stat cards over the channel page (Pinterest stat-card row) ----------

const fmt = (v: number, dec = 0) => v.toFixed(dec);

const StatCard: React.FC<{ at: number; tone: Tone; label: string; render: (k: number) => string; countLen?: number }> = ({
  at,
  tone,
  label,
  render,
  countLen = 22,
}) => {
  const frame = useCurrentFrame();
  const q = ramp(frame, at, 16);
  const k = ramp(frame, at, countLen);
  return (
    <div style={{ opacity: q, filter: `blur(${(1 - q) * 14}px)`, transform: `translateY(${(1 - q) * 60}px) scale(${0.88 + q * 0.12})` }}>
      <NeonCard tone={tone} glow={0.9} style={{ width: 400, padding: "30px 34px 32px" }}>
        <div style={{ fontFamily: mono, fontSize: 26, fontWeight: 500, letterSpacing: 3, color: B.greyDim, textTransform: "uppercase" }}>{label}</div>
        <div style={{ fontFamily: sans, fontSize: 104, fontWeight: 800, letterSpacing: -4, lineHeight: 1.05, marginTop: 8 }}>{render(k)}</div>
      </NeonCard>
    </div>
  );
};

export const HookStats: React.FC<{ duration: number; videos: number; views: number; subs: number; money: number; months: number }> = ({
  duration,
  videos,
  views,
  subs,
  money,
  months,
}) => {
  const frame = useCurrentFrame();
  const { p } = useInOut(duration, 6, 10);
  const mP = ramp(frame, months, 14);
  return (
    <AbsoluteFill>
      {/* opaque from frame 0 so the source's opening watermark never shows */}
      <Dimmer duration={duration} inLen={1} />
      <AbsoluteFill style={{ opacity: p, alignItems: "center", justifyContent: "center" }}>
        <Rise at={0} y={16}>
          <div style={{ fontFamily: mono, fontSize: 30, fontWeight: 500, letterSpacing: 8, color: B.copperHi, marginBottom: 40, textAlign: "center" }}>
            ONE FACELESS CHANNEL
          </div>
        </Rise>
        <div style={{ display: "flex", gap: 30 }}>
          <StatCard at={videos} tone="copper" label="Videos" render={(k) => fmt(k * 19)} countLen={14} />
          <StatCard at={views} tone="white" label="Views" render={(k) => `${fmt(k * 26)}M+`} />
          <StatCard at={subs} tone="copper" label="Subscribers" render={(k) => `${fmt(k * 154)}K`} />
          <StatCard at={money} tone="red" label="Est. per month" render={(k) => `$${(k * 35.5).toFixed(1)}K`} />
        </div>
        <div style={{ height: 120, marginTop: 46 }}>
          {frame >= months && (
            <div style={{ opacity: mP, transform: `translateY(${(1 - mP) * 24}px) scale(${0.9 + mP * 0.1})` }}>
              <GlassFrame radius={999} pad="18px 44px" sheen={20}>
                <Mix text="In just *6 months*" size={60} weight={800} />
              </GlassFrame>
            </div>
          )}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- 12.7-20.6s: faceless explainer card, bottom-left (Zinny) ----------

export const FacelessCard: React.FC<{ duration: number; history: number; behavior: number; science: number; ink: number }> = ({
  duration,
  history,
  behavior,
  science,
  ink,
}) => {
  const frame = useCurrentFrame();
  const { p } = useInOut(duration);
  const rows = [
    { at: history, icon: "list" as const, text: "Human *history*" },
    { at: behavior, icon: "user" as const, text: "Human *behavior*" },
    { at: science, icon: "sparkles" as const, text: "Everyday *science*" },
  ];
  const inkP = ramp(frame, ink, 14);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(25deg, rgba(10,6,4,0.7) 0%, transparent 50%)", opacity: p }} />
      <div style={{ position: "absolute", left: 70, bottom: 95, opacity: p, transform: `translateY(${(1 - p) * 30}px)`, filter: `blur(${(1 - p) * 12}px)` }}>
        <GlassFrame radius={28} pad="24px 34px 28px" sheen={40}>
          <div style={{ fontFamily: mono, fontSize: 24, fontWeight: 500, letterSpacing: 3, color: B.greyDim }}>FACELESS EDUCATIONAL EXPLAINER</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 14 }}>
            {rows.map((r) => {
              const q = ramp(frame, r.at, 12);
              return (
                <div key={r.text} style={{ display: "flex", alignItems: "center", gap: 18, opacity: q, transform: `translateX(${(1 - q) * -24}px)` }}>
                  <Icon name={r.icon} size={42} color={B.copperHi} stroke={2.4} />
                  <Mix text={r.text} size={50} />
                </div>
              );
            })}
          </div>
          <div style={{ borderTop: `2px solid ${B.line}`, marginTop: 18, paddingTop: 14, opacity: inkP }}>
            <Mix text="Just like *Ink Explainer*" size={46} />
          </div>
        </GlassFrame>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 12.7-24.8s: caption row under the shrunk channel page (words appear as spoken) ----------

export const FacelessRow: React.FC<{ duration: number; marks: number[]; build: number }> = ({ duration, marks, build }) => {
  const frame = useCurrentFrame();
  const { p } = useInOut(duration);
  const swap = ramp(frame, build, 12);
  const items = [
    { icon: "user" as const, text: "Faceless *explainer*" },
    { icon: "list" as const, text: "Human *history*" },
    { icon: "user" as const, text: "Human *behavior*" },
    { icon: "sparkles" as const, text: "Everyday *science*" },
    { icon: "play" as const, text: "Like *Ink Explainer*" },
  ];
  return (
    <AbsoluteFill style={{ opacity: p }}>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 95 }}>
        <div style={{ position: "relative", height: 84, width: 1840, display: "flex", justifyContent: "center" }}>
          <div style={{ position: "absolute", display: "flex", gap: 10, opacity: 1 - swap, filter: `blur(${swap * 12}px)` }}>
            {items.map((it, i) => {
              const q = ramp(frame, marks[i], 12);
              return (
                <div key={it.text} style={{ opacity: q, transform: `translateY(${(1 - q) * 30}px)`, filter: `blur(${(1 - q) * 10}px)` }}>
                  <GlassFrame radius={999} pad="10px 22px" sheen={i * 25}>
                    <Mix text={it.text} size={34} />
                  </GlassFrame>
                </div>
              );
            })}
          </div>
          {frame >= build && (
            <div style={{ position: "absolute", opacity: swap, transform: `translateY(${(1 - swap) * 24}px)` }}>
              <GlassFrame radius={999} pad="12px 44px 16px" sheen={10}>
                <Mix text="Build a channel like this *with AI*" size={52} weight={800} />
              </GlassFrame>
            </div>
          )}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- 24.8-34.3s: checklist as a left column beside the framed footage ----------

export const PromiseColumn: React.FC<{ duration: number; script: number; voice: number; capcut: number }> = ({ duration, script, voice, capcut }) => {
  const frame = useCurrentFrame();
  const { p } = useInOut(duration);
  const rows = [
    { at: script, text: "Claude writes your *script*" },
    { at: voice, text: "Voiceover synced to *every image*" },
    { at: capcut, text: "Claude builds your *CapCut* timeline" },
  ];
  return (
    <AbsoluteFill style={{ opacity: p }}>
      <div style={{ position: "absolute", left: 60, top: 170, width: 550 }}>
        <div style={{ fontFamily: mono, fontSize: 26, fontWeight: 500, letterSpacing: 4, color: B.copperHi, marginBottom: 22 }}>BUILT WITH AI</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {rows.map((r) => {
            const q = ramp(frame, r.at, 12);
            const tick = ramp(frame, r.at + 4, 10);
            return (
              <div key={r.text} style={{ opacity: 0.2 + q * 0.8, transform: `translateX(${(1 - q) * -30}px)`, filter: `blur(${(1 - q) * 6}px)` }}>
                <GlassFrame radius={24} pad="20px 24px" sheen={r.at}>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 18 }}>
                    <div
                      style={{
                        flexShrink: 0,
                        width: 48,
                        height: 48,
                        marginTop: 4,
                        borderRadius: 14,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        border: `2.5px solid ${tick > 0.5 ? B.copperHi : "rgba(255,214,186,0.35)"}`,
                        background: tick > 0.5 ? "rgba(224,122,69,0.25)" : "transparent",
                        boxShadow: tick > 0.5 ? `0 0 16px ${B.copperGlow}` : "none",
                      }}
                    >
                      <div style={{ transform: `scale(${tick})` }}>
                        <Icon name="check" size={34} color="#fff" stroke={3} />
                      </div>
                    </div>
                    <div style={{ whiteSpace: "normal" }}>
                      <Mix text={r.text} size={44} style={{ whiteSpace: "normal", lineHeight: 1.15 }} />
                    </div>
                  </div>
                </GlassFrame>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- (old) 24.8-34.3s: what you'll get, ticked on the words (Zinny) ----------

export const PromiseChecklist: React.FC<{ duration: number; script: number; voice: number; capcut: number }> = ({ duration, script, voice, capcut }) => {
  const frame = useCurrentFrame();
  const { p } = useInOut(duration);
  const rows = [
    { at: script, text: "Claude writes your *script*" },
    { at: voice, text: "Voiceover synced to *every image*" },
    { at: capcut, text: "Claude builds your *CapCut timeline*" },
  ];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(25deg, rgba(10,6,4,0.7) 0%, transparent 50%)", opacity: p }} />
      <div style={{ position: "absolute", left: 70, bottom: 95, opacity: p, transform: `translateY(${(1 - p) * 30}px)`, filter: `blur(${(1 - p) * 12}px)` }}>
        <GlassFrame radius={28} pad="24px 34px 26px" sheen={10}>
          <div style={{ fontFamily: mono, fontSize: 24, fontWeight: 500, letterSpacing: 3, color: B.greyDim }}>BUILT WITH AI</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 14 }}>
            {rows.map((r) => {
              const q = ramp(frame, r.at, 12);
              const tick = ramp(frame, r.at + 4, 10);
              return (
                <div key={r.text} style={{ display: "flex", alignItems: "center", gap: 18, opacity: 0.25 + q * 0.75 }}>
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 14,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      border: `2.5px solid ${tick > 0.5 ? B.copperHi : "rgba(255,214,186,0.35)"}`,
                      background: tick > 0.5 ? "rgba(224,122,69,0.25)" : "transparent",
                      boxShadow: tick > 0.5 ? `0 0 16px ${B.copperGlow}` : "none",
                    }}
                  >
                    <div style={{ transform: `scale(${tick})` }}>
                      <Icon name="check" size={34} color="#fff" stroke={3} />
                    </div>
                  </div>
                  <Mix text={r.text} size={48} />
                </div>
              );
            })}
          </div>
        </GlassFrame>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 34.3-41.4s and 288.4-296.5s: the Flow mistake (Pinterest red card) ----------

export const MistakeCard: React.FC<{ duration: number; title: string; reveal: number; instead?: number; overSource?: boolean }> = ({
  duration,
  title,
  reveal,
  instead,
  overSource = true,
}) => {
  const frame = useCurrentFrame();
  const { p } = useInOut(duration, 12, 10);
  const shake = frame >= reveal && frame < reveal + 8 ? Math.sin(frame * 2.3) * (8 - (frame - reveal)) : 0;
  const iP = instead !== undefined ? ramp(frame, instead, 14) : 0;
  return (
    <AbsoluteFill>
      {overSource ? (
        <Dimmer duration={duration} />
      ) : (
        <AbsoluteFill style={{ opacity: p }}>
          <GlowStage y={55} />
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ opacity: p, alignItems: "center", justifyContent: "center", perspective: 1800 }}>
        <div style={{ transform: `rotateY(${interpolate(frame, [0, duration], [10, 2])}deg) rotateX(5deg) scale(${0.9 + p * 0.1}) translateX(${shake}px)` }}>
          <NeonCard tone="red" style={{ width: 1180, padding: "40px 48px 40px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
              <IconTile tone="red" size={96}>
                <Icon name="alert" size={54} color="#fff" stroke={2.4} />
              </IconTile>
              <div>
                <div style={{ fontFamily: mono, fontSize: 26, fontWeight: 500, letterSpacing: 4, color: "#ff8a98" }}>GOOGLE FLOW</div>
                <div style={{ fontFamily: sans, fontSize: 66, fontWeight: 800, letterSpacing: -2, lineHeight: 1.05 }}>{title}</div>
              </div>
            </div>
            <div style={{ marginTop: 30, marginBottom: 24 }}>
              <DrawChart values={[0.9, 0.86, 0.82, 0.8, 0.7, 0.62, 0.5, 0.42, 0.3, 0.22]} at={reveal - 10} len={30} width={1080} height={200} tone="red" level={0.75} levelLabel="IMAGE QUALITY" />
            </div>
            <CardNote tone="red">Quietly ruins your image quality</CardNote>
          </NeonCard>
        </div>
        {instead !== undefined && (
          <div style={{ marginTop: 40, opacity: iP, transform: `translateY(${(1 - iP) * 24}px)` }}>
            <GlassFrame radius={999} pad="16px 40px" sheen={30}>
              <Mix text="Here's what I do *instead*" size={50} weight={800} />
            </GlassFrame>
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- 43.8-49.1s: easiest / fastest / cheapest (ai-trends plates, brand colours) ----------

export const EasyFastCheap: React.FC<{ duration: number; easiest: number; fastest: number; cheapest: number }> = ({
  duration,
  easiest,
  fastest,
  cheapest,
}) => {
  const frame = useCurrentFrame();
  const { p } = useInOut(duration);
  const items = [
    { at: easiest, text: "EASIEST" },
    { at: fastest, text: "FASTEST" },
    { at: cheapest, text: "CHEAPEST" },
  ];
  return (
    <AbsoluteFill style={{ opacity: p }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 55%, rgba(10,6,4,0.6) 100%)" }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 95 }}>
        <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
          {items.map((it, i) => {
            const q = ramp(frame, it.at, 12);
            const last = i === items.length - 1;
            return (
              <div key={it.text} style={{ position: "relative", opacity: q, transform: `translateY(${(1 - q) * 70}px) scale(${0.6 + q * 0.4})`, filter: `blur(${(1 - q) * 12}px)` }}>
                {last && (
                  <div style={{ position: "absolute", left: "50%", top: "50%" }}>
                    <Burst delay={it.at} inner={160} outer={280} color={B.copper} />
                  </div>
                )}
                <div
                  style={{
                    position: "relative",
                    padding: "12px 38px 14px",
                    borderRadius: 20,
                    fontFamily: sans,
                    fontWeight: 800,
                    fontSize: 64,
                    letterSpacing: -1,
                    color: "#fff",
                    background: last
                      ? `linear-gradient(180deg, ${B.copperHi}, ${B.copper} 50%, ${B.copperDeep})`
                      : "linear-gradient(180deg, rgba(84,62,48,0.92), rgba(26,19,14,0.95))",
                    border: last ? "2.5px solid rgba(255,214,186,0.7)" : "2.5px solid rgba(255,214,186,0.4)",
                    boxShadow: last ? `0 18px 44px ${B.copperGlow}, inset 0 3px 0 rgba(255,255,255,0.35)` : "0 18px 40px rgba(0,0,0,0.6), inset 0 2px 0 rgba(255,255,255,0.2)",
                    textShadow: "0 3px 0 rgba(0,0,0,0.4)",
                  }}
                >
                  {it.text}
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
