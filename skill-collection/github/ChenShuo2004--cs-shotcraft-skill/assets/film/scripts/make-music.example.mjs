/**
 * What the score plays. The engine that plays it is scripts/lib/synth.mjs.
 *
 * C major, one chord per two seconds (120bpm), arranged as a climb — the point
 * of a promo score is that the last third feels like it earned something, and
 * the way to get that is to add *parts*, not volume.
 *
 * `d` is note density (0 sparse / 1 walking / 2 running), `drums` is the kit
 * stage (0 none / 1 shaker / 2 + kick / 3 + snaps), `top` adds an octave accent
 * on the downbeat, `last` resolves and rings out to the end.
 *
 * Output: out/bgm.wav, converted to public/bgm.mp3 by `npm run music`.
 */
import { synth } from './lib/synth.mjs';

const bars = [
  { ch: 'C9', d: 0, drums: 0 },              // 0:00 open — pluck and pad only
  { ch: 'C9', d: 0, drums: 0, top: true },
  { ch: 'F9', d: 1, drums: 1 },              // 0:04 shaker in, bass starts walking
  { ch: 'C9', d: 1, drums: 1 },
  { ch: 'G',  d: 1, drums: 1, top: true },
  { ch: 'AM7', d: 1, drums: 1 },
  { ch: 'F9', d: 2, drums: 2 },              // 0:12 kick joins, running eighths
  { ch: 'G',  d: 2, drums: 2, top: true },
  { ch: 'C9', d: 2, drums: 2 },
  { ch: 'AM7', d: 2, drums: 3 },             // 0:18 snaps on 2 and 4 — full kit
  { ch: 'F9', d: 2, drums: 3, top: true },
  { ch: 'G',  d: 2, drums: 3 },
  { ch: 'C9', d: 2, drums: 3, top: true },   // 0:24 the payoff — busiest bars
  { ch: 'EM7', d: 2, drums: 3 },
  { ch: 'F9', d: 2, drums: 3, top: true },
  { ch: 'G',  d: 2, drums: 3 },
  { ch: 'C9', d: 2, drums: 3, top: true },
  { ch: 'F9', d: 1, drums: 2 },              // one bar of air before the turn
  { ch: 'G',  d: 1, drums: 2, top: true },   // 0:36 cta
  { ch: 'C9', d: 0, drums: 0, last: true },  // 0:38 resolve, rings to the end
];

// Beat starts, copied from src/story.ts — the accents land on the same frames
// the captions change. Change the timeline and you MUST change this too.
const cuts = [0, 190, 540, 1000, 1400, 1850, 2150];

/** Section loudness. A few dB apart at most: the climb is in the parts. */
const sectionGain = (t) => {
  if (t < 3.2) return 0.62;
  if (t < 9.0) return 0.78;
  if (t < 16.7) return 0.88;
  if (t < 23.3) return 0.94;
  if (t < 30.8) return 1.0;
  if (t < 35.8) return 0.97;
  return 0.9;
};

synth({ totalFrames: 2420, bars, cuts, sectionGain, out: 'out/bgm.wav' });
