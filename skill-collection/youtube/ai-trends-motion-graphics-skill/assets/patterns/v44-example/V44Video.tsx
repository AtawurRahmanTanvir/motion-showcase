import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { FRAME_SEGS, T } from "./timing";
import { FramedSource } from "../v43/frame";
import { StepChip } from "../v43/parts";
import { ChapterList, MLTitle, TitleRow } from "../v43/ml";
import {
  CaptionRow,
  CodeCard,
  CommentCard,
  EnvCard,
  FactCard,
  HookStats,
  LoopCard,
  LuckFormula,
  MotionDemo,
  OneWordCard,
  PacingCard,
  PixabayCard,
  ReasonCard,
  SkillChip,
  UpNextCard,
  WhaleScene,
} from "./cards";

// V44: Depth POV channel breakdown. Same system as V43 (polished hook, Matt Loui body, footage never
// covered, rim hugs content, centred when no title). WhaleKit shots only on whale lines with no B-roll.
// 4:46.3-5:42.5 (sample-video snippet) is left exactly as the source.

const PARTS = [
  { title: "Why it went viral", icon: "sparkles" as const },
  { title: "Build it with Claude", icon: "key" as const },
  { title: "Description & thumbnail", icon: "image" as const },
];

const S: React.FC<{ s: { from: number; dur: number }; children: React.ReactNode }> = ({ s, children }) => (
  <Sequence from={s.from} durationInFrames={s.dur}>
    {children}
  </Sequence>
);

export const V44Video: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <FramedSource src="v44_4k.mp4" segs={FRAME_SEGS} />

    {/* ---------- hook ---------- */}
    <S s={T.stats}><HookStats {...T.stats.marks} duration={T.stats.dur} /></S>
    <S s={T.noAI}>
      <CaptionRow
        duration={T.noAI.dur}
        items={["None of it is *AI footage*", "Not *one* clip"]}
        marks={[T.noAI.marks.none, T.noAI.marks.clip]}
        swapText="Every scene built with *code*"
        swapAt={T.noAI.marks.code}
      />
    </S>
    <S s={T.endChip}><StepChip duration={T.endChip.dur} kicker="Stick to the end" text="You'll make *one yourself*" /></S>
    <S s={T.luck}><LuckFormula {...T.luck.marks} duration={T.luck.dur} /></S>
    <S s={T.skill}><SkillChip duration={T.skill.dur} kicker="I did the boring part" text="Packed into a *Claude skill*" /></S>
    <S s={T.cta}>
      <CaptionRow
        duration={T.cta.dur}
        items={["Like", "Subscribe", "Comment the *next niche*"]}
        marks={[T.cta.marks.like, T.cta.marks.sub, T.cta.marks.comment]}
      />
    </S>
    <S s={T.part1}><ChapterList duration={T.part1.dur} active={0} parts={PARTS} /></S>
    <S s={T.fiveThings}><StepChip duration={T.fiveThings.dur} kicker="Why it blew up" text="*5 things*, and AI isn't one" /></S>

    {/* ---------- part 1 ---------- */}
    <S s={T.r1a}><MLTitle duration={T.r1a.dur} num="01" text="Black & white, *one red word*" /></S>
    <S s={T.r1b}><MLTitle duration={T.r1b.dur} kicker="Half a second, whole story" text="Tiny diver vs a *giant*" /></S>
    <S s={T.r1c}><MLTitle duration={T.r1c.dur} kicker="Even with no YOU" text="Still *one* red word" /></S>
    <S s={T.oneWord}><OneWordCard {...T.oneWord.marks} duration={T.oneWord.dur} /></S>
    <S s={T.sameTitle}>
      <TitleRow
        duration={T.sameTitle.dur}
        kicker="Why you'd never want to meet a…"
        items={[{ text: "Sperm whale" }, { text: "Polar bear" }, { text: "Humpback" }]}
        marks={[T.sameTitle.marks.sperm, T.sameTitle.marks.polar, T.sameTitle.marks.humpback]}
      />
    </S>
    <S s={T.noIntro}>
      <ReasonCard
        duration={T.noIntro.dur}
        num="03"
        title="*No* intro"
        lines={[
          { at: T.noIntro.marks.hey, text: "\"Hey guys…\"", strike: true },
          { at: T.noIntro.marks.floating, text: "1 second in: *you're floating*" },
        ]}
      />
    </S>
    <S s={T.later}><MLTitle duration={T.later.dur} text="Explained *3.5 minutes* later" /></S>
    <S s={T.chapterQ}><MLTitle duration={T.chapterQ.dur} text="Every chapter ends on a *question*" /></S>
    <S s={T.minute6}><MLTitle duration={T.minute6.dur} kicker="Minute 6" text={'"What would *you* do?"'} /></S>
    <S s={T.whale1}><WhaleScene duration={T.whale1.dur} kind="glide" caption="The whale *doesn't care* about you" captionAt={sec(143.81 - 141.75)} /></S>
    <S s={T.loop}><LoopCard {...T.loop.marks} duration={T.loop.dur} /></S>
    <S s={T.pacing}><PacingCard {...T.pacing.marks} duration={T.pacing.dur} /></S>
    <S s={T.mgDemo}><MotionDemo {...T.mgDemo.marks} duration={T.mgDemo.dur} /></S>
    <S s={T.code}><CodeCard {...T.code.marks} duration={T.code.dur} /></S>
    <S s={T.sameFormat}><MLTitle duration={T.sameFormat.dur} num="05" text="Same format *every time*" /></S>
    <S s={T.comment}><CommentCard {...T.comment.marks} duration={T.comment.dur} /></S>
    <S s={T.fact}><FactCard {...T.fact.marks} duration={T.fact.dur} /></S>
    <S s={T.whale2}><WhaleScene duration={T.whale2.dur} kind="shadow" caption="*Cuvier's beaked whales* do" captionAt={2} /></S>
    <S s={T.factFix}><FactCard {...T.factFix.marks} duration={T.factFix.dur} /></S>
    <S s={T.part2}><ChapterList duration={T.part2.dur} active={1} parts={PARTS} /></S>

    {/* ---------- part 2 ---------- */}
    <S s={T.install}><MLTitle duration={T.install.dur} num="01" text="Install the skill, it runs *everything*" /></S>
    <S s={T.asks}><StepChip duration={T.asks.dur} kicker="No niche yet?" text="Claude *stops and asks* you first" /></S>
    <S s={T.setsUp}><StepChip duration={T.setsUp.dur} icon="folder" text="Sets everything up *on your PC*" /></S>
    <S s={T.env}><EnvCard duration={T.env.dur} marks={[T.env.marks.a, T.env.marks.b, T.env.marks.c]} /></S>
    <S s={T.envShot}><MLTitle duration={T.envShot.dur} num="02" text="Fill in the *.env* file" /></S>
    <S s={T.pixabay}><PixabayCard {...T.pixabay.marks} duration={T.pixabay.dur} /></S>
    <S s={T.noaa}><MLTitle duration={T.noaa.dur} kicker="Free footage" text="Clips from *NOAA* or *Pexels*" /></S>
    <S s={T.readScript}><MLTitle duration={T.readScript.dur} num="03" text="Read the script *yourself*" /></S>
    <S s={T.tags}>
      <TitleRow
        duration={T.tags.dur}
        kicker="ElevenLabs v4 · emotion tags"
        items={[{ text: "[whisper]" }, { text: "[pause]" }, { text: "[dry beat]" }]}
        marks={[T.tags.marks.whisper, T.tags.marks.pause, T.tags.marks.beat]}
      />
    </S>
    <S s={T.person}><MLTitle duration={T.person.dur} text="A person, *not a robot*" /></S>
    <S s={T.approve}><MLTitle duration={T.approve.dur} num="04" text="Your job: hit *approve*" /></S>
    <S s={T.comingUp}><MLTitle duration={T.comingUp.dur} kicker="Stick around" text="Description + *thumbnail* at the end" /></S>
    <S s={T.upNext}><UpNextCard {...T.upNext.marks} duration={T.upNext.dur} /></S>

    {/* ---------- 4:46-5:42 snippet: untouched ---------- */}

    {/* ---------- part 3 ---------- */}
    <S s={T.part3}><ChapterList duration={T.part3.dur} active={2} parts={PARTS} /></S>
    <S s={T.basics}>
      <TitleRow
        duration={T.basics.dur}
        kicker="Description basics"
        items={[{ text: "Timestamps" }, { text: "Disclaimer" }, { text: "Short intro" }, { text: "Hashtags" }, { text: "Related videos" }]}
        marks={[T.basics.marks.ts, T.basics.marks.disc, T.basics.marks.intro, T.basics.marks.hash, T.basics.marks.links]}
      />
    </S>
    <S s={T.sources}><MLTitle duration={T.sources.dur} kicker="What most channels skip" text="Add your *sources*" /></S>
    <S s={T.trust}><MLTitle duration={T.trust.dur} text="Way more *trustworthy*" /></S>
    <S s={T.formatTitle}><MLTitle duration={T.formatTitle.dur} kicker="Titles & thumbnails" text="One format, *one red word*" /></S>
    <S s={T.oneNiche}><StepChip duration={T.oneNiche.dur} kicker="So YouTube gets you" text="*One* format, *one* niche" /></S>
    <S s={T.ownSpin}>
      <CaptionRow
        duration={T.ownSpin.dur}
        items={["Your *colour*", "Your *character*", "Your *style*"]}
        marks={[T.ownSpin.marks.color, T.ownSpin.marks.character, T.ownSpin.marks.style]}
      />
    </S>
    <S s={T.recognize}><StepChip duration={T.recognize.dur} text="Your channel's *signature*" /></S>
    <S s={T.commentEnd}><StepChip duration={T.commentEnd.dur} icon="comment" text="Comment the *next niche*" /></S>
  </AbsoluteFill>
);

// local helper for seconds-in-scene props
function sec(s: number) {
  return Math.round(s * 30);
}
