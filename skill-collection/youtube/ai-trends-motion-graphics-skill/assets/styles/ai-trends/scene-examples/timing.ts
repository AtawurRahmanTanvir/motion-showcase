import { sec } from "./theme";

// Absolute times (seconds) in V42-LexroAI.mp4. Segment boundaries come from
// "Lexro AI srt.srt"; word marks inside a segment from Whisper (src/lexro-words.json).
const W = {
  face: 2.84,
  voice: 3.36,
  move: 4.1,
  allAi: 5.05,
  allAiEnd: 8.2,

  realHuman: 12.47,
  seedance: 17.2,
  omni: 18.55,
  longVideo: 20.5,
  addsUp: 22.2,
  seedanceEnd: 23.2,

  method: 24.1,
  cost: 26.6,
  freePlan: 29.7,
  cent: 31.9,
  methodEnd: 32.7,

  couponStart: 32.8,
  code: 34.4,
  checkout: 35.2,
  ten: 35.9,
  couponEnd: 37.45,

  headOver: 37.5,
  dreamface: 38.6,
  link: 39.65,
  dreamfaceEnd: 39.95,

  recording: 38.8, // screen recording starts here in the source
  below: 40.8,
  screenEnd: 42.03,
  featuresEnd: 44.97,
};

/** Build a scene: absolute start/end + marks converted to frames relative to start. */
const scene = <K extends string>(start: number, end: number, marks: Record<K, number>) => ({
  from: sec(start),
  dur: sec(end) - sec(start),
  marks: Object.fromEntries(
    Object.entries(marks).map(([k, v]) => [k, sec(v as number) - sec(start)]),
  ) as Record<K, number>,
});

export const T = {
  allAi: scene(W.face - 0.25, W.allAiEnd, { face: W.face, voice: W.voice, move: W.move, allAi: W.allAi }),
  seedance: scene(W.realHuman, W.seedanceEnd, {
    seedance: W.seedance,
    omni: W.omni,
    longVideo: W.longVideo,
    addsUp: W.addsUp,
  }),
  method: scene(W.method, W.methodEnd, { cost: W.cost, freePlan: W.freePlan, cent: W.cent }),
  coupon: scene(W.couponStart, W.couponEnd, { code: W.code, checkout: W.checkout, ten: W.ten }),
  dreamface: scene(W.headOver, W.dreamfaceEnd, { link: W.dreamface, click: W.link }),
  screen: {
    ...scene(W.dreamfaceEnd, W.screenEnd, { below: W.below }),
    recordingFrom: sec(W.recording),
  },
  features: scene(W.screenEnd, W.featuresEnd, {}),
};
