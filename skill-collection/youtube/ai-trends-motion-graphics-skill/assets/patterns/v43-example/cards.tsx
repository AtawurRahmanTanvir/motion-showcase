import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { B, mono, sans } from "../brand/brand";
import { Icon } from "../brand/icons";
import { CopperStage, GhostWord, GlassFrame, Mix, Rise, ramp } from "../styles/zinny/kit";
import { GlowStage, IconTile, NeonCard } from "../styles/pinterest/kit";
import { Bar, Card, FocusIn, Label, WarmStage, defocus } from "../styles/mattloui/kit";
import { Dimmer, useInOut } from "./parts";

// Full-frame and centre cards for V43 (mostly filling the audio-only black gaps).

// ---------- 66.7-72.6s: "You need three tools" (Zinny slots, real logos) ----------

const LogoSlot: React.FC<{ at: number; children: React.ReactNode; name: string }> = ({ at, children, name }) => {
  const frame = useCurrentFrame();
  const q = ramp(frame, at, 14);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
      <GlassFrame radius={32} pad={18} sheen={at}>
        <div style={{ position: "relative", width: 360, height: 200 }}>
          {/* dashed empty slot until the tool is named */}
          <div style={{ position: "absolute", inset: 0, borderRadius: 20, border: "3px dashed rgba(255,214,186,0.3)", opacity: 1 - q }} />
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: 20,
              background: "#f4f1ec",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              overflow: "hidden",
              opacity: q,
              transform: `scale(${0.8 + q * 0.2})`,
            }}
          >
            {children}
          </div>
        </div>
      </GlassFrame>
      <div style={{ fontFamily: sans, fontSize: 40, fontWeight: 700, opacity: q, color: B.white }}>{name}</div>
    </div>
  );
};

export const ToolsCard: React.FC<{ duration: number; claude: number; capcut: number; flow: number }> = ({ duration, claude, capcut, flow }) => {
  const { p } = useInOut(duration, 8, 8);
  return (
    <AbsoluteFill style={{ opacity: p }}>
      <CopperStage />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <Rise at={0}>
          <Mix text="You need *3 tools*" size={100} weight={800} />
        </Rise>
        <div style={{ display: "flex", gap: 46, marginTop: 70 }}>
          <LogoSlot at={claude} name="Claude Pro">
            <Img src={staticFile("v43/claude-logo.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </LogoSlot>
          <LogoSlot at={capcut} name="CapCut">
            <Img src={staticFile("v43/capcut-logo.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </LogoSlot>
          <LogoSlot at={flow} name="Google Flow">
            <span style={{ fontFamily: sans, fontSize: 58, fontWeight: 600, color: "#111", letterSpacing: -1 }}>Google Flow</span>
          </LogoSlot>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- 77.8-84.95s: Claude Pro is all you need (Matt Loui card) ----------

export const ClaudeProCard: React.FC<{ duration: number; time: number; videos: number }> = ({ duration, time, videos }) => {
  const frame = useCurrentFrame();
  const { p } = useInOut(duration, 10, 9);
  const rows = [
    { at: 4, text: "Pro plan is all you need" },
    { at: time, text: "Saves you a ton of time" },
    { at: videos, text: "Crank out a lot of videos" },
  ];
  return (
    <AbsoluteFill style={{ opacity: p }}>
      <WarmStage />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <FocusIn at={0}>
          <Card active={ramp(frame, 6, 16)} style={{ width: 1100, padding: "44px 54px 48px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
              {/* crop the asterisk mark out of the wordmark (logo is 738x384; mark centred near x=130, y=190) */}
              <div style={{ position: "relative", width: 120, height: 120, borderRadius: 30, overflow: "hidden", background: "#f1ede6" }}>
                <Img
                  src={staticFile("v43/claude-logo.jpg")}
                  style={{ position: "absolute", maxWidth: "none", height: 240, width: 461, left: 60 - (130 * 240) / 384, top: 60 - (190 * 240) / 384 }}
                />
              </div>
              <div>
                <Label>Plan</Label>
                <div style={{ fontFamily: sans, fontSize: 92, fontWeight: 800, letterSpacing: -3, lineHeight: 1 }}>
                  Claude <span style={{ color: B.copperHi }}>Pro</span>
                </div>
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 18, marginTop: 40 }}>
              {rows.map((r, i) => {
                const q = ramp(frame, r.at, 14);
                const active = i === rows.filter((x) => frame >= x.at).length - 1 ? 1 : 0;
                return (
                  <div key={r.text} style={{ display: "flex", alignItems: "center", gap: 20, opacity: q, ...defocus((1 - active) * 0.35 * q) }}>
                    <Icon name="check" size={44} color={B.copperHi} stroke={3} />
                    <span style={{ fontFamily: sans, fontSize: 54, fontWeight: 700 }}>{r.text}</span>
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

// ---------- 123.8-128.7s: set it up once, never touch it again (Zinny) ----------

export const OnceCard: React.FC<{ duration: number; never: number }> = ({ duration, never }) => {
  const frame = useCurrentFrame();
  const { p } = useInOut(duration, 8, 9);
  const nP = ramp(frame, never, 14);
  return (
    <AbsoluteFill style={{ opacity: p }}>
      <CopperStage />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "absolute", top: 330 }}>
          <GhostWord text="ONCE" at={0} size={380} />
        </div>
        <Rise at={0}>
          <Mix text="Set it up *once*" size={116} weight={800} />
        </Rise>
        <div style={{ marginTop: 50, height: 120, opacity: nP, transform: `translateY(${(1 - nP) * 30}px)` }}>
          <GlassFrame radius={999} pad="18px 46px" sheen={20}>
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <Icon name="check" size={52} color={B.copperHi} stroke={3} />
              <Mix text="Never touch it *again*" size={58} weight={800} />
            </div>
          </GlassFrame>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- 230.4-238.6s: images don't match the voice (Pinterest) ----------

export const MismatchCard: React.FC<{ duration: number; neq: number; fix: number }> = ({ duration, neq, fix }) => {
  const frame = useCurrentFrame();
  const { p } = useInOut(duration, 10, 9);
  const nP = ramp(frame, neq, 12);
  const fP = ramp(frame, fix, 14);
  const card = (tone: "white" | "copper", icon: "image" | "mic", title: string) => (
    <NeonCard tone={tone} style={{ width: 520, padding: "40px 44px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <IconTile tone={tone} size={96}>
          <Icon name={icon} size={52} color="#fff" stroke={2.3} />
        </IconTile>
        <span style={{ fontFamily: sans, fontSize: 70, fontWeight: 800, letterSpacing: -2 }}>{title}</span>
      </div>
    </NeonCard>
  );
  return (
    <AbsoluteFill>
      <Dimmer duration={duration} />
      <AbsoluteFill style={{ opacity: p, alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: mono, fontSize: 30, fontWeight: 500, letterSpacing: 6, color: "#ff8a98", marginBottom: 46 }}>WHERE AI EXPLAINERS FALL APART</div>
        <div style={{ display: "flex", alignItems: "center", gap: 50 }}>
          <Rise at={2}>{card("white", "image", "Images")}</Rise>
          <div
            style={{
              fontFamily: sans,
              fontSize: 150,
              fontWeight: 800,
              color: B.red,
              opacity: nP,
              transform: `scale(${1.6 - nP * 0.6})`,
              textShadow: "0 0 40px rgba(227,38,63,0.6)",
            }}
          >
            ≠
          </div>
          <Rise at={6}>{card("copper", "mic", "Voice")}</Rise>
        </div>
        <div style={{ height: 120, marginTop: 56, opacity: fP, transform: `translateY(${(1 - fP) * 24}px)` }}>
          <GlassFrame radius={999} pad="16px 42px" sheen={30}>
            <Mix text="Here's how we *fix that*" size={54} weight={800} />
          </GlassFrame>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- 240.8-256.0s: audio → timestamps → image prompts (Pinterest nodes) ----------

export const Pipeline: React.FC<{ duration: number; audio: number; stamps: number; prompts: number; lineup: number }> = ({
  duration,
  audio,
  stamps,
  prompts,
  lineup,
}) => {
  const frame = useCurrentFrame();
  const { p } = useInOut(duration, 10, 10);
  const nodes = [
    { at: audio, icon: "mic" as const, title: "Audio first", sub: "ElevenLabs API" },
    { at: stamps, icon: "clock" as const, title: "Timestamps", sub: "every line timed" },
    { at: prompts, icon: "image" as const, title: "Image prompts", sub: "matched to each line" },
  ];
  const lP = ramp(frame, lineup, 14);
  const W = 500;
  const GAP = 90;
  return (
    <AbsoluteFill style={{ opacity: p }}>
      <GlowStage y={50} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: mono, fontSize: 30, fontWeight: 500, letterSpacing: 6, color: B.copperHi, marginBottom: 50 }}>THE FIX</div>
        <div style={{ position: "relative", display: "flex", gap: GAP }}>
          {/* connectors */}
          {[0, 1].map((i) => {
            const c = ramp(frame, nodes[i + 1].at - 8, 12);
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  top: 118,
                  left: W * (i + 1) + GAP * i + 6,
                  width: (GAP - 12) * c,
                  height: 6,
                  borderRadius: 3,
                  background: `linear-gradient(90deg, ${B.copper}, ${B.copperHi})`,
                  boxShadow: `0 0 14px ${B.copperGlow}`,
                }}
              />
            );
          })}
          {nodes.map((n, i) => {
            const q = ramp(frame, n.at, 14);
            const lit = frame >= n.at;
            return (
              <div key={n.title} style={{ opacity: 0.25 + q * 0.75, transform: `translateY(${(1 - q) * 30}px)` }}>
                <NeonCard tone={lit ? "copper" : "white"} glow={lit ? 1 : 0.2} style={{ width: W, padding: "34px 36px" }}>
                  <div style={{ fontFamily: mono, fontSize: 26, fontWeight: 500, color: B.copperHi }}>0{i + 1}</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 10 }}>
                    <IconTile tone="copper" size={84}>
                      <Icon name={n.icon} size={46} color="#fff" stroke={2.3} />
                    </IconTile>
                    <div>
                      <div style={{ fontFamily: sans, fontSize: 46, fontWeight: 800, letterSpacing: -1.5, lineHeight: 1.05, whiteSpace: "nowrap" }}>{n.title}</div>
                      <div style={{ fontFamily: mono, fontSize: 24, fontWeight: 500, color: B.greyDim, marginTop: 6 }}>{n.sub}</div>
                    </div>
                  </div>
                </NeonCard>
              </div>
            );
          })}
        </div>
        <div style={{ height: 120, marginTop: 64, opacity: lP, transform: `translateY(${(1 - lP) * 24}px)` }}>
          <GlassFrame radius={999} pad="16px 44px" sheen={20}>
            <Mix text="Visuals line up with the *voice*" size={58} weight={800} />
          </GlassFrame>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- 325.8-340.0s: batch of 24 vs one at a time (Matt Loui rows) ----------

export const BatchCompare: React.FC<{ duration: number; closeUp: number; prompt: number; quality: number; oneByOne: number }> = ({
  duration,
  closeUp,
  prompt,
  quality,
  oneByOne,
}) => {
  const frame = useCurrentFrame();
  const { p } = useInOut(duration, 10, 9);
  const shift = ramp(frame, oneByOne, 16);
  const cons = [
    { at: closeUp, text: "Shots get more close-up" },
    { at: prompt, text: "Doesn't follow the prompt" },
    { at: quality, text: "Lower quality" },
  ];
  return (
    <AbsoluteFill style={{ opacity: p }}>
      <WarmStage />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <FocusIn at={0}>
          <Card style={{ width: 1400, padding: "40px 50px 44px" }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Label>Generating images in Flow</Label>
              <Label dot={false}>Agent mode</Label>
            </div>
            <div style={{ display: "flex", gap: 30, marginTop: 30 }}>
              {/* batch */}
              <div
                style={{
                  flex: 1,
                  padding: "28px 32px",
                  borderRadius: 22,
                  background: "rgba(255,236,220,0.07)",
                  border: `2px solid rgba(227,38,63,${0.5 * (1 - shift) + 0.15})`,
                  ...defocus(shift * 0.7),
                }}
              >
                <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
                  <span style={{ fontFamily: sans, fontSize: 54, fontWeight: 800, letterSpacing: -1.5 }}>Batch</span>
                  <span style={{ fontFamily: mono, fontSize: 26, color: "#ff8a98" }}>24 at a time</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 22 }}>
                  {cons.map((c) => {
                    const q = ramp(frame, c.at, 12);
                    return (
                      <div key={c.text} style={{ display: "flex", alignItems: "center", gap: 16, opacity: q, transform: `translateX(${(1 - q) * -20}px)` }}>
                        <span style={{ width: 14, height: 14, borderRadius: 7, background: B.red, boxShadow: "0 0 10px rgba(227,38,63,0.6)" }} />
                        <span style={{ fontFamily: sans, fontSize: 40, fontWeight: 700 }}>{c.text}</span>
                      </div>
                    );
                  })}
                </div>
                <div style={{ marginTop: 26 }}>
                  <Bar value={ramp(frame, closeUp, quality - closeUp + 14) * 0.35} tone="red" dim={shift * 0.6} />
                </div>
              </div>
              {/* one at a time */}
              <div
                style={{
                  flex: 1,
                  padding: "28px 32px",
                  borderRadius: 22,
                  background: `rgba(255,236,220,${0.05 + shift * 0.06})`,
                  border: `2px solid rgba(246,160,110,${0.2 + shift * 0.7})`,
                  boxShadow: `0 0 ${shift * 44}px rgba(224,122,69,${shift * 0.35})`,
                  opacity: 0.35 + shift * 0.65,
                }}
              >
                <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
                  <span style={{ fontFamily: sans, fontSize: 54, fontWeight: 800, letterSpacing: -1.5 }}>One by one</span>
                  <span style={{ fontFamily: mono, fontSize: 26, color: B.copperHi }}>what I do</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 22, opacity: shift }}>
                  {["Follows the prompt closely", "Better quality"].map((t) => (
                    <div key={t} style={{ display: "flex", alignItems: "center", gap: 16 }}>
                      <Icon name="check" size={34} color={B.copperHi} stroke={3} />
                      <span style={{ fontFamily: sans, fontSize: 40, fontWeight: 700 }}>{t}</span>
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: 26 + 54 }}>
                  <Bar value={shift * 0.92} />
                </div>
              </div>
            </div>
          </Card>
        </FocusIn>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- 426.7-429.4s: "here is a snippet from the video" (fills the black gap) ----------

export const SnippetFrame: React.FC<{ duration: number; clipFrom: number }> = ({ duration, clipFrom }) => {
  const frame = useCurrentFrame();
  const { p } = useInOut(duration, 8, 8);
  const push = 0.82 + ramp(frame, 0, duration) * 0.05;
  return (
    <AbsoluteFill style={{ opacity: p }}>
      <CopperStage />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ transform: `scale(${push})` }}>
          <GlassFrame radius={34} pad={0} sheen={10}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 26px" }}>
              <Icon name="play" size={34} color={B.copperHi} stroke={2.4} />
              <span style={{ fontFamily: sans, fontSize: 32, fontWeight: 700 }}>Tooth Pain</span>
              <span style={{ fontFamily: mono, fontSize: 22, color: B.greyDim, marginLeft: 8 }}>final video</span>
            </div>
            <div style={{ width: 1600, height: 900, overflow: "hidden", borderTop: `2px solid ${B.line}` }}>
              <OffthreadVideo src={staticFile("v43-toothpain.mp4")} startFrom={clipFrom} muted style={{ width: 1600, height: 900, objectFit: "cover" }} />
            </div>
          </GlassFrame>
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 70, bottom: 95 }}>
        <Rise at={4}>
          <GlassFrame radius={22} pad="14px 28px" sheen={60}>
            <Mix text="A snippet from the *final video*" size={44} />
          </GlassFrame>
        </Rise>
      </div>
    </AbsoluteFill>
  );
};

