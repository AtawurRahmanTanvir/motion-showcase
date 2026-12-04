import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile } from "remotion";
import { RedFlash } from "./primitives";
import { T } from "./timing";
import { AllAiOverlay } from "./scenes/AllAiOverlay";
import { SeedanceCost } from "./scenes/SeedanceCost";
import { NewMethod } from "./scenes/NewMethod";
import { CouponOverlay } from "./scenes/CouponOverlay";
import { HeadToDreamFace } from "./scenes/HeadToDreamFace";
import { ScreenShowcase } from "./scenes/ScreenShowcase";
import { FeaturesOverlay } from "./scenes/FeaturesOverlay";

// A-roll plays underneath for the whole runtime (its audio is the voiceover);
// MG scenes either overlay it or cover it full-frame.
export const LexroVideo: React.FC = () => {
  const s = T;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <OffthreadVideo src={staticFile("lexro.mp4")} />

      <Sequence from={s.allAi.from} durationInFrames={s.allAi.dur}>
        <AllAiOverlay {...s.allAi.marks} duration={s.allAi.dur} />
      </Sequence>

      <Sequence from={s.seedance.from} durationInFrames={s.seedance.dur}>
        <SeedanceCost {...s.seedance.marks} duration={s.seedance.dur} />
      </Sequence>

      <Sequence from={s.method.from} durationInFrames={s.method.dur}>
        <NewMethod {...s.method.marks} duration={s.method.dur} />
      </Sequence>

      <Sequence from={s.coupon.from} durationInFrames={s.coupon.dur}>
        <CouponOverlay {...s.coupon.marks} duration={s.coupon.dur} />
      </Sequence>

      <Sequence from={s.dreamface.from} durationInFrames={s.dreamface.dur}>
        <HeadToDreamFace {...s.dreamface.marks} duration={s.dreamface.dur} />
      </Sequence>

      <Sequence from={s.screen.from} durationInFrames={s.screen.dur}>
        <ScreenShowcase recordingFrom={s.screen.recordingFrom} below={s.screen.marks.below} duration={s.screen.dur} />
      </Sequence>

      <Sequence from={s.features.from} durationInFrames={s.features.dur}>
        <FeaturesOverlay duration={s.features.dur} />
      </Sequence>

      {/* red flash cuts into each full-frame MG scene */}
      <RedFlash at={s.seedance.from} />
      <RedFlash at={s.method.from} />
      <RedFlash at={s.dreamface.from} />
    </AbsoluteFill>
  );
};
