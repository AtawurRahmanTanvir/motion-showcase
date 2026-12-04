import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { B, mono, sans } from "../brand/brand";
import { Icon } from "../brand/icons";
import { Bar, Card, FocusIn, Label, WarmStage, defocus, ramp } from "../styles/mattloui/kit";
import { useInOut } from "./parts";

// Matt Loui-style pieces for V43 (used from 1:13 on): calm, keynote-like, copper accent words in
// the same Inter face, focus pulls, one lit subject at a time.

type IconName = React.ComponentProps<typeof Icon>["name"];

/** Words revealed left→right with a focus pull; *word* renders in copper. */
const RevealText: React.FC<{ text: string; at?: number; step?: number; size: number; weight?: number }> = ({
  text,
  at = 0,
  step = 3,
  size,
  weight = 800,
}) => {
  const frame = useCurrentFrame();
  const words = text.split(" ");
  return (
    <span style={{ fontFamily: sans, fontSize: size, fontWeight: weight, letterSpacing: -size * 0.025, color: B.white, whiteSpace: "nowrap" }}>
      {words.map((w, i) => {
        const p = ramp(frame, at + i * step, 12);
        const accent = w.includes("*");
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              marginRight: "0.26em",
              opacity: p,
              filter: `blur(${(1 - p) * 10}px)`,
              transform: `translateY(${(1 - p) * 12}px)`,
              color: accent ? B.copperHi : undefined,
              textShadow: accent ? "0 0 24px rgba(243,160,111,0.35)" : "0 4px 18px rgba(0,0,0,0.5)",
            }}
          >
            {w.replace(/\*/g, "")}
          </span>
        );
      })}
    </span>
  );
};

/** Title above a framed screen: optional step badge + mono kicker + big line, top-centre. */
export const MLTitle: React.FC<{ duration: number; text: string; num?: string; kicker?: string }> = ({ duration, text, num, kicker }) => {
  const { p } = useInOut(duration, 10, 9);
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: kicker ? 40 : 62, opacity: p }}>
      {kicker && (
        <div style={{ marginBottom: 10 }}>
          <Label>{kicker}</Label>
        </div>
      )}
      <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
        {num && (
          <span
            style={{
              fontFamily: mono,
              fontSize: 34,
              fontWeight: 500,
              color: B.copperHi,
              padding: "4px 14px",
              borderRadius: 12,
              border: "2.5px solid rgba(243,160,111,0.75)",
              boxShadow: "0 0 18px rgba(224,122,69,0.35)",
            }}
          >
            {num}
          </span>
        )}
        <RevealText text={text} size={60} />
      </div>
    </AbsoluteFill>
  );
};

/** Kicker + row of pills that light up on their words (top-centre). */
export const TitleRow: React.FC<{ duration: number; kicker: string; items: { text: string; icon?: IconName }[]; marks: number[] }> = ({
  duration,
  kicker,
  items,
  marks,
}) => {
  const frame = useCurrentFrame();
  const { p } = useInOut(duration, 10, 9);
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 36, opacity: p }}>
      <Label style={{ marginBottom: 14 }}>{kicker}</Label>
      <div style={{ display: "flex", gap: 16 }}>
        {items.map((it, i) => {
          const q = ramp(frame, marks[i], 12);
          return (
            <div
              key={it.text}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "12px 26px",
                borderRadius: 999,
                fontFamily: sans,
                fontSize: 36,
                fontWeight: 700,
                color: B.white,
                background: `rgba(58,40,30,${0.3 + q * 0.6})`,
                border: `2.5px solid rgba(246,160,110,${0.15 + q * 0.75})`,
                boxShadow: `0 0 ${q * 22}px rgba(224,122,69,0.4)`,
                opacity: 0.25 + q * 0.75,
                transform: `translateY(${(1 - q) * 14}px)`,
                filter: `blur(${(1 - q) * 6}px)`,
              }}
            >
              {it.icon && <Icon name={it.icon} size={34} color={B.copperHi} stroke={2.4} />}
              {it.text}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- chapter list (replaces the copied Zinny chapter cards) ----------

const PARTS: { title: string; icon: IconName }[] = [
  { title: "The setup", icon: "key" },
  { title: "Claude builds your channel", icon: "sparkles" },
  { title: "Images in Google Flow", icon: "image" },
  { title: "Claude edits in CapCut", icon: "video" },
];

export const ChapterList: React.FC<{ duration: number; active: number }> = ({ duration, active }) => {
  const frame = useCurrentFrame();
  const { p } = useInOut(duration, 8, 8);
  const lit = ramp(frame, 8, 14);
  // camera drifts toward the active row
  const camY = interpolate(ramp(frame, 0, duration), [0, 1], [30, (1.5 - active) * 40]);
  return (
    <AbsoluteFill style={{ opacity: p }}>
      <WarmStage />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", transform: `translateY(${camY}px) scale(${1 + ramp(frame, 0, duration) * 0.04})` }}>
        <FocusIn at={0}>
          <Card style={{ width: 1180, padding: "36px 40px 40px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 22 }}>
              <Label>In this video</Label>
              <Label dot={false}>Part {active + 1} / 4</Label>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {PARTS.map((pt, i) => {
                const isActive = i === active;
                const done = i < active;
                const a = isActive ? lit : 0;
                return (
                  <div
                    key={pt.title}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 26,
                      padding: "20px 28px",
                      borderRadius: 20,
                      background: `rgba(255,236,220,${0.05 + a * 0.08})`,
                      border: `2px solid rgba(246,160,110,${0.15 + a * 0.75})`,
                      boxShadow: `0 0 ${a * 46}px rgba(224,122,69,${a * 0.4})`,
                      transform: `scale(${1 + a * 0.035})`,
                      ...defocus(isActive ? 0 : lit * 0.55),
                    }}
                  >
                    <span style={{ fontFamily: mono, fontSize: 30, fontWeight: 500, color: isActive ? B.copperHi : B.greyDim }}>0{i + 1}</span>
                    <Icon name={pt.icon} size={44} color={isActive ? B.copperHi : B.grey} stroke={2.3} />
                    <span style={{ flex: 1, fontFamily: sans, fontSize: 50, fontWeight: 800, letterSpacing: -1.2 }}>{pt.title}</span>
                    {done ? (
                      <Icon name="check" size={40} color={B.copperHi} stroke={3} />
                    ) : isActive ? (
                      <span style={{ fontFamily: mono, fontSize: 24, color: B.copperHi, letterSpacing: 3 }}>NOW</span>
                    ) : (
                      <span style={{ width: 16, height: 16, borderRadius: 8, border: `2px solid ${B.greyDim}` }} />
                    )}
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

// ---------- tool slots "1 2 3" filling with floating logo tiles ----------

const LogoTile: React.FC<{ children: React.ReactNode; seed: number }> = ({ children, seed }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ perspective: 900 }}>
      <div
        style={{
          width: 200,
          height: 200,
          borderRadius: 52,
          overflow: "hidden",
          background: "#f2eee7",
          border: "3px solid rgba(250,170,115,0.9)",
          boxShadow: "0 0 30px rgba(240,130,70,0.5), 0 30px 60px rgba(0,0,0,0.55)",
          transform: `translateY(${Math.sin((frame + seed * 20) / 22) * 10}px) rotateY(${Math.sin((frame + seed * 15) / 35) * 14}deg) rotateX(${8 + Math.sin((frame + seed * 9) / 40) * 5}deg)`,
          position: "relative",
        }}
      >
        {children}
      </div>
    </div>
  );
};

export const ToolSlots: React.FC<{ duration: number; claude: number; capcut: number; flow: number }> = ({ duration, claude, capcut, flow }) => {
  const frame = useCurrentFrame();
  const { p } = useInOut(duration, 8, 8);
  const slots = [
    {
      at: claude,
      name: "Claude Pro",
      note: "SCRIPT + EDIT",
      logo: (
        <Img src={staticFile("v43/claude-logo.jpg")} style={{ position: "absolute", maxWidth: "none", height: 400, width: 769, left: 100 - (130 * 400) / 384, top: 100 - (190 * 400) / 384 }} />
      ),
    },
    {
      at: capcut,
      name: "CapCut",
      note: "TIMELINE",
      // icon sits at roughly x 35-175, y 125-225 of the 547x365 wordmark; clip a 120px window so the letters stay out
      logo: (
        <div style={{ position: "absolute", left: 40, top: 40, width: 120, height: 120, overflow: "hidden" }}>
          <Img src={staticFile("v43/capcut-logo.jpg")} style={{ position: "absolute", maxWidth: "none", height: 287, width: 430, left: 60 - 105 * 0.786, top: 60 - 175 * 0.786 }} />
        </div>
      ),
    },
    {
      at: flow,
      name: "Google Flow",
      note: "IMAGES",
      logo: (
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon name="sparkles" size={120} color="#1d1b19" stroke={1.8} />
        </div>
      ),
    },
  ];
  return (
    <AbsoluteFill style={{ opacity: p }}>
      <WarmStage />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <FocusIn at={0}>
          <RevealText text="You need *3 tools*" size={96} step={4} />
        </FocusIn>
        <div style={{ display: "flex", gap: 70, marginTop: 70 }}>
          {slots.map((s, i) => {
            const q = ramp(frame, s.at, 14);
            return (
              <div key={s.name} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26, width: 300 }}>
                <div style={{ position: "relative", width: 200, height: 200 }}>
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      borderRadius: 52,
                      border: "3px dashed rgba(255,214,186,0.35)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontFamily: mono,
                      fontSize: 60,
                      color: B.greyDim,
                      opacity: 1 - q,
                    }}
                  >
                    {i + 1}
                  </div>
                  <div style={{ position: "absolute", inset: 0, opacity: q, transform: `scale(${0.7 + q * 0.3})`, filter: `blur(${(1 - q) * 10}px)` }}>
                    <LogoTile seed={i}>{s.logo}</LogoTile>
                    <div
                      style={{
                        position: "absolute",
                        right: -14,
                        top: -14,
                        width: 52,
                        height: 52,
                        borderRadius: 26,
                        background: `linear-gradient(180deg, ${B.copperHi}, ${B.copper})`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        boxShadow: `0 0 18px ${B.copperGlow}`,
                        transform: `scale(${ramp(frame, s.at + 8, 10)})`,
                      }}
                    >
                      <Icon name="check" size={32} color="#fff" stroke={3.2} />
                    </div>
                  </div>
                </div>
                <div style={{ textAlign: "center", opacity: q }}>
                  <div style={{ fontFamily: sans, fontSize: 44, fontWeight: 800, color: B.white }}>{s.name}</div>
                  <div style={{ fontFamily: mono, fontSize: 24, letterSpacing: 3, color: B.copperHi, marginTop: 6 }}>{s.note}</div>
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- "you only do this once" (setup bar to 100%) ----------

export const OnceSetup: React.FC<{ duration: number; never: number }> = ({ duration, never }) => {
  const frame = useCurrentFrame();
  const { p } = useInOut(duration, 8, 9);
  const fill = ramp(frame, 4, 40);
  const nP = ramp(frame, never, 14);
  return (
    <AbsoluteFill style={{ opacity: p }}>
      <WarmStage />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <FocusIn at={0}>
          <Card active={fill > 0.99 ? ramp(frame, 44, 12) : 0} style={{ width: 1080, padding: "44px 54px 50px" }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Label>One-time setup</Label>
              <span style={{ fontFamily: mono, fontSize: 30, fontWeight: 500, color: B.copperHi }}>{Math.round(fill * 100)}%</span>
            </div>
            <div style={{ fontFamily: sans, fontSize: 92, fontWeight: 800, letterSpacing: -3, marginTop: 14 }}>
              Set it up <span style={{ color: B.copperHi }}>once</span>
            </div>
            <div style={{ marginTop: 34 }}>
              <Bar value={fill} />
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 40, opacity: nP, transform: `translateY(${(1 - nP) * 16}px)`, filter: `blur(${(1 - nP) * 8}px)` }}>
              <Icon name="check" size={52} color={B.copperHi} stroke={3} />
              <span style={{ fontFamily: sans, fontSize: 58, fontWeight: 800 }}>Never touch it again</span>
            </div>
          </Card>
        </FocusIn>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- batch vs one-by-one, as a left column beside the framed screen ----------

export const BatchColumn: React.FC<{ duration: number; closeUp: number; prompt: number; quality: number; oneByOne: number }> = ({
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
    { at: closeUp, text: "More close-up" },
    { at: prompt, text: "Ignores the prompt" },
    { at: quality, text: "Lower quality" },
  ];
  const box: React.CSSProperties = { padding: "24px 28px", borderRadius: 24, background: "rgba(38,29,23,0.92)", fontFamily: sans, color: B.white };
  return (
    <AbsoluteFill style={{ opacity: p }}>
      <div style={{ position: "absolute", left: 60, top: 160, width: 560, display: "flex", flexDirection: "column", gap: 26 }}>
        <Label>Generating in Flow</Label>
        <FocusIn at={2}>
          <div style={{ ...box, border: `2.5px solid rgba(227,38,63,${0.25 + 0.6 * (1 - shift)})`, boxShadow: `0 0 ${(1 - shift) * 30}px rgba(227,38,63,0.35)`, ...defocus(shift * 0.6) }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <span style={{ fontSize: 50, fontWeight: 800, letterSpacing: -1.5 }}>Batch</span>
              <span style={{ fontFamily: mono, fontSize: 26, color: "#ff8a98" }}>24 at once</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 16 }}>
              {cons.map((c) => {
                const q = ramp(frame, c.at, 12);
                return (
                  <div key={c.text} style={{ display: "flex", alignItems: "center", gap: 14, opacity: q, transform: `translateX(${(1 - q) * -16}px)` }}>
                    <span style={{ width: 14, height: 14, borderRadius: 7, background: B.red, boxShadow: "0 0 10px rgba(227,38,63,0.6)" }} />
                    <span style={{ fontSize: 38, fontWeight: 700 }}>{c.text}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </FocusIn>
        <div
          style={{
            ...box,
            border: `2.5px solid rgba(246,160,110,${0.2 + shift * 0.75})`,
            boxShadow: `0 0 ${shift * 44}px rgba(224,122,69,0.4)`,
            opacity: 0.3 + shift * 0.7,
            transform: `scale(${0.97 + shift * 0.03})`,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <span style={{ fontSize: 50, fontWeight: 800, letterSpacing: -1.5 }}>One by one</span>
            <span style={{ fontFamily: mono, fontSize: 26, color: B.copperHi }}>what I do</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 16, opacity: shift }}>
            {["Follows the prompt", "Better quality"].map((t) => (
              <div key={t} style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <Icon name="check" size={34} color={B.copperHi} stroke={3} />
                <span style={{ fontSize: 38, fontWeight: 700 }}>{t}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
