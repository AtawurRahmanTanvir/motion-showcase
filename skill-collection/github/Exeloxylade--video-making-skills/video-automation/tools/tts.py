"""Voiceover + word timings for code-made videos. The voice is the clock.

Usage:
  python tts.py <script.json> --out <project>/assets [--engine edge|sapi]

script.json:
  { "voice": "en-US-AndrewMultilingualNeural", "rate": "+0%", "pitch": "+0Hz",
    "lead": 0.6, "gap": 0.35, "tail": 1.5,
    "segments": [ { "id": "hook", "text": "In 1453 ...", "gap_after": 0.6 }, ... ] }

Writes into --out:
  voice.wav        whole narration, one file (put it on one <audio> clip at t=0)
  timing.json      { duration, segments: [{id, start, end, text, words:[{w,start,end}], lines:[...] }] }
                   all times in FILM seconds, so scenes and captions can be keyed to words.
Engines:
  edge  free Microsoft neural voices over the network (pip install edge-tts). Real word timings.
  sapi  offline Windows voices (David, Zira). Word timings are estimated from characters.
Paid TTS later: add an engine that returns (wav path, [(word, start, end)]) and keep the rest.
"""
import argparse
import array
import asyncio
import json
import os
import re
import subprocess
import sys
import tempfile
import wave

SR = 24000


def ff(*args):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *args], check=True)


def to_wav(src, dst):
    ff("-i", src, "-ac", "1", "-ar", str(SR), "-sample_fmt", "s16", dst)


def wav_frames(path):
    with wave.open(path) as w:
        return w.readframes(w.getnframes()), w.getnframes() / SR


async def edge_one(text, voice, rate, pitch, mp3):
    import edge_tts
    c = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, boundary="WordBoundary")
    words = []
    with open(mp3, "wb") as f:
        async for ch in c.stream():
            if ch["type"] == "audio":
                f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                s = ch["offset"] / 1e7
                words.append({"w": ch["text"], "start": round(s, 3), "end": round(s + ch["duration"] / 1e7, 3)})
    return words


def sapi_one(text, voice, wav_path):
    ps = (
        "Add-Type -AssemblyName System.Speech; $s=New-Object System.Speech.Synthesis.SpeechSynthesizer;"
        + (f"$s.SelectVoice('{voice}');" if voice and "Desktop" in voice else "")
        + f"$s.SetOutputToWaveFile('{wav_path}'); $s.Speak([IO.File]::ReadAllText('{wav_path}.txt')); $s.Dispose()"
    )
    with open(wav_path + ".txt", "w", encoding="utf-8") as f:
        f.write(text)
    subprocess.run(["powershell", "-NoProfile", "-Command", ps], check=True)


def estimate_words(text, dur):
    toks = text.split()
    total = sum(len(t) + 1 for t in toks) or 1
    t, out = 0.05, []
    for tok in toks:
        d = (dur - 0.1) * (len(tok) + 1) / total
        out.append({"w": tok, "start": round(t, 3), "end": round(t + d * 0.9, 3)})
        t += d
    return out


def trim_silence(data, thr=330, keep=0.04):
    """Cut a clip's own leading/trailing silence (edge-tts adds ~0.1 s before, ~0.7 s after).
    thr 330 = about -40 dBFS, keep = margin left on both sides. Returns (data, seconds cut at the start, new length)."""
    a = array.array("h")
    a.frombytes(data)
    n, step = len(a), max(1, SR // 1000)                 # look every 1 ms
    first = next((i for i in range(0, n, step) if abs(a[i]) > thr), 0)
    last = next((i for i in range(n - 1, -1, -step) if abs(a[i]) > thr), n - 1)
    s0, s1 = max(0, first - int(keep * SR)), min(n, last + int(keep * SR))
    return a[s0:s1].tobytes(), s0 / SR, (s1 - s0) / SR


def lines_of(words, max_words=6, min_dur=1.5):
    """Caption lines: <= max_words; break after punctuation only once the line is long enough
    (>= 3 words or >= min_dur s), so lines stay on screen long enough to read (~1.5 s+)."""
    lines, cur = [], []
    for w in words:
        cur.append(w)
        dur = cur[-1]["end"] - cur[0]["start"]
        punct = re.search(r"[.,!?;:]$", w["w"]) and (len(cur) >= 3 or dur >= min_dur)
        if len(cur) >= max_words or punct:
            lines.append(cur)
            cur = []
    if cur:
        lines.append(cur)
    return [{"start": l[0]["start"], "end": l[-1]["end"], "words": l} for l in lines]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("script")
    ap.add_argument("--out", required=True)
    ap.add_argument("--engine", choices=["edge", "sapi"], default="edge")
    a = ap.parse_args()
    S = json.load(open(a.script, encoding="utf-8"))
    os.makedirs(a.out, exist_ok=True)
    tmp = tempfile.mkdtemp(prefix="tts_")
    voice = S.get("voice", "en-US-AndrewMultilingualNeural")
    t = float(S.get("lead", 0.6))
    pcm = [b"\x00\x00" * int(t * SR)]
    segs = []
    for i, seg in enumerate(S["segments"]):
        raw = os.path.join(tmp, f"{i:03d}")
        if a.engine == "edge":
            words = asyncio.run(edge_one(seg["text"], voice, S.get("rate", "+0%"), S.get("pitch", "+0Hz"), raw + ".mp3"))
            to_wav(raw + ".mp3", raw + ".wav")
        else:
            sapi_one(seg["text"], S.get("voice_sapi", "Microsoft David Desktop"), raw + "_s.wav")
            to_wav(raw + "_s.wav", raw + ".wav")
            words = None
        data, dur = wav_frames(raw + ".wav")
        if not words:
            words = estimate_words(seg["text"], dur)
        if S.get("trim"):                                # fast Shorts: lines join tightly, gap_after is the only pause
            data, cut, dur = trim_silence(data)
            for w in words:
                w["start"] = round(max(0.0, w["start"] - cut), 3)
                w["end"] = round(min(dur, max(w["start"], w["end"] - cut)), 3)
        for w in words:
            w["start"] = round(w["start"] + t, 3)
            w["end"] = round(w["end"] + t, 3)
        segs.append({"id": seg["id"], "start": round(t, 3), "end": round(t + dur, 3), "text": seg["text"],
                     "words": words, "lines": lines_of(words, S.get("caption_words", 6))})
        pcm.append(data)
        g = float(seg.get("gap_after", S.get("gap", 0.35)))
        pcm.append(b"\x00\x00" * int(g * SR))
        t += dur + g
        print(f"  {seg['id']:<14} {segs[-1]['start']:7.2f} -> {segs[-1]['end']:7.2f}  ({len(words)} words)")
    tail = float(S.get("tail", 1.5))
    pcm.append(b"\x00\x00" * int(tail * SR))
    total = t + tail
    with wave.open(os.path.join(a.out, "voice.wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(b"".join(pcm))
    # Loudness: free TTS comes out ~-20 LUFS. Normalise the voice to -15 LUFS / -1.5 dBTP so the
    # final mix (voice + quiet music) lands near -16 LUFS. Length is kept (loudnorm keeps samples).
    if S.get("normalize", True):
        vp = os.path.join(a.out, "voice.wav")
        tmpv = os.path.join(tmp, "norm.wav")
        ff("-i", vp, "-af", "loudnorm=I=-15:TP=-1.5:LRA=11", "-ar", str(SR), "-ac", "1", "-sample_fmt", "s16", tmpv)
        os.replace(tmpv, vp)
    json.dump({"duration": round(total, 3), "voice": voice, "engine": a.engine, "segments": segs},
              open(os.path.join(a.out, "timing.json"), "w", encoding="utf-8"), indent=1)
    # same data as a local script: HyperFrames forbids fetch() at render time
    with open(os.path.join(a.out, "timing.js"), "w", encoding="utf-8") as f:
        f.write("window.__TIMING=" + json.dumps({"duration": round(total, 3), "segments": segs}) + ";\n")
    wc = sum(len(s["words"]) for s in segs)
    print(f"voice.wav {total:.2f}s, {wc} words, {wc / max(1e-6, total) * 60:.0f} wpm -> {a.out}")


if __name__ == "__main__":
    sys.exit(main())
