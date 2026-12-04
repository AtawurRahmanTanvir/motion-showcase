import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile } from "remotion";
import { sec } from "../../brand/brand";
import { Camera, GlassNode, Headline, Lockup, PillChain, RoomText, Satellite, SpotStage, StageIn, Wire, elbow } from "./kit";

// Style demo: V44 38.7s–53.75s ("…they just got lucky? Oh, no. Luck doesn't hit twice … packed
// everything into a Claude skill … weeks rewriting prompts back and forth") in the Higgsfield
// motion language with the shared brand kit. Source is the original 4K file (render --scale=2).
const START = 38.7;
const END = 53.75;
export const HIGGSFIELD_DEMO_DURATION = sec(END) - sec(START);

const scene = <K extends string>(start: number, end: number, marks: Record<K, number> = {} as Record<K, number>) => ({
  from: sec(start) - sec(START),
  dur: sec(end) - sec(start),
  m: Object.fromEntries(Object.entries(marks).map(([k, v]) => [k, sec(v as number) - sec(start)])) as Record<K, number>,
});

const T = {
  luck: scene(39.6, 41.5, { lucky: 40.34, no: 41.11 }),
  twice: scene(41.5, 43.25),
  formula: scene(43.25, 45.3, { channel: 43.54, formula: 44.11, real: 44.68 }),
  graph: scene(45.3, 51.0, { head: 45.45, hours: 47.2, apart: 48.3, sats: 48.76, skill: 49.6, glow: 50.24 }),
  weeks: scene(51.0, END, { need: 51.06, weeks: 51.85, prompts: 52.05, back: 52.91 }),
};

const S: React.FC<{ s: { from: number; dur: number }; children: React.ReactNode }> = ({ s, children }) => (
  <Sequence from={s.from} durationInFrames={s.dur}>
    {children}
  </Sequence>
);

const Graph: React.FC<{ dur: number; m: (typeof T)["graph"]["m"] }> = ({ dur, m }) => (
  <StageIn duration={dur}>
    <SpotStage x={28} y={36} />
    <Camera
      keys={[
        { f: 0, x: 50, y: 10, s: 1.0 },
        { f: m.apart, x: 0, y: 0, s: 1.03 },
        { f: dur, x: -50, y: -6, s: 1.07 },
      ]}
    >
      <div style={{ position: "absolute", top: 150, left: 0, right: 0 }}>
        <Headline text="I did the *boring* part" at={m.head} size={84} />
      </div>
      <svg style={{ position: "absolute", inset: 0 }} width={1920} height={1080}>
        <Wire d={elbow(550, 525, 810, 625)} at={m.apart - 8} start={[550, 525]} end={[810, 625]} />
        <Wire d={elbow(1110, 625, 1370, 525)} at={m.skill - 8} start={[1110, 625]} end={[1370, 525]} />
      </svg>
      <GlassNode x={250} y={420} w={300} icon="clock" label={"Hours of\nresearch"} at={m.hours} />
      <GlassNode x={810} y={520} w={300} icon="list" label={"Channel\ntorn apart"} at={m.apart} />
      <GlassNode x={1370} y={420} w={300} icon="sparkles" label={"One Claude\nskill"} at={m.skill} activeAt={m.glow} />
      <Satellite ax={330} ay={420} lx={290} ly={350} text="Titles" at={m.hours + 6} />
      <Satellite ax={450} ay={630} lx={430} ly={700} text="Thumbnails" at={m.hours + 10} />
      <Satellite ax={900} ay={520} lx={870} ly={448} text="Pacing" at={m.sats} />
      <Satellite ax={1020} ay={520} lx={1060} ly={440} text="Hooks" at={m.sats + 4} />
      <Satellite ax={960} ay={730} lx={960} ly={802} text="Loops" at={m.sats + 8} />
    </Camera>
  </StageIn>
);

export const HiggsfieldDemo: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <OffthreadVideo src={staticFile("v44_4k.mp4")} startFrom={sec(START)} style={{ width: "100%", height: "100%" }} />

    <S s={T.luck}>
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 130 }}>
        <PillChain
          items={[
            { text: "They just got lucky?", at: T.luck.m.lucky },
            { text: "No", at: T.luck.m.no, accent: true },
          ]}
          ops={["≈"]}
          size={40}
          outAt={T.luck.dur - 8}
        />
      </AbsoluteFill>
    </S>

    <S s={T.twice}>
      {/* shifted left so the small line clears the logo on the host's hoodie */}
      <Lockup small="Luck doesn't" big="hit twice" outAt={T.twice.dur - 9} shiftX={-270} />
    </S>

    <S s={T.formula}>
      <RoomText lines={["This channel", "has a *formula*"]} at={[T.formula.m.channel, T.formula.m.formula]} x={120} y={250} size={70} outAt={T.formula.dur - 9}>
        <div style={{ marginTop: 26, display: "flex" }}>
          <PillChain items={[{ text: "A real one", at: T.formula.m.real, accent: true }]} size={36} />
        </div>
      </RoomText>
    </S>

    <S s={T.graph}>
      <Graph dur={T.graph.dur} m={T.graph.m} />
    </S>

    <S s={T.weeks}>
      <RoomText lines={["You don't need"]} at={[T.weeks.m.need]} x={130} y={230} size={48} outAt={T.weeks.dur - 9}>
        <PillChain
          dir="column"
          items={[
            { text: "Weeks", at: T.weeks.m.weeks },
            { text: "Rewriting prompts", at: T.weeks.m.prompts },
            { text: "Back & forth", at: T.weeks.m.back },
          ]}
          ops={["of", "+"]}
          size={38}
          outAt={T.weeks.dur - 9}
          style={{ alignItems: "center", marginTop: 22, width: 470 }}
        />
      </RoomText>
    </S>
  </AbsoluteFill>
);
