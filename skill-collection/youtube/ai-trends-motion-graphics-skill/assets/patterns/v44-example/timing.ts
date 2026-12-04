import { sec } from "../brand/brand";
import { BOX, Rect, Seg } from "../v43/frame";
import AUTO from "./autocrop.json";

// Absolute seconds in "44-Depth POV Explainer.mp4". Boundaries from the SRT, word marks from
// Whisper (src/v44/words.json). 4:46.3-5:42.5 is the sample-video snippet: no graphics, no framing.

const scene = <K extends string>(start: number, end: number, marks: Record<K, number> = {} as Record<K, number>) => ({
  from: sec(start),
  dur: sec(end) - sec(start),
  marks: Object.fromEntries(Object.entries(marks).map(([k, v]) => [k, sec(v as number) - sec(start)])) as Record<K, number>,
});

export const SNIPPET = { start: 286.3, end: 342.5 };

export const T = {
  // ---------- hook ----------
  stats: scene(15.1, 25.0, { v1: 15.28, v2: 18.99, money: 20.36, age: 22.29 }),
  noAI: scene(25.2, 35.0, { none: 26.92, clip: 29.03, code: 30.12 }),
  endChip: scene(35.0, 39.8),
  luck: scene(39.5, 46.6, { luck: 39.68, twice: 41.56, formula: 43.28 }),
  skill: scene(46.8, 54.2),
  cta: scene(54.3, 61.6, { like: 55.46, sub: 55.88, comment: 56.54 }),
  part1: scene(61.7, 65.0),
  fiveThings: scene(71.6, 78.2, { five: 73.24, notAI: 74.24 }),

  // ---------- part 1: why it went viral ----------
  r1a: scene(78.3, 87.6),
  r1b: scene(87.9, 96.0),
  r1c: scene(99.0, 105.6),
  oneWord: scene(105.7, 112.2, { title: 109.36 }),
  sameTitle: scene(112.2, 118.3, { sperm: 112.4, polar: 114.6, humpback: 115.52 }),
  noIntro: scene(118.3, 124.4, { hey: 120.4, floating: 121.84 }),
  later: scene(126.2, 131.3),
  chapterQ: scene(131.4, 135.3),
  minute6: scene(135.4, 141.7),
  whale1: scene(141.75, 145.2),
  loop: scene(145.2, 151.32, { danger: 145.2, last: 146.48, different: 148.8 }),
  pacing: scene(151.32, 164.32, { every4: 151.32, sentences: 155.72, cuts: 160.2 }),
  mgDemo: scene(164.32, 169.08, { gauge: 165.16, labels: 166.49, counter: 167.84 }),
  code: scene(169.08, 174.3, { you: 171.36 }),
  sameFormat: scene(174.3, 180.8),
  comment: scene(180.8, 189.88, { ask: 183.08, idea: 186.44 }),
  fact: scene(189.88, 193.64, { claim: 190.92, wrong: 192.47 }),
  whale2: scene(193.64, 195.52),
  factFix: scene(195.52, 201.52, { claim: 195.52, wrong: 195.52, fixed: 198.68 }),
  part2: scene(201.52, 204.6),

  // ---------- part 2: build it ----------
  install: scene(204.6, 209.8),
  asks: scene(209.8, 213.6),
  setsUp: scene(213.7, 217.0),
  env: scene(217.07, 221.0, { a: 218.4, b: 219.2, c: 220.0 }),
  envShot: scene(221.0, 226.0),
  pixabay: scene(226.03, 231.2, { free: 230.51 }),
  noaa: scene(231.2, 239.6),
  readScript: scene(241.2, 246.8),
  tags: scene(246.9, 261.0, { whisper: 255.64, pause: 256.48, beat: 257.17 }),
  person: scene(261.1, 264.7),
  approve: scene(264.7, 270.9),
  comingUp: scene(271.1, 279.5),
  upNext: scene(282.0, 286.3, { snippet: 283.68 }),

  // ---------- part 3: description & thumbnail ----------
  part3: scene(342.5, 345.2),
  basics: scene(345.2, 352.1, { ts: 345.92, disc: 346.83, intro: 347.62, hash: 349.4, links: 350.15 }),
  sources: scene(352.2, 360.9),
  trust: scene(360.9, 370.1),
  formatTitle: scene(372.1, 381.5),
  oneNiche: scene(381.6, 390.3),
  ownSpin: scene(390.4, 401.1, { color: 395.8, character: 396.82, style: 397.94 }),
  recognize: scene(401.1, 403.5),
  commentEnd: scene(406.6, 411.8),
};

// footage layout: only B-roll / screen segments are framed; presenter, intro and snippet stay full.
const top = (start: number, end: number, crop?: Rect): Seg => ({ start, end, box: BOX.top, crop });

const RAW_SEGS: Seg[] = [
  { start: 25.1, end: 35.6, box: BOX.upper },
  top(78.3, 105.7),
  top(112.2, 118.3),
  top(124.4, 141.7),
  top(174.3, 180.8),
  top(202.4, 207.4),
  top(221.0, 226.0),
  top(231.2, 239.6),
  top(241.9, 278.7),
  top(SNIPPET.end, 370.1),
  top(372.1, 381.6),
];

const autoSplit = (s: Seg): Seg[] =>
  s.crop
    ? [s]
    : (AUTO as number[][])
        .filter((r) => r[1] > s.start && r[0] < s.end)
        .map((r) => ({ ...s, start: Math.max(s.start, r[0]), end: Math.min(s.end, r[1]), crop: [r[2], r[3], r[4], r[5]] as Rect }));

// frame steps down only while a title sits above it
const TITLED = [T.r1a, T.r1b, T.r1c, T.sameTitle, T.later, T.chapterQ, T.minute6, T.sameFormat, T.install, T.envShot, T.noaa, T.readScript, T.tags, T.person, T.approve, T.comingUp, T.basics, T.sources, T.trust, T.formatTitle]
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
    return { ...s, start: a, end: b, box: TITLED.some(([x, y]) => mid >= x && mid < y) ? BOX.top : BOX.center };
  });
};

export const FRAME_SEGS: Seg[] = RAW_SEGS.flatMap(autoSplit).flatMap(titleSplit);

export const V44_DURATION = sec(413.6);
