# Setup on a fresh machine

This page gets the code half of the skill running. The code is small: three engines make the pictures, one set of gates checks them, and a small shared library finds Playwright and ffmpeg on any machine.

- **The seek(F) HTML engine** (`engines/html/`): a film is one web page that can draw any frame on request. Use it for launch films, product promos, remakes of a reference, text and UI motion.
- **The landing-page fly-over** (`engines/flyover/`): any landing page becomes a 14.5 s 3D flight. The camera glides down the page, climbs overhead, then drops onto the hero, which becomes the end card under your title. WebGL2 on the real graphics chip.
- **The screenshot templates** (`engines/screenshot/`): a product screen (its HTML or a PNG) is cut into pieces, then animated. `ui2d` covers count-ups, chart draws, rows dropping in and whip cameras. `glide` turns the screen into a 3D page with lifts and one strike to flat. `explode` splits it into floating layers that slam back on a beat.
- **The gates** (`tools/`): numbers that catch what a still frame hides: one-frame flashes, frozen frames, speed kinks, bad measurements, dead holds, a mix you cannot hear.

Every frame is a **pure function** of its frame number: the same number always draws the same picture. That one rule makes everything else possible. You can render one frame alone, re-render a stretch, compare against a reference frame by frame, and measure the film before anyone watches it.

Words used below, once:
- **Playwright**: a library that drives a browser from code. **Chromium**: the open-source browser it drives. **Headless**: with no window.
- **ffmpeg**: the command-line tool that turns pictures and sound into an MP4.
- **Subframes**: several renders inside one frame's time, averaged. That is real motion blur, like a camera shutter open for part of the frame. The **shutter** is how much of the frame time they cover (0.5 = half a frame).
- **WebGL2**: the browser's way of drawing 3D on the graphics chip (the **GPU**). **SwiftShader**: Chrome's software stand-in for a GPU. It is slow, but it works anywhere.
- **Depth of field (DOF)**: the blur of things nearer or further than the focus distance.
- **Snap-settle**: the measured entrance curve, `p(n) = 1 - 0.61 * 0.78^(n-1)` with n in 30 fps frames. It covers 39 % of the move on frame 1, then decays.
- **LUFS**: loudness as people hear it. Web delivery aims for -14 LUFS.

Labels: **MEASURED** means a number came from a measurement (a reference film, a render, a timer). **RULE OF THUMB** means a default that worked, not a law. **TESTED** means run in this build session, with the tool named. **NOT TESTED** means exactly that.

---

## 0. Install the skill and set $SKILL

```bash
git clone <this repo's URL> ~/.claude/skills/46-motion-skill   # copy the URL from the green Code button at the top of the repo's page
export SKILL=~/.claude/skills/46-motion-skill          # put this line in ~/.zshrc or ~/.bashrc to keep it
mkdir -p ~/.claude/agents && cp $SKILL/agents/*.md ~/.claude/agents/      # the critic agents (optional, recommended)
```

Claude Code finds skills in `~/.claude/skills/`. Restart Claude Code (or start a new session) and the skill loads when you ask for any motion work. Every command in this skill writes `$SKILL` for the skill folder and runs from your film folder, never from inside the skill.

To update later: `git -C $SKILL pull`.

---

## 1. Setup on a fresh Mac

You need Node 20 or newer, Python 3.9 or newer, Playwright with Chromium, and ffmpeg.

| Step | Command | Check |
|---|---|---|
| Node (pick one) | `brew install node`, or nvm: `curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh \| bash` then `nvm install --lts` | `node -v` |
| Playwright + Chromium | `cd $SKILL && npm i && npx playwright install chromium` | `node -e "require('playwright')"` |
| Python packages | `python3 -m pip install -r $SKILL/requirements.txt`. If pip says `externally-managed-environment`, make a private Python once: `python3 -m venv ~/.venvs/motion && source ~/.venvs/motion/bin/activate && pip install -r $SKILL/requirements.txt`, and add the `source` line to `~/.zshrc` | `python3 -c "import numpy, PIL"` |
| ffmpeg | `brew install ffmpeg` | `ffmpeg -version` |

Windows: `winget install ffmpeg`, Node from nodejs.org, and `set NAME=value` (cmd) or `$env:NAME="value"` (PowerShell) instead of the `NAME=value command` prefix. Linux: `sudo apt install ffmpeg nodejs python3-venv`. Both are NOT TESTED in this build.

**If Node comes from nvm and a script says `node: command not found`**, the shell did not load nvm. Put this in front of the command: `export NVM_DIR="$HOME/.nvm"; . "$NVM_DIR/nvm.sh";`

### Environment variables (all optional)

| Variable | What it does | Default |
|---|---|---|
| `PLAYWRIGHT_DIR` | A folder whose `node_modules` holds `playwright` or `playwright-core`. Searched first. | the film folder, then the skill folder |
| `FFMPEG` / `FFMPEG_DIR` | The ffmpeg binary, or the folder holding it (ffprobe is looked for next to it) | `ffmpeg` on PATH |
| `GPU` | `cpu` (DOM films), `gpu` (real graphics chip: WebGL films), `swiftshader` (software WebGL) | `cpu` for HTML and ui2d, `gpu` for the fly-over, glide and explode |
| `GPU_ANGLE` | The graphics backend in gpu mode: `metal`, `d3d11`, `vulkan`, `gl` | metal on a Mac, d3d11 on Windows, vulkan on Linux |
| `CHROMIUM_ARGS` | Extra Chromium flags, space separated | none |
| `WORKERS` | Parallel render processes (one browser each) | 1 |
| `PYTHON` | The Python to call | `python3` |
| `PAD` | Digits in frame file names (`f0042.png`) | 4 |

### Running inside Claude Code

Claude Code runs Bash commands in a sandbox (a safety fence around what it may do on its own). Two things a render needs are blocked there:
1. **Chromium cannot start.** It fails with `bootstrap_check_in ... Permission denied`. Every command that starts Chromium (`render.mjs`, `capture.mjs`, `cut.mjs`, any mode) must run outside the sandbox. Approve that when Claude Code asks.
2. **Local servers cannot listen.** The renderers serve the film folder over `http://127.0.0.1` so pages can `fetch()` their data. Inside the sandbox that fails with `EPERM ... listen`. Same fix: run unsandboxed, or set `sandbox.network.allowLocalBinding: true` in your Claude Code settings.

ffmpeg and the Python tools run fine inside the sandbox (TESTED).

### Stripped ffmpeg builds

Some ffmpeg copies that ship inside other apps are cut down. The one this build was TESTED with had no `rawvideo` output, no `tmix`, `fps`, `select`, `tile` or `ebur128` filters, and had to run from its own folder (`Library not loaded: libavdevice.dylib` otherwise). Everything here still works on it:
- frames go into ffmpeg as PNG files over a pipe (`-f image2pipe -c:v png -i -`), never as raw video
- motion blur and crossfades are averaged in numpy, not with `tmix`
- contact sheets are built in Pillow, not with `tile`; MP4 frames are picked by number, not with `-r` (issues-log I41)
- loudness falls back from `ebur128` to `loudnorm`, then to a numpy measurement (labelled APPROX)
- every ffmpeg call runs from ffmpeg's own folder with absolute paths, with `-nostdin`

Run `ffmpeg -filters` once to see what your build has.

### First run (the smoke test)

```bash
mkdir my-film && cp $SKILL/engines/html/index.html my-film/ && mkdir my-film/shots && cp $SKILL/engines/html/shots/demo.js my-film/shots/
cd my-film
node $SKILL/engines/html/render.mjs frames 0,30,60,110        # 4 stills in out/stills/ (unsandboxed)
MB=1 node $SKILL/engines/html/render.mjs full                 # 120 frames with motion blur
python3 $SKILL/engines/html/encode.py demo                    # demo.mp4, frame count checked by ffprobe
python3 $SKILL/tools/motion_scan.py demo.mp4 --fps 30 --cuts 60
```
TESTED: the stills render in under a second; the full motion-blurred render took ~30 s with `WORKERS=2`; encode wrote 120 frames and ffprobe counted 120; motion_scan PASS.

---

## 2. The shared library (`lib/`)

| File | What it does |
|---|---|
| `lib/pw.mjs` | `loadPlaywright()` finds Playwright (env, film folder, skill folder; `playwright` or `playwright-core`). `chromiumArgs(mode)` builds the flags per mode and OS. `launch()` explains sandbox and missing-browser failures in plain words. `serve(roots)` is a no-cache static server over several folders (the film folder wins). `grabber(page)` captures frames fast through the browser's debugging protocol. `settle()` waits for images and two animation frames. `frameList("1-5,9")`, `chunks()` for workers, `checkDisk()`, `rendererName()` (which GPU WebGL really got). |
| `lib/ffbin.py` | `ffmpeg_bin()`, `ffprobe_bin()`, `run_ff()` / `popen_ff()` (own folder, `-nostdin`), `has_filter()`, `probe_frames()` (decoded frame count), `read_audio()` (any file to numpy, finds the WAV `data` chunk), `write_wav()`, `fft_filter()`, `lufs()` (BS.1770-style, numpy), `true_peak_db()` (4x oversampled), `png_bytes()`. |

Flags, and why each one is there:
- `--font-render-hinting=none`: glyph shapes match design tools.
- `--force-color-profile=srgb`: the display's colour profile cannot leak into the pixels.
- `--allow-file-access-from-files`: old `file://` pages can still load local files.
- gpu mode: `--enable-gpu --ignore-gpu-blocklist --use-angle=<backend>`. Metal on a Mac is TESTED (`ANGLE Metal Renderer: Apple M5`). d3d11 on Windows comes from an earlier prompt and is NOT TESTED here. Vulkan on Linux is NOT TESTED.
- swiftshader mode: `--use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`. TESTED: WebGL works. One glide frame took 31.5 s against ~0.4 s on the GPU, with at most 9/255 difference.
- **Never** `--disable-gpu`. WebGL then draws nothing, every 3D frame comes out black, and the render still exits without an error.

---

## 3. What was tested in this build (and what was not)

Machine: an Apple M5 laptop, macOS, Node 24, Python 3.14 with numpy and Pillow, playwright-core 1.59.1 with its bundled Chromium headless shell, and a stripped bundled ffmpeg (no ebur128, tmix, fps, select, tile or rawvideo; has scale, loudnorm, libx264, libvpx, aac).

| Thing | Tool used | Result |
|---|---|---|
| HTML engine: stills, MB full render (2 workers), encode with padded audio, determinism, compare, 4K still, side-by-side (both layouts), sheet from MP4 | the scripts themselves + ffprobe + motion_scan / flash_scan / dead_scan | all ran; final demo: motion_scan PASS, 0 flashes (whip skipped), dead_scan PASS, determinism PASS (one unexplained single flag before, then 5 clean runs) |
| Fly-over: probe, capture (video + card animation), stitch, cam_check, stills, stepped preview, full render (4 workers, 79 s), cues, mix (placeholder sounds), encode, gates | as named | cam_check PASS. motion_scan: 0 jumps, 0 kinks, and one frozen run of 3 frames at 10.05 s, right after the landing: the end-card creep starts from zero speed and the title starts at 10.12 s. WARN near-still: the eased start (0-0.13 s), the hand-over from the rise to the overhead (9.25 s), and 9.98-10.65 s. All of these come from the approved timing; nobody has watched the demo at speed to judge them. dead_scan: the end card is a 3.9 s hold by design (`--hold-ok 600-869`). flash_scan: 1 (f408, the dark CTA card coming out of a large near-field blur at the bottom edge; NOT CHECKED at speed). flow_check FAIL from a standing card and from the hero video playing in its card (re-run after the video fix, I46), while cam_check passes (see `tools/README.md`). |
| ui2d: cut.mjs, stills, determinism, check.mjs, full render (4 workers, 67.5 s), encode, gates | as named | final demo: motion_scan PASS (0 frozen runs after raising the creep), dead_scan PASS (end hold planned), odometer 27/27 correct. flash_scan: 11, every one in the odometer's own cell (rolling digits, see `tools/README.md`). check.mjs: 3 bobs at f18 (the creep-in to whip-out hand-over, 1.5 px) |
| glide: stills, check.mjs, full render, encode, gates | as named | motion_scan PASS, 0 flashes; check.mjs flags the strike's bent paths (issues-log I36) |
| explode: stills, check.mjs, full render, encode, gates | as named | check.mjs PASS after the height fix; motion_scan flags the planned 15-frame opening |
| unmatte.py with --trace and number glyphs | the script + its round-trip report | round trip 0.00/255, 2238 traced columns |
| Tools: extract_ref, cuts, audio_analyze, track, audio_data, cue_plot, loudness (loudnorm path and numpy path), imgdiff | as named | ran; limits recorded above |
| eleven.py | dry run only | NOT TESTED against the API (costs money) |
| transcribe.py | | NOT TESTED (faster-whisper not installed in this environment) |
| Windows, Linux, `CHANNEL=chrome`, d3d11 / vulkan GPU flags | | NOT TESTED |
| Watching any film at full speed with sound | | NOT CHECKED. Only a human can judge lag, float and the mix. |

---

## 4. Optional extras

| Extra | Why | How |
|---|---|---|
| Word timings for captions and cuts | `tools/transcribe.py` turns a voice track into word times | `python3 -m pip install faster-whisper` (NOT TESTED in this build) |
| ElevenLabs (paid) | Generated music from a composition plan, effects made for each moment, voice | Put the key in your shell, never in a file you commit: `export ELEVENLABS_API_KEY=...`. The scripts never print it and stay in dry-run mode until you pass `--yes`. Ask before you spend |
| Kokoro voice (free, local) | A placeholder or offline narrator | `python3 -m pip install kokoro-onnx soundfile`, model files from the kokoro-onnx project's releases. See `playbooks/sound-design.md` section 9 |
| A full ffmpeg | `ebur128` loudness, filters the stripped builds lack | macOS: `brew install ffmpeg` |

Keep keys in environment variables or a `.env` file that git ignores. A key that ever appeared in a chat or a log is exposed: replace it.
