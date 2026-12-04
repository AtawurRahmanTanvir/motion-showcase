import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile } from "remotion";
import { sec } from "../../brand/brand";
import { CostCompare } from "./scenes/CostCompare";
import { FreePlan } from "./scenes/FreePlan";
import { PromoCaption } from "./scenes/PromoCaption";

// Style demo: LexroAI 23.2s–37.45s ("So today I'll show you another method … 10% extra credits")
// rebuilt in the Matt Loui motion language with the channel brand kit.
const START = 23.2;
export const DEMO_DURATION = sec(37.45) - sec(START);

/** Absolute source time → scene-relative frames. */
const scene = <K extends string>(start: number, end: number, marks: Record<K, number>) => ({
  from: sec(start) - sec(START),
  dur: sec(end) - sec(start),
  marks: Object.fromEntries(Object.entries(marks).map(([k, v]) => [k, sec(v as number) - sec(start)])) as Record<
    K,
    number
  >,
});

const T = {
  cost: scene(24.0, 28.95, { method: 24.4, reasonable: 27.2, cost: 27.97 }),
  free: scene(28.95, 32.7, { free: 29.7, tryIt: 30.4, cent: 31.9 }),
  promo: scene(32.75, 37.45, { promo: 34.3, checkout: 35.06, ten: 35.9 }),
};

export const MattLouiDemo: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <OffthreadVideo src={staticFile("lexro.mp4")} startFrom={sec(START)} />
    <Sequence from={T.cost.from} durationInFrames={T.cost.dur}>
      <CostCompare {...T.cost.marks} duration={T.cost.dur} />
    </Sequence>
    <Sequence from={T.free.from} durationInFrames={T.free.dur}>
      <FreePlan {...T.free.marks} duration={T.free.dur} />
    </Sequence>
    <Sequence from={T.promo.from} durationInFrames={T.promo.dur}>
      <PromoCaption {...T.promo.marks} duration={T.promo.dur} />
    </Sequence>
  </AbsoluteFill>
);
