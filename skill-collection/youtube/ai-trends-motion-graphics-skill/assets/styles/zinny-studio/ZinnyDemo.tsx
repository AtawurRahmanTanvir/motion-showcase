import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile } from "remotion";
import { sec } from "../../brand/brand";
import { Flare } from "./kit";
import { PromoChips } from "./scenes/PromoChips";
import { ChapterStep } from "./scenes/ChapterStep";
import { ScreenFrame } from "./scenes/ScreenFrame";
import { FeatureSplit } from "./scenes/FeatureSplit";

// Style demo: LexroAI 32.8s–44.97s ("Stick around… 10% extra credits. First, head over to
// DreamFace… DreamFace has a ton of features…") rebuilt in the Zinny Studio motion language.
const START = 32.8;
const END = 44.97;
export const ZINNY_DEMO_DURATION = sec(END) - sec(START);

const scene = <K extends string>(start: number, end: number, marks: Record<K, number>) => ({
  from: sec(start) - sec(START),
  dur: sec(end) - sec(start),
  marks: Object.fromEntries(Object.entries(marks).map(([k, v]) => [k, sec(v as number) - sec(start)])) as Record<K, number>,
});

const T = {
  promo: scene(32.8, 37.45, { promo: 34.3, ten: 35.9 }),
  chapter: scene(37.45, 39.95, { dream: 38.6, link: 39.2 }),
  screen: scene(39.95, 42.03, { below: 40.5 }),
  features: scene(42.03, END, {}),
};

export const ZinnyDemo: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <OffthreadVideo src={staticFile("lexro.mp4")} startFrom={sec(START)} />
    <Sequence from={T.promo.from} durationInFrames={T.promo.dur}>
      <PromoChips {...T.promo.marks} duration={T.promo.dur} />
    </Sequence>
    <Sequence from={T.chapter.from} durationInFrames={T.chapter.dur}>
      <ChapterStep {...T.chapter.marks} duration={T.chapter.dur} />
    </Sequence>
    <Sequence from={T.screen.from} durationInFrames={T.screen.dur}>
      <ScreenFrame {...T.screen.marks} recordingFrom={sec(38.8)} duration={T.screen.dur} />
    </Sequence>
    <Sequence from={T.features.from} durationInFrames={T.features.dur}>
      <FeatureSplit presenterFrom={sec(42.03)} freezeAt={sec(44.6) - sec(42.03)} duration={T.features.dur} />
    </Sequence>
    <Flare at={T.chapter.from} />
    <Flare at={T.screen.from} len={9} />
  </AbsoluteFill>
);
