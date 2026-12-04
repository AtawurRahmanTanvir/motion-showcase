# Narration & audio pipeline

How narration goes from script text to a validated, timed voice track.

## The narration engine: gemgen

gemgen drives the **real Google AI Studio → Generate speech page** in a headed
browser via playwright-cli. It does not use any API: no Gemini API key, no
Google Cloud TTS, no unofficial endpoints. Success is claimed only after a
validated WAV lands on disk.

- Toolkit copy: `gemgen/` (run `deno run -A gemgen/cli.ts ...`)
- User sign-in profile: `~/.gemgen/chrome-profile` (macOS/Linux) or
  `%USERPROFILE%\.gemgen\chrome-profile` (Windows). Override with
  `--chrome-profile` or `GEMGEN_CHROME_PROFILE`.
- First run: a browser window opens on Google sign-in; the user signs in; gemgen
  waits up to 5 minutes. CAPTCHA: solved by the user in the window; gemgen
  never bypasses it.

### Commands that actually work

```bash
# one segment, Thai, directed
deno run -A gemgen/cli.ts tts \
  --text "สถานีรถไฟเล็ก ๆ แห่งนี้ กำลังจะถูกปิด" \
  --prompt "Warm cinematic storytelling" --voice Kore \
  --language th-TH --out audio/narration/narration01

# from a file (UTF-8)
deno run -A gemgen/cli.ts tts --file scene01.txt --voice Charon --out audio/narration/narration01

# English
deno run -A gemgen/cli.ts tts -t "This is a true story." -v Kore -l en-US -o audio/narration/scene00

# machine-readable
deno run -A gemgen/cli.ts --json tts -t "ทดสอบระบบเสียง" -v Kore -o audio/narration/test

# Edge on a Windows machine without Chrome
deno run -A gemgen/cli.ts tts -t "Hello" -o out --browser msedge

# browser in a custom location (any OS)
deno run -A gemgen/cli.ts tts -t "Hello" -o out --browser-config my-pw-config.json
```

### Behaviours to rely on

- `--out` writes `<stem>0001.wav`, then `0002`, … — **never overwrites**. The
  highest take number is the newest.
- Every success is validated: RIFF/WAVE header, fmt chunk, non-zero data;
  duration/sample-rate/channels are reported.
- Multi-speaker turns exist (`--turn`, `--turns-file`) but produce ONE file;
  for per-scene narration use one call per scene (see below).
- Error codes: `login-required`, `profile-locked`, `tts-interface-missing`,
  `voice-not-found`, `style-not-applied`, `generate-timeout`,
  `captcha-timeout`, `invalid-audio`, `browser-not-found`.
- Only WAV is possible (AI Studio exports WAV, typically 24 kHz mono).

## Whole-episode narration

1. Put per-scene lines in `audio/narration/sceneNN.txt` (one line per subtitle
   cue) and the plan in `audio/narration/narration-plan.json`.
2. Run the retry-safe driver from the toolkit root:

   ```bash
   python3 scripts/narrate_segments.py \
     --plan <project>/audio/narration/narration-plan.json \
     --out-dir <project>/audio/narration \
     --voice Kore --prompt "Warm cinematic storytelling" --language th-TH
   ```

   It calls gemgen once per segment, retries failures, **skips segments that
   already have a valid WAV** (safe to re-run), and exits non-zero listing any
   still-failed segment ids.
3. Listen to (or transcribe) each take. If a take is broken, delete its file or
   keep generating until a good one lands; the highest valid take wins.

## From WAVs to the master timeline

```bash
python3 scripts/make_timings.py --project <project>
```

For each scene it picks the newest take, trims edge silence, squeezes long
internal pauses, maps every script line to a spoken segment (RMS silence
windows; Thai has no word gaps), and writes:

- `animation/timings.json` — per-scene `a`/`b` frames, `start`, `speechEnd`,
  and per-line `{text, start, end}`. **The animation and camera plan key off
  this file.**
- `subtitles/subtitles.srt` — one cue per line.
- `audio/voice.wav` — the concatenated narration at native sample rate.

Lock these numbers before writing the score; changing timing later means
re-running the sound.

## Music, SFX and the mix

Use `templates/audio/` (pure Python synthesizers — original sounds only):

| Script | Makes |
|---|---|
| `timeline.py` | the event table from the shot plan |
| `instruments.py` / `music.py` | the original score |
| `sfx_gen.py` / `sfx.py` | synthesized sound effects |
| `dsp.py` | filters, envelopes |
| `mix.py` | final mix with ducking and loudness targets |

Targets: narration unchanged; music ≈ −6…−3 dB under voice; SFX ≈ −6 dB; peak
≤ −1 dBTP; final ~−14 LUFS. Output `audio/mix.wav`, 48 kHz, exact video length.
Copy into the Remotion `public/` folder or mux after render.

**Never use copyrighted music without verifiable authorization.** The
synthesized score exists exactly so that no license problem can arise.
