import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile } from "remotion";
import { sec } from "../../brand/brand";
import { PromptProblem } from "./scenes/PromptProblem";
import { ModelDeck } from "./scenes/ModelDeck";
import { BillUp } from "./scenes/BillUp";

// Style demo: LexroAI 9.4s–23.2s ("Here's the problem though … that bill adds up fast")
// in the Pinterest motion language with the shared brand kit.
const START = 9.4;
const END = 23.2;
export const PINTEREST_DEMO_DURATION = sec(END) - sec(START);

const scene = <K extends string>(start: number, end: number, marks: Record<K, number>) => ({
  from: sec(start) - sec(START),
  dur: sec(end) - sec(start),
  marks: Object.fromEntries(Object.entries(marks).map(([k, v]) => [k, sec(v as number) - sec(start)])) as Record<K, number>,
});

const T = {
  prompt: scene(10.97, 15.27, { type: 11.3, human: 14.4 }),
  deck: scene(15.27, 19.4, { omni: 18.55 }),
  bill: scene(20.2, END, { long: 20.3, bill: 21.13, fast: 22.21 }),
};

export const PinterestDemo: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <OffthreadVideo src={staticFile("lexro.mp4")} startFrom={sec(START)} />
    <Sequence from={T.prompt.from} durationInFrames={T.prompt.dur}>
      <PromptProblem {...T.prompt.marks} duration={T.prompt.dur} />
    </Sequence>
    <Sequence from={T.deck.from} durationInFrames={T.deck.dur}>
      <ModelDeck {...T.deck.marks} duration={T.deck.dur} />
    </Sequence>
    <Sequence from={T.bill.from} durationInFrames={T.bill.dur}>
      <BillUp {...T.bill.marks} duration={T.bill.dur} />
    </Sequence>
  </AbsoluteFill>
);
