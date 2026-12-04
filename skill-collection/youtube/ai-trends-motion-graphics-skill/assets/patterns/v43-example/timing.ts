import { sec } from "../brand/brand";
import { BOX, Rect, Seg } from "./frame";
import AUTO from "./autocrop.json";

// Absolute seconds in V43-Explainer-before motion.mp4. Scene boundaries from V43-Explainer.srt,
// word marks inside segments from Whisper (src/v43/words.json).

/** Build a scene: absolute start/end + marks converted to frames relative to start. */
const scene = <K extends string>(start: number, end: number, marks: Record<K, number> = {} as Record<K, number>) => ({
  from: sec(start),
  dur: sec(end) - sec(start),
  marks: Object.fromEntries(Object.entries(marks).map(([k, v]) => [k, sec(v as number) - sec(start)])) as Record<K, number>,
});

export const T = {
  // ---------- hook ----------
  stats: scene(0, 11.4, { videos: 0.08, views: 3.65, subs: 4.72, money: 8.58, months: 10.26 }),
  faceless: scene(12.67, 24.8, { explainer: 13.56, history: 15.54, behavior: 16.52, science: 17.36, ink: 18.5, build: 20.65 }),
  promise: scene(24.85, 34.25, { script: 25.44, voice: 26.72, capcut: 30.89 }),
  mistake: scene(34.3, 41.35, { reveal: 37.36, instead: 39.51 }),
  efc: scene(43.8, 49.1, { easiest: 44.72, fastest: 45.41, cheapest: 46.36 }),
  stick: scene(49.15, 57.5),
  part1: scene(57.6, 59.5),

  // ---------- part 1: setup ----------
  once1: scene(61.43, 66.6),
  tools: scene(66.7, 72.65, { claude: 68.48, capcut: 69.41, flow: 70.17 }),
  flowPlan: scene(72.7, 77.6),
  claudePlan: scene(77.75, 81.0),
  claudePro: scene(81.0, 84.95, { time: 81.11, videos: 82.9 }),
  s01: scene(84.97, 90.6),
  s02: scene(90.73, 96.4),
  s03: scene(96.83, 107.1),
  s04: scene(113.3, 123.75),
  onceCard: scene(123.8, 128.75, { never: 127.02 }),

  // ---------- part 2: channel ----------
  part2: scene(128.8, 131.5),
  identity: scene(134.5, 141.4, { name: 137.26, palette: 138.28, fonts: 139.96 }),
  s05: scene(141.63, 145.8),
  s06: scene(158.57, 165.3),
  chars: scene(179.2, 183.0),
  topics: scene(191.4, 205.9, { title: 198.33, thumb: 199.07, hook: 200.04, evidence: 201.12, click: 203.43 }),
  threeAct: scene(220.03, 225.6),
  mismatch: scene(230.4, 238.6, { neq: 233.64, fix: 237.11 }),
  pipeline: scene(240.83, 256.0, { audio: 240.91, stamps: 244.58, prompts: 248.46, lineup: 250.54 }),
  sceneParts: scene(280.93, 284.0),

  // ---------- part 3: images in Flow ----------
  part3: scene(284.0, 288.4),
  mistake2: scene(288.4, 296.5, { reveal: 291.78 }),
  s07: scene(304.97, 310.6),
  s08: scene(310.83, 319.9),
  agent: scene(319.93, 325.0),
  batch: scene(325.8, 340.0, { closeUp: 330.55, prompt: 331.73, quality: 333.84, oneByOne: 337.36 }),
  slow: scene(354.03, 356.6),
  s09: scene(375.5, 381.0),

  // ---------- part 4: CapCut ----------
  part4: scene(382.2, 384.9),
  barely: scene(387.9, 390.5),
  s10: scene(390.6, 400.8),
  s11: scene(403.4, 408.0),
  s12: scene(411.7, 419.3),
  logoCover: scene(419.3, 426.0),
  snippet: scene(426.7, 429.4),

  // ---------- outro ----------
  notYet: scene(431.27, 433.4),
  winners: scene(441.4, 447.0, { topic: 442.36, script: 443.44, visuals: 444.36, thumb: 445.7 }),
  creative: scene(453.3, 461.5),
  subscribe: scene(464.5, 468.3),
};

// ---------- footage layout: shrunk into a rounded copper-rimmed frame + keyframed zooms ----------

const C = {
  studentIntro: [110, 306, 1700, 468] as Rect,
  studentOffers: [344, 108, 1232, 864] as Rect,
  charGrid: [64, 74, 1792, 932] as Rect,
  charSheetA: [206, 0, 1506, 1080] as Rect,
  charSheetB: [234, 132, 1452, 816] as Rect,
  logoSquare: [678, 258, 564, 564] as Rect,
  claudePlans: [204, 58, 1512, 964] as Rect,
  envFile: [140, 378, 1640, 324] as Rect,
  eleven: [66, 81, 1788, 918] as Rect,
  elevenVoices: [380, 300, 1260, 709] as Rect,
  paletteOptions: [300, 285, 960, 540] as Rect,
  topicsPage: [332, 88, 1256, 904] as Rect,
  topicsList: [420, 200, 1120, 630] as Rect,
  agentPanel: [960, 150, 960, 540] as Rect,
  capcutTimeline: [150, 518, 1000, 562] as Rect,
};

// crop omitted = auto: hug the real content (scripts/autocrop.py over ffmpeg cropdetect), so the
// rim sits right on the screen recording instead of around the source's black margins
const top = (start: number, end: number, crop?: Rect, float = 0): Seg => ({ start, end, box: BOX.top, crop, float });

const autoSplit = (s: Seg): Seg[] =>
  s.crop
    ? [s]
    : (AUTO as number[][])
        .filter((r) => r[1] > s.start && r[0] < s.end)
        .map((r) => ({ ...s, start: Math.max(s.start, r[0]), end: Math.min(s.end, r[1]), crop: [r[2], r[3], r[4], r[5]] as Rect }));

const RAW_SEGS: Seg[] = [
  // hook
  { start: 12.4, end: 24.8, box: BOX.upper },
  { start: 24.8, end: 34.3, box: BOX.right },
  // part 1
  top(72.7, 74.2, C.studentIntro),
  top(74.2, 77.7, C.studentOffers),
  top(77.7, 81.0, C.claudePlans),
  top(84.95, 97.6),
  top(97.6, 101.0, C.envFile),
  top(101.0, 108.5, C.eleven),
  top(108.5, 115.4, C.elevenVoices),
  top(115.4, 123.8, C.eleven),
  // part 2
  top(131.5, 141.6),
  top(141.6, 146.0, C.paletteOptions),
  top(146.0, 172.0),
  // character sheets + logo, each cropped to the image and floating in 3D
  top(172.0, 174.0, C.charGrid, 1),
  top(174.0, 177.3, undefined, 1),
  top(177.3, 180.2, C.charSheetA, 1),
  top(180.2, 181.8, C.charSheetB, 1),
  top(181.8, 184.5, C.logoSquare, 1),
  top(184.5, 195.5),
  top(195.5, 196.6, C.topicsPage),
  top(196.6, 205.9, C.topicsList),
  top(205.9, 230.4),
  top(256.0, 284.0),
  // part 3
  top(296.5, 319.9),
  top(319.9, 325.8, C.agentPanel),
  { start: 325.8, end: 340.0, box: BOX.right },
  top(340.0, 382.2),
  // part 4
  top(384.9, 411.7),
  top(411.7, 419.3, C.capcutTimeline),
  top(419.3, 426.7),
];

// The footage only steps down to make room while a title is on screen above it; otherwise it
// sits big and centred. Titles closer than 1.5 s are merged so the frame doesn't bounce.
const TITLED = [
  T.flowPlan, T.claudePlan, T.s01, T.s02, T.s03, T.s04, T.identity, T.s05, T.s06, T.chars, T.topics, T.threeAct,
  T.sceneParts, T.s07, T.s08, T.agent, T.slow, T.s09, T.barely, T.s10, T.s11, T.s12, T.logoCover,
]
  .map((s) => [s.from / 30, (s.from + s.dur) / 30])
  .sort((a, b) => a[0] - b[0])
  .reduce<number[][]>((acc, iv) => {
    const last = acc[acc.length - 1];
    if (last && iv[0] - last[1] < 1.5) last[1] = Math.max(last[1], iv[1]);
    else acc.push([...iv]);
    return acc;
  }, []);

const titleSplit = (s: Seg): Seg[] => {
  if (s.box !== BOX.top) return [s];
  const cuts = [s.start, s.end, ...TITLED.flat().filter((c) => c > s.start && c < s.end)].sort((a, b) => a - b);
  return cuts.slice(0, -1).map((a, i) => {
    const b = cuts[i + 1];
    const mid = (a + b) / 2;
    const titled = TITLED.some(([x, y]) => mid >= x && mid < y);
    return { ...s, start: a, end: b, box: titled ? BOX.top : BOX.center };
  });
};

export const FRAME_SEGS: Seg[] = RAW_SEGS.flatMap(autoSplit).flatMap(titleSplit);

export const V43_DURATION = sec(470.7);
