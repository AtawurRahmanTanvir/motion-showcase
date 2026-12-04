import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { FRAME_SEGS, T } from "./timing";
import { FramedSource } from "./frame";
import { ChipRow, StepChip } from "./parts";
import { EasyFastCheap, FacelessRow, HookStats, MistakeCard, PromiseColumn } from "./hook";
import { ClaudeProCard, MismatchCard, Pipeline, SnippetFrame } from "./cards";
import { BatchColumn, ChapterList, MLTitle, OnceSetup, TitleRow, ToolSlots } from "./ml";

// V43 Explainer tutorial. The source carries the voice for the whole runtime. Footage is never
// covered by text: when a caption is needed the footage shrinks into a copper-rimmed frame
// (FRAME_SEGS) and the text sits in the freed space. Hook = Zinny/Pinterest/ai-trends devices;
// from 1:13 on = Matt Loui (titles above framed screens, keyframed zooms, chapter list).

const S: React.FC<{ s: { from: number; dur: number }; children: React.ReactNode }> = ({ s, children }) => (
  <Sequence from={s.from} durationInFrames={s.dur}>
    {children}
  </Sequence>
);

export const V43Video: React.FC<{ overlayOnly?: boolean }> = ({ overlayOnly = false }) => (
  <AbsoluteFill style={{ backgroundColor: overlayOnly ? "transparent" : "#000" }}>
    {!overlayOnly && <FramedSource src="v43.mp4" segs={FRAME_SEGS} />}

    {/* ---------- hook ---------- */}
    <S s={T.stats}><HookStats {...T.stats.marks} duration={T.stats.dur} /></S>
    <S s={T.faceless}>
      <FacelessRow
        duration={T.faceless.dur}
        marks={[T.faceless.marks.explainer, T.faceless.marks.history, T.faceless.marks.behavior, T.faceless.marks.science, T.faceless.marks.ink]}
        build={T.faceless.marks.build}
      />
    </S>
    <S s={T.promise}><PromiseColumn {...T.promise.marks} duration={T.promise.dur} /></S>
    <S s={T.mistake}><MistakeCard {...T.mistake.marks} duration={T.mistake.dur} title="1 mistake almost everyone makes" /></S>
    <S s={T.efc}><EasyFastCheap {...T.efc.marks} duration={T.efc.dur} /></S>
    <S s={T.stick}><StepChip duration={T.stick.dur} kicker="Every step matters" text="Stick with me till the *end*" /></S>
    <S s={T.part1}><ChapterList duration={T.part1.dur} active={0} /></S>

    {/* ---------- part 1 ---------- */}
    <S s={T.once1}><StepChip duration={T.once1.dur} kicker="Setup" text="You only do this *once*" /></S>
    <S s={T.tools}><ToolSlots {...T.tools.marks} duration={T.tools.dur} /></S>
    <S s={T.flowPlan}><MLTitle duration={T.flowPlan.dur} kicker="Google Flow" text="*Free* account or student *Pro*" /></S>
    <S s={T.claudePlan}><MLTitle duration={T.claudePlan.dur} kicker="Claude" text="The *Pro plan* is all you need" /></S>
    <S s={T.claudePro}><ClaudeProCard {...T.claudePro.marks} duration={T.claudePro.dur} /></S>
    <S s={T.s01}><MLTitle duration={T.s01.dur} num="01" text="Claude checks what's *missing*" /></S>
    <S s={T.s02}><MLTitle duration={T.s02.dur} num="02" text="D drive → *Explainer* folder" /></S>
    <S s={T.s03}><MLTitle duration={T.s03.dur} num="03" text="ElevenLabs key + Voice ID → *.env*" /></S>
    <S s={T.s04}><MLTitle duration={T.s04.dur} num="04" text="Pick your voice *carefully*" /></S>
    <S s={T.onceCard}><OnceSetup {...T.onceCard.marks} duration={T.onceCard.dur} /></S>

    {/* ---------- part 2 ---------- */}
    <S s={T.part2}><ChapterList duration={T.part2.dur} active={1} /></S>
    <S s={T.identity}>
      <TitleRow
        duration={T.identity.dur}
        kicker="Your channel identity"
        marks={[T.identity.marks.name, T.identity.marks.palette, T.identity.marks.fonts]}
        items={[
          { icon: "type", text: "Channel name" },
          { icon: "palette", text: "Colour palette" },
          { icon: "type", text: "Free Google fonts" },
        ]}
      />
    </S>
    <S s={T.s05}><MLTitle duration={T.s05.dur} kicker="Pick a palette" text="Claude writes *character & logo* prompts" /></S>
    <S s={T.s06}><MLTitle duration={T.s06.dur} text="5 character portraits + a *logo*" /></S>
    <S s={T.chars}><MLTitle duration={T.chars.dur} kicker="One-time" text="Your *character* and *logo*" /></S>
    <S s={T.topics}>
      <TitleRow
        duration={T.topics.dur}
        kicker="20 topics, each with"
        marks={[T.topics.marks.title, T.topics.marks.thumb, T.topics.marks.hook, T.topics.marks.evidence, T.topics.marks.click]}
        items={[{ text: "Title" }, { text: "Thumbnail text" }, { text: "Opening hook" }, { text: "Real evidence" }, { text: "Why they'll click" }]}
      />
    </S>
    <S s={T.threeAct}><MLTitle duration={T.threeAct.dur} kicker="Script" text="Written in a *three-act* structure" /></S>
    <S s={T.mismatch}><MismatchCard {...T.mismatch.marks} duration={T.mismatch.dur} /></S>
    <S s={T.pipeline}><Pipeline {...T.pipeline.marks} duration={T.pipeline.dur} /></S>
    <S s={T.sceneParts}><MLTitle duration={T.sceneParts.dur} kicker="Every scene" text="Narration · prompt · SFX · *motion*" /></S>

    {/* ---------- part 3 ---------- */}
    <S s={T.part3}><ChapterList duration={T.part3.dur} active={2} /></S>
    <S s={T.mistake2}><MistakeCard {...T.mistake2.marks} duration={T.mistake2.dur} title="Remember that mistake?" overSource={false} /></S>
    <S s={T.s07}><MLTitle duration={T.s07.dur} num="01" text="Upload your main *character*" /></S>
    <S s={T.s08}><MLTitle duration={T.s08.dur} text="Same character in *every image*" /></S>
    <S s={T.agent}><MLTitle duration={T.agent.dur} num="02" text="Agent settings: character + *instruction*" /></S>
    <S s={T.batch}><BatchColumn {...T.batch.marks} duration={T.batch.dur} /></S>
    <S s={T.slow}><MLTitle duration={T.slow.dur} text="Slow and steady *wins*" /></S>
    <S s={T.s09}><MLTitle duration={T.s09.dur} num="03" text="Or let Claude *download* them" /></S>

    {/* ---------- part 4 ---------- */}
    <S s={T.part4}><ChapterList duration={T.part4.dur} active={3} /></S>
    <S s={T.barely}><MLTitle duration={T.barely.dur} text="You barely edit it *yourself*" /></S>
    <S s={T.s10}><MLTitle duration={T.s10.dur} num="01" text="Drag in audio, images & *SFX*" /></S>
    <S s={T.s11}><MLTitle duration={T.s11.dur} num="02" text="Claude Code builds the *timeline*" /></S>
    <S s={T.s12}><MLTitle duration={T.s12.dur} kicker="Timeline" text="Lined up from the *timestamps*" /></S>
    <S s={T.logoCover}><MLTitle duration={T.logoCover.dur} kicker="Watermark" text="Your logo covers the *Flow logo*" /></S>
    <S s={T.snippet}><SnippetFrame duration={T.snippet.dur} clipFrom={30 * 20} /></S>

    {/* ---------- outro ---------- */}
    <S s={T.notYet}><StepChip duration={T.notYet.dur} icon="alert" text="Don't upload it *yet*" /></S>
    <S s={T.winners}>
      <ChipRow
        duration={T.winners.dur}
        header="What makes it *win*"
        marks={[T.winners.marks.topic, T.winners.marks.script, T.winners.marks.visuals, T.winners.marks.thumb]}
        items={[{ text: "Topic" }, { text: "Script" }, { text: "Visuals" }, { text: "Thumbnail" }]}
      />
    </S>
    <S s={T.creative}><StepChip duration={T.creative.dur} kicker="To win this game" text="More *creative work* than competitors" /></S>
    <S s={T.subscribe}><StepChip duration={T.subscribe.dur} icon="play" text="Like & *subscribe*" /></S>
  </AbsoluteFill>
);
