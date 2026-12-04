import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { B, mono, sans } from "../brand/brand";
import { Icon } from "../brand/icons";
import { Bar, Card, FocusIn, Label, WarmStage, defocus, ramp } from "../styles/mattloui/kit";
import { NeonCard, Tone } from "../styles/pinterest/kit";
import { GlassFrame, Mix } from "../styles/zinny/kit";
import { Burst } from "../lexro/primitives";
import { Dimmer, useInOut } from "../v43/parts";
import { WhaleShot, WhaleShotKind } from "../components/WhaleKit";

// V44 (Depth POV breakdown) scenes. Brand kit only; devices from the approved styles.

/** *word* → copper. */
const Accent: React.FC<{ text: string; size: number; weight?: number; color?: string }> = ({ text, size, weight = 800, color = B.copperHi }) => (
  <span style={{ fontFamily: sans, fontSize: size, fontWeight: weight, letterSpacing: -size * 0.025, color: B.white, whiteSpace: "nowrap" }}>
    {text.split(/(\*[^*]+\*)/).map((p, i) =>
      p.startsWith("*") ? (
        <span key={i} style={{ color }}>
          {p.slice(1, -1)}
        </span>
      ) : (
        <span key={i}>{p}</span>
      ),
    )}
  </span>
);

const Reveal: React.FC<{ at: number; y?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, y = 20, children, style }) => {
  const frame = useCurrentFrame();
  const q = ramp(frame, at, 14);
  return <div style={{ opacity: q, filter: `blur(${(1 - q) * 10}px)`, transform: `translateY(${(1 - q) * y}px)`, ...style }}>{children}</div>;
};

// ---------- hook: channel stats over the blurred channel page (Pinterest stat cards) ----------

const Stat: React.FC<{ at: number; tone: Tone; label: string; render: (k: number) => string }> = ({ at, tone, label, render }) => {
  const frame = useCurrentFrame();
  const q = ramp(frame, at, 16);
  const k = ramp(frame, at, 22);
  return (
    <div style={{ opacity: q, filter: `blur(${(1 - q) * 14}px)`, transform: `translateY(${(1 - q) * 60}px) scale(${0.88 + q * 0.12})` }}>
      <NeonCard tone={tone} glow={0.9} style={{ width: 410, padding: "30px 34px 32px" }}>
        <div style={{ fontFamily: mono, fontSize: 26, fontWeight: 500, letterSpacing: 3, color: B.greyDim, textTransform: "uppercase" }}>{label}</div>
        <div style={{ fontFamily: sans, fontSize: 100, fontWeight: 800, letterSpacing: -4, lineHeight: 1.05, marginTop: 8 }}>{render(k)}</div>
      </NeonCard>
    </div>
  );
};

export const HookStats: React.FC<{ duration: number; v1: number; v2: number; money: number; age: number }> = ({ duration, v1, v2, money, age }) => {
  const frame = useCurrentFrame();
  const { p } = useInOut(duration, 8, 10);
  const aP = ramp(frame, age, 14);
  return (
    <AbsoluteFill>
      <Dimmer duration={duration} inLen={8} />
      <AbsoluteFill style={{ opacity: p, alignItems: "center", justifyContent: "center" }}>
        <Reveal at={0}>
          <div style={{ fontFamily: mono, fontSize: 30, fontWeight: 500, letterSpacing: 8, color: B.copperHi, marginBottom: 40 }}>ONE NEW CHANNEL</div>
        </Reveal>
        <div style={{ display: "flex", gap: 30 }}>
          <Stat at={v1} tone="copper" label="Video 1" render={(k) => `${Math.round(k * 547)}K`} />
          <Stat at={v2} tone="white" label="Video 2" render={(k) => `${(k * 6.7).toFixed(1)}M`} />
          <Stat at={money} tone="red" label="Est. per month" render={(k) => `$${Math.round(k * 23)}K`} />
        </div>
        <div style={{ height: 120, marginTop: 46 }}>
          {frame >= age && (
            <div style={{ opacity: aP, transform: `translateY(${(1 - aP) * 24}px) scale(${0.9 + aP * 0.1})` }}>
              <GlassFrame radius={999} pad="18px 44px" sheen={20}>
                <Mix text="On a *2-week-old* channel" size={60} weight={800} />
              </GlassFrame>
            </div>
          )}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- caption row below the framed footage, chips appear as spoken, then one line replaces them ----------

export const CaptionRow: React.FC<{ duration: number; items: string[]; marks: number[]; swapText?: string; swapAt?: number }> = ({
  duration,
  items,
  marks,
  swapText,
  swapAt,
}) => {
  const frame = useCurrentFrame();
  const { p } = useInOut(duration);
  const swap = swapAt !== undefined ? ramp(frame, swapAt, 12) : 0;
  return (
    <AbsoluteFill style={{ opacity: p, alignItems: "center", justifyContent: "flex-end", paddingBottom: 95 }}>
      <div style={{ position: "relative", height: 84, width: 1840, display: "flex", justifyContent: "center" }}>
        <div style={{ position: "absolute", display: "flex", gap: 12, opacity: 1 - swap, filter: `blur(${swap * 12}px)` }}>
          {items.map((t, i) => {
            const q = ramp(frame, marks[i], 12);
            return (
              <div key={t} style={{ opacity: q, transform: `translateY(${(1 - q) * 30}px)`, filter: `blur(${(1 - q) * 10}px)` }}>
                <GlassFrame radius={999} pad="10px 26px" sheen={i * 25}>
                  <Mix text={t} size={38} />
                </GlassFrame>
              </div>
            );
          })}
        </div>
        {swapText && swapAt !== undefined && frame >= swapAt && (
          <div style={{ position: "absolute", opacity: swap, transform: `translateY(${(1 - swap) * 24}px)` }}>
            <GlassFrame radius={999} pad="12px 44px 16px" sheen={10}>
              <Mix text={swapText} size={52} weight={800} />
            </GlassFrame>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

// ---------- "luck doesn't hit twice" → "a formula" (ai-trends plates, brand colours) ----------

export const LuckFormula: React.FC<{ duration: number; luck: number; twice: number; formula: number }> = ({ duration, luck, twice, formula }) => {
  const frame = useCurrentFrame();
  const { p } = useInOut(duration);
  const strike = ramp(frame, twice, 10);
  const fq = ramp(frame, formula, 12);
  const lq = ramp(frame, luck, 12);
  const plate = (bg: string, border: string): React.CSSProperties => ({
    position: "relative",
    padding: "12px 40px 14px",
    borderRadius: 20,
    fontFamily: sans,
    fontWeight: 800,
    fontSize: 66,
    letterSpacing: -1,
    color: "#fff",
    background: bg,
    border,
    textShadow: "0 3px 0 rgba(0,0,0,0.4)",
  });
  return (
    <AbsoluteFill style={{ opacity: p }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 55%, rgba(10,6,4,0.6) 100%)" }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 95 }}>
        <div style={{ display: "flex", gap: 24, alignItems: "center" }}>
          <div style={{ opacity: lq * (1 - strike * 0.4), transform: `translateY(${(1 - lq) * 60}px) scale(${0.7 + lq * 0.3})` }}>
            <div style={{ ...plate("linear-gradient(180deg, rgba(84,62,48,0.92), rgba(26,19,14,0.95))", "2.5px solid rgba(255,214,186,0.4)") }}>
              JUST LUCK?
              <div style={{ position: "absolute", left: 20, right: 20, top: "52%", height: 7, borderRadius: 4, background: B.red, transform: `scaleX(${strike})`, transformOrigin: "left" }} />
            </div>
          </div>
          {frame >= formula && (
            <div style={{ position: "relative", opacity: fq, transform: `translateY(${(1 - fq) * 60}px) scale(${0.6 + fq * 0.4}) rotate(-3deg)` }}>
              <div style={{ position: "absolute", left: "50%", top: "50%" }}>
                <Burst delay={formula} inner={170} outer={290} color={B.copper} />
              </div>
              <div style={plate(`linear-gradient(180deg, ${B.copperHi}, ${B.copper} 50%, ${B.copperDeep})`, "2.5px solid rgba(255,214,186,0.7)")}>A REAL FORMULA</div>
            </div>
          )}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- presenter chip with the real Claude mark ----------

export const SkillChip: React.FC<{ duration: number; text: string; kicker?: string }> = ({ duration, text, kicker }) => {
  const { p } = useInOut(duration);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 70, bottom: 95, opacity: p, filter: `blur(${(1 - p) * 12}px)`, transform: `translateY(${(1 - p) * 30}px)` }}>
        <GlassFrame radius={24} pad="18px 30px 20px" sheen={30}>
          {kicker && <div style={{ fontFamily: mono, fontSize: 24, fontWeight: 500, letterSpacing: 3, color: B.greyDim, textTransform: "uppercase", marginBottom: 6 }}>{kicker}</div>}
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{ position: "relative", width: 64, height: 64, borderRadius: 16, overflow: "hidden", background: "#f1ede6", flexShrink: 0 }}>
              <Img src={staticFile("v43/claude-logo.jpg")} style={{ position: "absolute", maxWidth: "none", height: 128, width: 246, left: 32 - (130 * 128) / 384, top: 32 - (190 * 128) / 384 }} />
            </div>
            <Mix text={text} size={50} />
          </div>
        </GlassFrame>
      </div>
    </AbsoluteFill>
  );
};

// ---------- full-frame numbered reason card (Matt Loui) ----------

export const ReasonCard: React.FC<{ duration: number; num: string; title: string; lines: { at: number; text: string; strike?: boolean }[]; kicker?: string }> = ({
  duration,
  num,
  title,
  lines,
  kicker = "Why it went viral",
}) => {
  const frame = useCurrentFrame();
  const { p } = useInOut(duration, 8, 8);
  return (
    <AbsoluteFill style={{ opacity: p }}>
      <WarmStage />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", transform: `scale(${1 + ramp(frame, 0, duration) * 0.03})` }}>
        <FocusIn at={0}>
          <Card active={ramp(frame, 6, 14)} style={{ width: 1240, padding: "40px 54px 46px" }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Label>{kicker}</Label>
              <span style={{ fontFamily: mono, fontSize: 30, fontWeight: 500, color: B.copperHi }}>{num} / 05</span>
            </div>
            <div style={{ marginTop: 14 }}>
              <Accent text={title} size={88} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 18, marginTop: 30 }}>
              {lines.map((l) => {
                const q = ramp(frame, l.at, 14);
                const s = l.strike ? ramp(frame, l.at + 18, 10) : 0;
                return (
                  <div key={l.text} style={{ display: "flex", alignItems: "center", gap: 18, opacity: q * (1 - s * 0.45), transform: `translateX(${(1 - q) * -24}px)`, filter: `blur(${(1 - q) * 8}px)` }}>
                    <Icon name={l.strike ? "alert" : "check"} size={44} color={l.strike ? "#ff7a8a" : B.copperHi} stroke={2.8} />
                    <span style={{ position: "relative" }}>
                      <Accent text={l.text} size={52} weight={700} />
                      {l.strike && <span style={{ position: "absolute", left: -6, right: -6, top: "52%", height: 6, borderRadius: 3, background: B.red, transform: `scaleX(${s})`, transformOrigin: "left" }} />}
                    </span>
                  </div>
                );
              })}
            </div>
          </Card>
        </FocusIn>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- one colour, one word: thumbnail-text demo ----------

export const OneWordCard: React.FC<{ duration: number; title: number }> = ({ duration, title }) => {
  const frame = useCurrentFrame();
  const { p } = useInOut(duration, 8, 8);
  const red = ramp(frame, 6, 14);
  const tP = ramp(frame, title, 14);
  return (
    <AbsoluteFill style={{ opacity: p }}>
      <WarmStage />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <Label style={{ marginBottom: 30 }}>One colour · one word</Label>
        <div style={{ fontFamily: sans, fontSize: 170, fontWeight: 800, letterSpacing: -6, color: B.white, opacity: 1 - tP * 0.75, transform: `scale(${1 - tP * 0.25})` }}>
          IT HEARS{" "}
          <span style={{ color: interpolate(red, [0, 1], [0, 1]) > 0.5 ? B.red : B.white, textShadow: `0 0 ${red * 40}px rgba(227,38,63,0.6)` }}>YOU</span>
        </div>
        <div style={{ height: 140, marginTop: 10 }}>
          {frame >= title && (
            <div style={{ opacity: tP, transform: `translateY(${(1 - tP) * 30}px)`, filter: `blur(${(1 - tP) * 10}px)` }}>
              <Card active={1} style={{ padding: "22px 46px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
                  <span style={{ fontFamily: mono, fontSize: 34, color: B.copperHi }}>02</span>
                  <Accent text="The title is about *YOU*" size={66} />
                </div>
              </Card>
            </div>
          )}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- loop: last line = first line ----------

export const LoopCard: React.FC<{ duration: number; danger: number; last: number; different: number }> = ({ duration, danger, last, different }) => {
  const frame = useCurrentFrame();
  const { p } = useInOut(duration, 8, 8);
  const loop = ramp(frame, last, 30);
  const dP = ramp(frame, different, 14);
  const R = 150;
  const C = 2 * Math.PI * R;
  return (
    <AbsoluteFill style={{ opacity: p }}>
      <WarmStage />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <Reveal at={danger}>
          <Accent text="We're the *danger*" size={100} />
        </Reveal>
        <div style={{ display: "flex", alignItems: "center", gap: 50, marginTop: 50 }}>
          <Reveal at={last}>
            <Card style={{ padding: "22px 36px" }}>
              <Accent text="First line" size={48} />
            </Card>
          </Reveal>
          <svg width={2 * R + 20} height={2 * R + 20} style={{ overflow: "visible", opacity: ramp(frame, last, 10) }}>
            <circle cx={R + 10} cy={R + 10} r={R} stroke="rgba(255,214,186,0.18)" strokeWidth={10} fill="none" />
            <circle
              cx={R + 10}
              cy={R + 10}
              r={R}
              stroke={B.copper}
              strokeWidth={10}
              fill="none"
              strokeLinecap="round"
              strokeDasharray={C}
              strokeDashoffset={C * (1 - loop)}
              transform={`rotate(-90 ${R + 10} ${R + 10})`}
              style={{ filter: `drop-shadow(0 0 12px ${B.copperGlow})` }}
            />
            <text x={R + 10} y={R + 26} textAnchor="middle" fill="#fff" fontFamily={sans} fontWeight={800} fontSize={44}>
              = again
            </text>
          </svg>
          <Reveal at={last + 14}>
            <Card active={loop} style={{ padding: "22px 36px" }}>
              <Accent text="*Last* line" size={48} />
            </Card>
          </Reveal>
        </div>
        <div style={{ height: 90, marginTop: 40, opacity: dP, transform: `translateY(${(1 - dP) * 20}px)` }}>
          <Accent text="…but it means something *totally different*" size={52} weight={700} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- 04 pacing: counters ----------

export const PacingCard: React.FC<{ duration: number; every4: number; sentences: number; cuts: number }> = ({ duration, every4, sentences, cuts }) => {
  const frame = useCurrentFrame();
  const { p } = useInOut(duration, 8, 8);
  const tiles = [
    { at: every4, big: "4s", label: "New picture every", count: undefined as number | undefined },
    { at: sentences, big: "", label: "Sentences in 10 min", count: 143 },
    { at: cuts, big: "", label: "Real cuts", count: 57 },
  ];
  const active = tiles.filter((t) => frame >= t.at).length - 1;
  return (
    <AbsoluteFill style={{ opacity: p }}>
      <WarmStage />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <FocusIn at={0}>
          <div style={{ display: "flex", alignItems: "center", gap: 22, marginBottom: 46 }}>
            <span style={{ fontFamily: mono, fontSize: 34, color: B.copperHi, padding: "4px 14px", borderRadius: 12, border: "2.5px solid rgba(243,160,111,0.75)" }}>04</span>
            <Accent text="Pacing: *almost no cuts*" size={86} />
          </div>
        </FocusIn>
        <div style={{ display: "flex", gap: 30 }}>
          {tiles.map((t, i) => {
            const q = ramp(frame, t.at, 14);
            const k = ramp(frame, t.at, 26);
            const isA = i === active;
            return (
              <div key={t.label} style={{ opacity: 0.2 + q * 0.8, transform: `translateY(${(1 - q) * 30}px)`, ...defocus(isA || active < 0 ? 0 : 0.35 * q) }}>
                <Card active={isA ? q : 0} style={{ width: 470, padding: "34px 40px 38px" }}>
                  <Label>{t.label}</Label>
                  <div style={{ fontFamily: sans, fontSize: 130, fontWeight: 800, letterSpacing: -5, lineHeight: 1.05, marginTop: 10, color: isA ? B.white : "rgba(255,255,255,0.85)" }}>
                    {t.count !== undefined ? Math.round(k * t.count) : t.big}
                  </div>
                </Card>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- the MG vocabulary itself: sonar, depth gauge, labels, counter ----------

export const MotionDemo: React.FC<{ duration: number; gauge: number; labels: number; counter: number }> = ({ duration, gauge, labels, counter }) => {
  const frame = useCurrentFrame();
  const { p } = useInOut(duration, 8, 8);
  const depth = Math.round(interpolate(ramp(frame, gauge, 60), [0, 1], [0, 480]));
  const tags = ["BLUE WHALE", "30 M LONG", "190 TONNES"];
  const cnt = Math.round(interpolate(ramp(frame, counter, 40), [0, 1], [0, 1800]));
  return (
    <AbsoluteFill style={{ opacity: p }}>
      <WarmStage />
      {/* sonar pulses */}
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {[0, 1, 2].map((i) => {
          const t = ((frame + i * 25) % 75) / 75;
          return <circle key={i} cx={560} cy={540} r={40 + t * 380} stroke={B.copperHi} strokeWidth={4} fill="none" opacity={(1 - t) * 0.8} />;
        })}
        <circle cx={560} cy={540} r={18} fill={B.copperHi} style={{ filter: `drop-shadow(0 0 16px ${B.copper})` }} />
      </svg>
      <div style={{ position: "absolute", left: 470, top: 150 }}>
        <Label>Sonar pulse</Label>
      </div>
      {/* depth gauge */}
      <div style={{ position: "absolute", left: 1080, top: 160, opacity: ramp(frame, gauge, 12) }}>
        <Label>Depth</Label>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 24, marginTop: 14 }}>
          <div style={{ position: "relative", width: 18, height: 420, borderRadius: 9, background: "rgba(255,240,230,0.12)" }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: `${(depth / 480) * 100}%`, borderRadius: 9, background: `linear-gradient(180deg, ${B.copperHi}, ${B.copperDeep})`, boxShadow: `0 0 18px ${B.copperGlow}` }} />
          </div>
          <span style={{ fontFamily: mono, fontSize: 64, fontWeight: 500, color: B.white }}>{depth} m</span>
        </div>
      </div>
      {/* labels stacking */}
      <div style={{ position: "absolute", left: 1420, top: 200, display: "flex", flexDirection: "column", gap: 14 }}>
        <Label>Labels</Label>
        {tags.map((t, i) => (
          <Reveal key={t} at={labels + i * 6} y={-20}>
            <div style={{ fontFamily: mono, fontSize: 30, fontWeight: 500, letterSpacing: 2, color: i === 0 ? "#1d0e05" : B.white, padding: "10px 18px", borderRadius: 10, background: i === 0 ? B.copperHi : "rgba(58,40,30,0.85)", border: "2px solid rgba(246,160,110,0.6)" }}>
              {t}
            </div>
          </Reveal>
        ))}
      </div>
      {/* counter */}
      <div style={{ position: "absolute", left: 1420, top: 640, opacity: ramp(frame, counter, 12) }}>
        <Label>Counter</Label>
        <div style={{ fontFamily: sans, fontSize: 110, fontWeight: 800, letterSpacing: -4, color: B.white, marginTop: 6 }}>{cnt.toLocaleString("en-US")}</div>
        <div style={{ fontFamily: mono, fontSize: 26, color: B.greyDim }}>PSI</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- written in code ----------

export const CodeCard: React.FC<{ duration: number; you: number }> = ({ duration, you }) => {
  const frame = useCurrentFrame();
  const { p } = useInOut(duration, 8, 8);
  const code = ["<Sequence from={beat.start}>", "  <SonarPulse rings={3} />", "  <DepthGauge to={480} />", "  <Label text=\"BLUE WHALE\" />", "</Sequence>"];
  const chars = Math.floor(ramp(frame, 4, 40) * code.join("\n").length);
  let left = chars;
  const yP = ramp(frame, you, 14);
  return (
    <AbsoluteFill style={{ opacity: p }}>
      <WarmStage />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <Reveal at={0}>
          <Accent text="Motion graphics written in *code*" size={84} />
        </Reveal>
        <div style={{ marginTop: 40 }}>
          <Card active={0.6} style={{ width: 1120, padding: "34px 44px" }}>
            {code.map((line, i) => {
              const shown = line.slice(0, Math.max(0, left));
              left -= line.length + 1;
              return (
                <div key={i} style={{ fontFamily: mono, fontSize: 40, lineHeight: 1.5, color: i === 0 || i === 4 ? B.copperHi : B.white, whiteSpace: "pre", minHeight: 60 }}>
                  {shown}
                </div>
              );
            })}
          </Card>
        </div>
        <div style={{ height: 100, marginTop: 36, opacity: yP, transform: `translateY(${(1 - yP) * 20}px)` }}>
          <GlassFrame radius={999} pad="14px 42px" sheen={20}>
            <Mix text="Which means *you can make it too*" size={54} weight={800} />
          </GlassFrame>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- the ending asks one thing: comment card ----------

export const CommentCard: React.FC<{ duration: number; ask: number; idea: number }> = ({ duration, ask, idea }) => {
  const { p } = useInOut(duration, 8, 8);
  const comments = ["orca", "giant squid", "megalodon", "anglerfish"];
  return (
    <AbsoluteFill style={{ opacity: p }}>
      <WarmStage />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <Reveal at={0}>
          <Accent text="Sidebar full of the *next one*" size={72} />
        </Reveal>
        <div style={{ marginTop: 44 }}>
          <Reveal at={ask}>
            <Card active={1} style={{ width: 980, padding: "30px 40px 34px" }}>
              <Label>The ending asks one thing</Label>
              <div style={{ fontFamily: sans, fontSize: 76, fontWeight: 800, letterSpacing: -2, marginTop: 8 }}>
                Which creature <span style={{ color: B.copperHi }}>next?</span>
              </div>
              <div style={{ display: "flex", gap: 14, marginTop: 26, flexWrap: "wrap" }}>
                {comments.map((c, i) => (
                  <Reveal key={c} at={ask + 14 + i * 6} y={14}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 20px", borderRadius: 999, background: "rgba(255,236,220,0.08)", border: "2px solid rgba(246,160,110,0.35)", fontFamily: sans, fontSize: 34, fontWeight: 700 }}>
                      <Icon name="comment" size={30} color={B.copperHi} /> {c}
                    </div>
                  </Reveal>
                ))}
              </div>
            </Card>
          </Reveal>
        </div>
        <div style={{ height: 90, marginTop: 36 }}>
          <Reveal at={idea}>
            <Accent text="One-word comment = *a free video idea*" size={52} weight={700} />
          </Reveal>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- fact check ----------

export const FactCard: React.FC<{ duration: number; claim: number; wrong: number; fixed?: number }> = ({ duration, claim, wrong, fixed }) => {
  const frame = useCurrentFrame();
  const { p } = useInOut(duration, 8, 8);
  const w = ramp(frame, wrong, 10);
  const f = fixed !== undefined ? ramp(frame, fixed, 14) : 0;
  return (
    <AbsoluteFill style={{ opacity: p }}>
      <WarmStage />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <Reveal at={0}>
          <Label style={{ marginBottom: 20 }}>One catch</Label>
        </Reveal>
        <Reveal at={claim}>
          <NeonCard tone={w > 0.5 ? "red" : "white"} style={{ width: 1160, padding: "34px 44px" }}>
            <div style={{ fontFamily: mono, fontSize: 26, color: B.greyDim, letterSpacing: 3 }}>THE ORIGINAL SCRIPT SAYS</div>
            <div style={{ position: "relative", marginTop: 12, display: "inline-block" }}>
              <span style={{ fontFamily: sans, fontSize: 62, fontWeight: 800, letterSpacing: -1.5, color: B.white, opacity: 1 - w * 0.4 }}>"No other mammal hunts that deep"</span>
              <span style={{ position: "absolute", left: -6, right: -6, top: "54%", height: 7, borderRadius: 4, background: B.red, transform: `scaleX(${w})`, transformOrigin: "left" }} />
            </div>
          </NeonCard>
        </Reveal>
        <div style={{ height: 150, marginTop: 40 }}>
          {fixed !== undefined && frame >= fixed && (
            <div style={{ opacity: f, transform: `translateY(${(1 - f) * 24}px)` }}>
              <Card active={f} style={{ padding: "24px 44px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                  <Icon name="check" size={56} color={B.copperHi} stroke={3} />
                  <Accent text="Our version *checks every fact* first" size={58} />
                </div>
              </Card>
            </div>
          )}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- whale shot on the warm stage with a brand caption ----------

export const WhaleScene: React.FC<{ duration: number; kind: WhaleShotKind; caption?: string; captionAt?: number; direction?: "left" | "right"; size?: number }> = ({
  duration,
  kind,
  caption,
  captionAt = 6,
  direction,
  size,
}) => {
  const frame = useCurrentFrame();
  const { p } = useInOut(duration, 8, 8);
  const cP = ramp(frame, captionAt, 14);
  return (
    <AbsoluteFill style={{ opacity: p }}>
      <WarmStage />
      <WhaleShot kind={kind} dur={duration} direction={direction} size={size} y={590} />
      {caption && (
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 80 }}>
          <div style={{ opacity: cP, transform: `translateY(${(1 - cP) * 20}px)`, filter: `blur(${(1 - cP) * 10}px)` }}>
            <Accent text={caption} size={76} />
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ---------- .env keys ----------

export const EnvCard: React.FC<{ duration: number; marks: number[] }> = ({ duration, marks }) => {
  const frame = useCurrentFrame();
  const { p } = useInOut(duration, 8, 8);
  const keys = ["ELEVENLABS_API_KEY", "ELEVENLABS_VOICE_ID", "PIXABAY_API_KEY"];
  return (
    <AbsoluteFill style={{ opacity: p }}>
      <WarmStage />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <FocusIn at={0}>
          <Card active={0.7} style={{ width: 1100, padding: "36px 46px 40px" }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Label>Fill in once</Label>
              <span style={{ fontFamily: mono, fontSize: 30, color: B.copperHi }}>.env</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 24 }}>
              {keys.map((k, i) => {
                const q = ramp(frame, marks[i], 12);
                return (
                  <div key={k} style={{ display: "flex", alignItems: "center", gap: 18, opacity: 0.25 + q * 0.75 }}>
                    <Icon name="key" size={42} color={q > 0.5 ? B.copperHi : B.grey} stroke={2.4} />
                    <span style={{ fontFamily: mono, fontSize: 46, fontWeight: 500, color: B.white }}>{k}=</span>
                    <span style={{ flex: 1, height: 14, borderRadius: 7, background: `rgba(224,122,69,${0.15 + q * 0.5})`, transform: `scaleX(${q})`, transformOrigin: "left" }} />
                  </div>
                );
              })}
            </div>
          </Card>
        </FocusIn>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- Pixabay: stock photos & videos, free ----------

export const PixabayCard: React.FC<{ duration: number; free: number }> = ({ duration, free }) => {
  const frame = useCurrentFrame();
  const { p } = useInOut(duration, 8, 8);
  const fq = ramp(frame, free, 12);
  return (
    <AbsoluteFill style={{ opacity: p }}>
      <WarmStage />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <FocusIn at={0}>
          <Card style={{ width: 1060, padding: "40px 50px 46px" }}>
            <Label>Pixabay API key</Label>
            <div style={{ fontFamily: sans, fontSize: 80, fontWeight: 800, letterSpacing: -2.5, marginTop: 10 }}>
              Claude grabs <span style={{ color: B.copperHi }}>stock</span>
            </div>
            <div style={{ display: "flex", gap: 18, marginTop: 28 }}>
              {[
                { icon: "image" as const, t: "Photos" },
                { icon: "video" as const, t: "Videos" },
              ].map((x, i) => (
                <Reveal key={x.t} at={6 + i * 6}>
                  <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 28px", borderRadius: 999, background: "rgba(255,236,220,0.08)", border: "2px solid rgba(246,160,110,0.45)", fontFamily: sans, fontSize: 40, fontWeight: 700 }}>
                    <Icon name={x.icon} size={40} color={B.copperHi} stroke={2.4} /> {x.t}
                  </div>
                </Reveal>
              ))}
            </div>
            <div style={{ marginTop: 30 }}>
              <Bar value={fq} />
            </div>
          </Card>
        </FocusIn>
        <div style={{ position: "relative", height: 130, marginTop: 34 }}>
          {frame >= free && (
            <div style={{ opacity: fq, transform: `scale(${0.7 + fq * 0.3}) rotate(-3deg)` }}>
              <div style={{ position: "absolute", left: "50%", top: "50%" }}>
                <Burst delay={free} inner={150} outer={260} color={B.copper} />
              </div>
              <div style={{ position: "relative", padding: "14px 46px", borderRadius: 20, fontFamily: sans, fontWeight: 800, fontSize: 70, color: "#fff", background: `linear-gradient(180deg, ${B.copperHi}, ${B.copper} 50%, ${B.copperDeep})`, border: "2.5px solid rgba(255,214,186,0.7)" }}>
                IT'S FREE
              </div>
            </div>
          )}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- up next: snippet ----------

export const UpNextCard: React.FC<{ duration: number; snippet: number }> = ({ duration, snippet }) => {
  const frame = useCurrentFrame();
  const { p } = useInOut(duration, 8, 6);
  const sP = ramp(frame, snippet, 14);
  return (
    <AbsoluteFill style={{ opacity: p }}>
      <WarmStage />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <Reveal at={0}>
          <Accent text="The part *most people skip*" size={78} />
        </Reveal>
        <div style={{ marginTop: 40, opacity: sP, transform: `translateY(${(1 - sP) * 24}px)` }}>
          <Card active={sP} style={{ padding: "24px 44px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <Icon name="play" size={52} color={B.copperHi} stroke={2.6} />
              <Accent text="But first: *a snippet* from the video" size={56} />
            </div>
          </Card>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
