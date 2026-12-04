/**
 * The score engine — pure code, no third-party samples, no randomness.
 *
 * This is a promo, so the brief is *bright and moving*, not atmospheric: a
 * wooden pluck carrying the tune, a bass that plays a rhythm rather than a
 * drone, a shaker and a soft kick underneath, and a pad kept quiet enough to
 * stay a bed. Major key, no minor cadences, nothing brooding.
 *
 * (The first cut of this was A♭ with an F-minor centre, felt piano and a long
 * dark room — atmospheric, and completely wrong for an ad. Everything here is
 * the correction: brighter voices, faster attacks, a much shorter room, and
 * drums that arrive in stages so the piece climbs instead of hovering.)
 *
 * The same config always produces byte-identical audio: the only "noise" here
 * comes out of a seeded generator, so a re-render never quietly changes the
 * mix.
 *
 * This file knows how to play. What to play lives in make-music.mjs.
 */
import { writeFileSync } from 'node:fs';

const SR = 44100;
const FPS = 60;
export const BAR = 2; // seconds — one chord, four beats at 120bpm
const BEAT = BAR / 4;

const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

/**
 * Chord table — C major, add9 voicings throughout.
 *
 * Voicings are written out rather than derived so the top voice moves by a
 * step or two between chords instead of jumping an octave. There is exactly
 * one minor chord in the film (Am7, the relative minor) and it is colour on
 * the way up, never a resting place.
 */
export const CH = {
  C9: { bass: 36, notes: [64, 67, 72, 74] }, // Cadd9
  F9: { bass: 41, notes: [65, 69, 72, 76] }, // Fadd9
  G: { bass: 43, notes: [62, 67, 71, 74] }, // G
  AM7: { bass: 45, notes: [64, 67, 72, 76] }, // Am7
  EM7: { bass: 40, notes: [64, 67, 71, 74] }, // Em7
};

/**
 * Where the pluck puts its notes inside a bar, by density.
 *
 * Density is how a section gets busier; loudness is not. Row 0 is the intro
 * (two notes and a lot of air), row 2 is the payoff — running eighths with a
 * syncopated push just before the bar line.
 */
const PATTERN = [
  { on: [0, 1.0], pick: [0, 2] },
  { on: [0, 0.5, 1.0, 1.5], pick: [0, 2, 1, 3] },
  { on: [0, 0.25, 0.5, 1.0, 1.25, 1.5, 1.75], pick: [0, 2, 1, 3, 2, 0, 1] },
];

/** Deterministic noise — a plain LCG, so "random" is a function of position. */
const makeNoise = (seed = 12345) => {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return (s / 0x100000000) * 2 - 1;
  };
};

export function synth({ totalFrames, bars, cuts, sectionGain, out }) {
  const DUR = totalFrames / FPS;
  const N = Math.ceil(DUR * SR);
  const CUTS = cuts.map((f) => f / FPS);

  const L = new Float32Array(N);
  const R = new Float32Array(N);

  const add = (i, l, r) => {
    if (i >= 0 && i < N) {
      L[i] += l;
      R[i] += r;
    }
  };

  const panGains = (pan) => [
    Math.cos(((pan + 1) * Math.PI) / 4),
    Math.sin(((pan + 1) * Math.PI) / 4),
  ];

  /**
   * The lead: a wooden pluck, somewhere between a marimba and a plucked
   * string.
   *
   * Fast attack (3ms — this is a mallet, not felt), a strong second partial
   * that dies quickly for the wooden knock, and a 4th/6th pair for brightness.
   * Short decay: notes have to get out of each other's way at seven a bar.
   */
  const pluck = (tStart, midi, gain, decay, pan = 0) => {
    const f0 = mtof(midi);
    const i0 = Math.floor(tStart * SR);
    const len = Math.min(N - i0, Math.ceil(decay * 5 * SR));
    if (len <= 0) return;
    const [gl, gr] = panGains(pan);
    // partial: [ratio, level, decay multiplier]
    const parts = [
      [1, 1.0, 1.0],
      [2.001, 0.5, 0.4],
      [3.004, 0.24, 0.3],
      [4.01, 0.13, 0.22],
      [6.02, 0.05, 0.15],
      [9.05, 0.02, 0.1],
    ];
    for (let n = 0; n < len; n++) {
      const t = n / SR;
      const atk = 1 - Math.exp(-t * 320);
      let s = 0;
      for (let p = 0; p < parts.length; p++) {
        const [ratio, lvl, dm] = parts[p];
        s += lvl * Math.sin(2 * Math.PI * f0 * ratio * t) * Math.exp(-t / (decay * dm));
      }
      const v = s * atk * gain * 0.5;
      add(i0 + n, v * gl, v * gr);
    }
  };

  /**
   * Bass. Plucked, not held: it plays a figure with the kick rather than
   * lying under the chord, which is most of what separates "an ad" from
   * "a meditation app".
   */
  const bass = (tStart, midi, gain, decay) => {
    const f = mtof(midi);
    const i0 = Math.floor(tStart * SR);
    const len = Math.min(N - i0, Math.ceil(decay * 4 * SR));
    for (let n = 0; n < len; n++) {
      const t = n / SR;
      const env = Math.exp(-t / decay) * (1 - Math.exp(-t * 160));
      const w = 2 * Math.PI * f * t;
      // A little 2nd and 3rd so it survives a phone speaker
      const s =
        Math.sin(w) + 0.3 * Math.sin(2 * w) * Math.exp(-t * 6) + 0.1 * Math.sin(3 * w) * Math.exp(-t * 9);
      const v = s * env * gain;
      add(i0 + n, v, v); // bass stays centred
    }
  };

  /** Pad: a quiet bed, two voices detuned a few cents apart and spread. */
  const pad = (tStart, dur, midi, gain, spread) => {
    const f = mtof(midi);
    const i0 = Math.floor(tStart * SR);
    const len = Math.min(N - i0, Math.ceil((dur + 1.4) * SR));
    const atk = 0.55;
    const rel = 1.1;
    for (let n = 0; n < len; n++) {
      const t = n / SR;
      const a = Math.min(1, t / atk);
      const r = t > dur ? Math.max(0, 1 - (t - dur) / rel) : 1;
      const env = a * a * r * r;
      const wl = 2 * Math.PI * f * (1 - spread) * t;
      const wr = 2 * Math.PI * f * (1 + spread) * t + 0.9;
      const voice = (w) => Math.sin(w) + 0.22 * Math.sin(2 * w) + 0.08 * Math.sin(3 * w);
      const g = env * gain;
      add(i0 + n, voice(wl) * g, voice(wr) * g);
    }
  };

  /**
   * Kick: a sine whose pitch falls from 110Hz to 48Hz in about 30ms. Soft —
   * it is here to mark the beat, not to make a dance record.
   */
  const kick = (tStart, gain) => {
    const i0 = Math.floor(tStart * SR);
    const len = Math.min(N - i0, Math.ceil(0.4 * SR));
    let phase = 0;
    for (let n = 0; n < len; n++) {
      const t = n / SR;
      const f = 48 + 62 * Math.exp(-t * 34);
      phase += (2 * Math.PI * f) / SR;
      const env = Math.exp(-t / 0.11) * (1 - Math.exp(-t * 900));
      const v = Math.sin(phase) * env * gain;
      add(i0 + n, v, v);
    }
  };

  /**
   * Shaker: noise, high-passed to take the body out and then low-passed
   * twice to take the static off.
   *
   * The two poles on top are the whole point. A single-pole band (or a bare
   * difference high-pass) leaves full-level noise all the way to Nyquist,
   * which reads as hiss rather than as a hand holding something — and a
   * resonant SVF is no help here either, because at a 6kHz corner its
   * coefficient is close enough to 1 that it barely filters at all.
   */
  const hat = (tStart, gain, seed, pan = 0) => {
    const i0 = Math.floor(tStart * SR);
    const len = Math.min(N - i0, Math.ceil(0.07 * SR));
    const [gl, gr] = panGains(pan);
    const noise = makeNoise(seed);
    let hp = 0;
    let lp1 = 0;
    let lp2 = 0;
    for (let n = 0; n < len; n++) {
      const t = n / SR;
      const x = noise();
      hp += (x - hp) * 0.05; // ~350Hz: everything below this is body, not air
      const band = x - hp;
      // Two poles at ~4kHz. (Coefficient, not corner frequency, is what the
      // one-pole form takes: a = 0.45 puts the pole at 0.55, i.e. −ln(0.55)
      // × SR/2π ≈ 4.2kHz, and about −10dB per pole at Nyquist. A "6kHz"
      // coefficient of 0.75 sounds like it should be darker and is in fact
      // 9.7kHz and −4dB — which is why the first attempt still hissed.)
      lp1 += (band - lp1) * 0.45;
      lp2 += (lp1 - lp2) * 0.45;
      const env = Math.exp(-t / 0.011);
      const v = lp2 * env * gain;
      add(i0 + n, v * gl, v * gr);
    }
  };

  /** Finger snap: noise through a narrow band around 1.8kHz. */
  const snap = (tStart, gain, seed) => {
    const i0 = Math.floor(tStart * SR);
    const len = Math.min(N - i0, Math.ceil(0.25 * SR));
    const noise = makeNoise(seed);
    // Two-pole bandpass, as a resonant state-variable filter
    let lp = 0;
    let bp = 0;
    const g = (2 * Math.PI * 1800) / SR;
    const q = 3.4;
    for (let n = 0; n < len; n++) {
      const t = n / SR;
      const x = noise() * Math.exp(-t / 0.014);
      const hp = x - lp - (1 / q) * bp;
      bp += g * hp;
      lp += g * bp;
      const env = Math.exp(-t / 0.05);
      const v = bp * env * gain * 1.4;
      add(i0 + n, v * 0.92, v);
    }
  };

  /** High sparkle — an inharmonic pair, used only on beat changes. */
  const bell = (tStart, midi, gain, decay, pan = 0) => {
    const f = mtof(midi);
    const i0 = Math.floor(tStart * SR);
    const len = Math.min(N - i0, Math.ceil(decay * 5 * SR));
    const [gl, gr] = panGains(pan);
    for (let n = 0; n < len; n++) {
      const t = n / SR;
      const env = Math.exp(-t / decay) * (1 - Math.exp(-t * 500));
      const s =
        Math.sin(2 * Math.PI * f * t) +
        0.35 * Math.sin(2 * Math.PI * f * 2.76 * t) * Math.exp(-t * 5) +
        0.15 * Math.sin(2 * Math.PI * f * 5.4 * t) * Math.exp(-t * 9);
      const v = s * env * gain;
      add(i0 + n, v * gl, v * gr);
    }
  };

  /* ---------------- Arrangement ----------------
   *
   * `drums` is a stage, not a switch: 0 nothing, 1 shaker, 2 + kick,
   * 3 + snap on the backbeat. Raising it one step per section is what makes
   * the piece climb — the sections themselves are only a few dB apart.
   */

  for (let b = 0; b < bars.length; b++) {
    const t0 = b * BAR;
    if (t0 >= DUR) break;
    const spec = bars[b];
    const ch = CH[spec.ch];
    const last = spec.last || b === bars.length - 1;
    const drums = spec.drums ?? 0;

    ch.notes.forEach((m, k) => pad(t0, BAR, m, 0.02, 0.0016 + k * 0.0006));

    if (last) {
      // The resolution: the whole chord at once, left to ring under the last
      // shot, with one kick to land it
      bass(t0, ch.bass, 0.3, 1.9);
      kick(t0, 0.42);
      ch.notes.forEach((m, k) => pluck(t0 + k * 0.018, m, 0.13, 2.6, k % 2 ? 0.2 : -0.2));
      pluck(t0 + 0.07, ch.notes[0] + 12, 0.07, 2.4, 0.05);
      break;
    }

    /* Bass: root on 1, root on 3, and the fifth pushed an eighth early before
       the bar turns over once the section is running */
    bass(t0, ch.bass, 0.26, 0.9);
    bass(t0 + 2 * BEAT, ch.bass, 0.2, 0.8);
    if (drums >= 2) bass(t0 + 3.5 * BEAT, ch.bass + 7, 0.14, 0.5);

    /* Lead */
    const pat = PATTERN[spec.d ?? 1];
    pat.on.forEach((o, k) => {
      const m = ch.notes[pat.pick[k % pat.pick.length]];
      // Downbeats lead, off-beats answer — the difference between a pattern
      // and a performance is almost entirely this
      const onBeat = Math.abs(o % 0.5) < 0.01;
      const vel = (onBeat ? 1 : 0.62) * (k === 0 ? 1.1 : 0.95);
      pluck(t0 + o, m, 0.1 * vel, 0.9, k % 2 === 0 ? -0.22 : 0.22);
    });
    if (spec.top) pluck(t0, ch.notes[3] + 12, 0.055, 1.2, 0.3);

    /* Drums */
    if (drums >= 1) {
      for (let e = 0; e < 8; e++) {
        const t = t0 + e * (BEAT / 2);
        const accent = e % 2 === 0 ? 1 : 0.52;
        hat(t, 0.62 * accent, 4096 + b * 31 + e, e % 2 ? 0.3 : -0.22);
      }
    }
    if (drums >= 2) {
      kick(t0, 0.4);
      kick(t0 + 2 * BEAT, 0.34);
      if (drums >= 3) kick(t0 + 3.5 * BEAT, 0.2);
    }
    if (drums >= 3) {
      snap(t0 + BEAT, 0.3, 900 + b);
      snap(t0 + 3 * BEAT, 0.3, 950 + b);
    }
  }

  // One sparkle on each beat change: enough to feel the edit land, not enough
  // to notice as a sound
  CUTS.forEach((t, i) => {
    if (i === 0 || t >= DUR) return;
    const spec = bars[Math.min(bars.length - 1, Math.floor(t / BAR))];
    bell(t, CH[spec.ch].notes[1] + 12, 0.035, 1.6, i % 2 ? 0.3 : -0.3);
  });

  /* ---------------- Room ----------------
   * Short and bright. A long tail smears a pattern running this fast, and a
   * long tail is exactly what made the first cut sound like a church.
   */

  const comb = (buf, delayMs, fb, damp) => {
    const d = Math.max(1, Math.floor((delayMs / 1000) * SR));
    const outBuf = new Float32Array(buf.length);
    let store = 0;
    for (let i = 0; i < buf.length; i++) {
      const y = i >= d ? outBuf[i - d] : 0;
      store = y * (1 - damp) + store * damp;
      outBuf[i] = buf[i] + store * fb;
    }
    return outBuf;
  };

  /** Textbook allpass: both input and output need the delay line, or it
   *  self-oscillates. */
  const allpass = (buf, delayMs, g) => {
    const d = Math.max(1, Math.floor((delayMs / 1000) * SR));
    const outBuf = new Float32Array(buf.length);
    for (let i = 0; i < buf.length; i++) {
      const xd = i >= d ? buf[i - d] : 0;
      const yd = i >= d ? outBuf[i - d] : 0;
      outBuf[i] = -g * buf[i] + xd + g * yd;
    }
    return outBuf;
  };

  /** Pre-delay: the dry note arrives first, the room answers 22ms later. */
  const predelay = (buf, ms) => {
    const d = Math.floor((ms / 1000) * SR);
    const outBuf = new Float32Array(buf.length);
    for (let i = d; i < buf.length; i++) outBuf[i] = buf[i - d];
    return outBuf;
  };

  const reverb = (buf, offset) => {
    const pre = predelay(buf, 22 + offset * 3);
    const combs = [23.7, 29.3, 34.1, 39.7].map((ms) => comb(pre, ms + offset, 0.68, 0.36));
    const sum = new Float32Array(buf.length);
    for (let i = 0; i < buf.length; i++) {
      sum[i] = (combs[0][i] + combs[1][i] + combs[2][i] + combs[3][i]) * 0.25;
    }
    return allpass(allpass(sum, 5.3 + offset, 0.5), 1.7, 0.5);
  };

  const wetL = reverb(L, 0);
  const wetR = reverb(R, 0.8);
  const WET = 0.17;

  /* ---------------- Bus ---------------- */

  let g = sectionGain(0);
  let lpL = 0;
  let lpR = 0;
  let env = 0;
  let dryPeak = 0;
  const outL = new Float32Array(N);
  const outR = new Float32Array(N);

  for (let i = 0; i < N; i++) {
    const t = i / SR;
    // One-pole smoothing on the section gain: no steps between sections
    g += (sectionGain(t) - g) * 0.00006;
    const fadeIn = Math.min(1, t / 0.35);
    const fadeOut = t > DUR - 1.6 ? Math.max(0, (DUR - t) / 1.6) : 1;
    const shape = g * fadeIn * fadeOut * fadeOut;

    let l = (L[i] + wetL[i] * WET) * shape;
    let r = (R[i] + wetR[i] * WET) * shape;

    // Glue: about 1.6:1 over -13dBFS, fast enough to catch the kick and slow
    // enough to leave the pattern alone
    const peak = Math.max(Math.abs(l), Math.abs(r));
    env += (peak - env) * (peak > env ? 0.03 : 0.0006);
    const thr = 0.22;
    if (env > thr) {
      const gr = Math.pow(env / thr, -0.37);
      l *= gr;
      r *= gr;
    }

    // A gentle top-end trim only — this mix is supposed to be bright
    lpL += (l - lpL) * 0.93;
    lpR += (r - lpR) * 0.93;
    dryPeak = Math.max(dryPeak, Math.abs(lpL), Math.abs(lpR));
    outL[i] = Math.tanh(lpL);
    outR[i] = Math.tanh(lpR);
  }

  let peak = 0;
  for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(outL[i]), Math.abs(outR[i]));
  const norm = 0.85 / peak;

  /* ---------------- WAV (16 bit) ---------------- */

  const bytes = N * 4;
  const buf = Buffer.alloc(44 + bytes);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + bytes, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(bytes, 40);
  const clamp16 = (v) => Math.max(-32768, Math.min(32767, Math.round(v * 32767)));
  for (let i = 0; i < N; i++) {
    buf.writeInt16LE(clamp16(outL[i] * norm), 44 + i * 4);
    buf.writeInt16LE(clamp16(outR[i] * norm), 46 + i * 4);
  }
  writeFileSync(out, buf);
  console.log(
    `wrote ${out} — ${DUR.toFixed(2)}s, peak before normalise ${peak.toFixed(3)} (dry ${dryPeak.toFixed(3)})`,
  );
}
