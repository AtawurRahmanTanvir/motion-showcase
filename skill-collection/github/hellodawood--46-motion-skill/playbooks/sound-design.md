# Playbook: sound design

This is everything we learned about sound for motion films: launch films, promos, remakes, landing-page fly-overs and short UI loops. You need no audio training to follow it. Every rule has a number, the reason it works, how to apply it, and the failure that taught it.

Read this before you make any sound. Then use the scripts in `tools/sound/`: copy them into your film's audio folder (`mkdir -p my-film/audio && cp $SKILL/tools/sound/*.py my-film/audio/`) and run them from there, as section 13 shows. They need Python 3 with numpy, plus ffmpeg to read mp3 files and Pillow for one plot. What each script does is in `tools/README.md`.

**How to read the labels**

- **MEASURED**: a number we measured on a real file from our own builds. The value is given.
- **RULE OF THUMB**: a setting that worked, or a rule we adopted from good practice. It is not proven to be the best value.
- **HEARD**: the director listened and ruled. No measurement caught it first.
- **NOT CHECKED**: nobody has verified it yet.

**One fact above all the others.** Claude cannot hear. No agent can. Every check in this file is a stand-in for listening. A mix can pass every check and still sound cheap: ours did, three times. The last check is always a person listening at full speed. Say that in every report.

---

## 0. The sound pass on one page

1. **Music carries the film. At most 8 effects, each made for its moment. Never one per element.** A click on every moving thing sounded "robotic" (HEARD). The film that replaced it used 7 effects.
2. **No sound is made in code.** No numpy sine sweeps, noise whooshes or code-written beats. Use recorded or AI-generated audio. Code only edits, places and mixes it. Three films that measured perfectly were rejected by ear as sounding like a toy (HEARD).
3. **No constant noise bed.** Silence between effects is fine. A quiet noise layer under the whole film read as a constant "shhh" (HEARD).
4. **The drop lands on the biggest picture moment, on that frame or up to 2 frames after it.** Measure the kick to 10 ms. Measured at 50 ms steps, one drop landed 4 frames late (MEASURED).
5. **Every cue time comes from the picture's own timeline code.** Never from listening, never from automatic snapping to onsets in a reference (MEASURED: snapping left only 10 of 59 cues within 20 ms).
6. **Whooshes and swells: loudest point on the frame. Hits, taps, chimes and impacts: attack on the frame.** An impact placed by its loudest point started 149 ms early (MEASURED).
7. **The climax is the loudest moment, at least 3 dB above the next loudest effect.** Everything before it builds toward it (HEARD, then made a check).
8. **Effects are soft and warm.** Nothing sharp above 8 kHz. Whooshes without rumble (under half their energy below 150 Hz). No plastic UI clicks (RULE OF THUMB, backed by measured screens).
9. **One shared room for everything.** Low cut at 35 Hz, a gentle shelf down above 12 kHz, soft saturation (RULE OF THUMB).
10. **Master to -14 LUFS integrated, true peak at or under -1 dBTP, measured on the file on disk.** A limiter only catches peaks, on under 1 % of samples (MEASURED failures in section 8).
11. **Ship a music-only version next to the mix. Change one sound thing per round, named by its time** ("the whoosh at 4.20 s, -3 dB") (RULE OF THUMB).
12. **You cannot hear it, so measure it.** Plot loudness against the cue times, run `check_mix.py`, then say plainly that nobody has listened yet (RULE OF THUMB).

---

## 1. Words you need

| Word | What it means |
|---|---|
| dB (decibel) | The unit for "how loud". 6 dB less is half the signal. 10 dB less sounds about half as loud. |
| dBFS | Decibels below "full scale", the loudest a digital file can go. 0 dBFS is the ceiling; -1 dBFS leaves a small gap. |
| LUFS | Loudness as a person hears it, averaged over the file. Platforms turn every video to about the same LUFS, so a mix at -14 LUFS is not turned down and is not quieter than the next video. |
| Integrated loudness | The LUFS of the whole file, ignoring silence. |
| Momentary loudness | LUFS over a sliding 400 ms window. It shows the loud and quiet moments. |
| True peak (dBTP) | The highest point of the waveform, including peaks that fall between samples. It must stay under the limit or it distorts on phone speakers. |
| Sample peak | The highest sample value. It can read lower than the true peak. |
| BPM | Beats per minute, how fast the music pulses. |
| Beat, bar, downbeat | A beat is one pulse. A bar is 4 beats. The downbeat is the first beat of a bar. |
| Beat grid | The list of times where beats land: beat k at t0 + k x 60 / BPM seconds. |
| Drop | The moment the full track kicks in, louder and heavier, usually after a short build. |
| Kick | The bass drum. The drop usually starts on a kick. |
| Low end | Everything under about 150 Hz: kick and bass. |
| Hz, kHz | How low or high a sound is. 35 Hz is deep rumble, 12 kHz (12,000 Hz) is thin hiss. |
| Onset, attack, transient | The first sharp start of a sound, like the "t" of a click. |
| Peak (of an effect) | The loudest point of a sound. A whoosh peaks in its middle. |
| Envelope | How a sound's level rises and falls over time. |
| Cue, cue sheet | One sound at one moment; the list of all of them with times. |
| Anchor | The point of a sound you line up with the picture: its onset or its peak. |
| Stem | One layer of the mix saved on its own: music only, effects only, voice only. |
| Bus | A group of sounds mixed together before the master. |
| Ducking (sidechain) | Turning one layer down while another plays, for example the music under a voice. |
| Reverb, room, send | Reverb is the echo of a room. A send is how much of a sound goes into the room. |
| Pan | Where a sound sits between left and right. -1 is hard left, 0 centre, +1 hard right. |
| Equal-power pan | A pan method that keeps a sound equally loud wherever you place it. |
| High-pass, low cut | A filter that removes everything below a frequency. |
| Low-pass | A filter that removes everything above a frequency. |
| Shelf | A filter that turns everything above (or below) a frequency up or down by a fixed amount. |
| Saturation | Gently rounding off the loudest parts, like analogue gear. |
| Limiter | A fast automatic volume control that stops peaks going over a ceiling. |
| Time-stretch | Making music faster or slower without changing its pitch (ffmpeg's `atempo`). |
| Resample (pitch) | Playing a sound faster or slower, which makes it higher or lower and shorter or longer. |
| Mux | Joining the picture file and the sound file into one video file. |
| AAC | The standard sound format inside MP4 files. |

---

## 2. Choose the kind of soundtrack first

| Kind | Use it for | The shape |
|---|---|---|
| **Music-led** (the default) | Launch films, promos, fly-overs, remakes with no voice | One track carries the film. Its drop lands on the biggest moment. 4 to 8 effects mark the moments the music cannot. |
| **Voice-led** | Narrated brand films, explainers | The voice sits 10 to 15 dB over the music while it speaks. Music ducks under every line. Effects are fewer and quieter. |
| **Effects-only** | Short UI loops (under about 10 s) where the sound is part of the product: a counter stepping, a sale landing | Few effects, silence between them, the climax loudest. Never fill the gaps. |
| **Audio supplied** | A client gives you their mix, or a remake keeps the reference's own audio for checking | Use it untouched. Lock the picture to its word and beat times. |
| **A platform's trending sound** | Short social posts | Never put the platform's licensed sound into your file. Post the video and add the sound inside the app. Keep a local copy only to check the sync. |

Why music-led is the default (HEARD): the director asked for "a swoosh and a click for each button" and wanted it smooth to listen to. We delivered the literal list: no music, 36 effects from 12 stock files, one per lifting element. The director rejected the audio twice, the second time as "robotic". The rebuild used one music track and 7 effects made for their moments; the director had not ruled on it by ear when this was written (NOT CHECKED), so its numbers in this guide are measurements, not approval. Deliver the feeling that was asked for, not the literal list.

---

## 3. What sounded bad, and why

Each row is a real rejection or a real measured fault. The fix is now a rule.

| What it sounded like | What we had done | Why it fails | Rule now | Label |
|---|---|---|---|---|
| "Like a toy" | Music and effects written in numpy: sine sweeps, noise whooshes, sine-thump "thocks", code-written beats. Three films. They measured -14.1 LUFS with every hit on its frame. | Real recordings have texture, room and small imperfections. Synthesised sounds are too clean and too regular. Measurement cannot hear cheapness. | Recorded or generated audio only. Code edits, places and mixes. | HEARD (3 rejections) |
| A constant "shhh" | A "camera air" bed: filtered noise under the whole film, following the camera's speed, at -37 dB. Meant to join the effects together. | It fills every gap, so nothing has space to land. | No noise bed. Quiet between effects is fine. | HEARD. MEASURED: rebuilt with the bed, the quietest 5 % of 50 ms windows sat at -32.8 dBFS; without it, -62.7 dBFS. |
| "Robotic" | The first fly-over: 36 cues from 12 stock files. A click, tick or pop on every card, chip and tile that lifted. The next fly-over was built the same way. | The same short sound repeating on a regular rhythm reads as a machine. The stock clicks were 30 ms interface ticks. | Music carries the film, at most 8 effects, never one per element. | HEARD. MEASURED: the two stock clicks were 0.03 s long. |
| Generic, not designed | Stock library clicks reused across films, picked by title. | A sound made for a moment fits it. A stock click fits nothing in particular. | Generate or choose each effect for its moment, then screen it (section 6.2). | HEARD |
| Not what was asked | The director named a tool (generated effects). We said the key was not available, used stock sounds instead, and only found the saved key later. | The result missed the brief and cost a round. | If the director names a tool, use it. If you cannot, say so before you build, with the one step that would fix it. | HEARD |
| "A repeated boom" | Long whooshes with 35 to 83 % of their energy under 150 Hz (reported by the open-source motion-video-kit's client). The stock air pass we used five times had 83 % under 150 Hz. | Low energy reads as a thud, not air. Repeated, it becomes a drum. | Whooshes: under 50 % of energy below 150 Hz, rise 80 to 400 ms. | HEARD by others. MEASURED on ours. |
| No build | The film opened with five small sounds in half a second, as loud as the dive. | When everything is loud, nothing is the climax. | Opening pops about 11 dB under the biggest move. | MEASURED (pops -20 dB, dive -5 dB, landing -11 dB in that mix) |
| The climax was not the loudest | Our first music-led fly-over: dive whoosh at -5 dB, landing impact at -6 dB, the impact placed by its loudest point. | The dive measured 2.4 dB louder than the landing (120 ms windows). | Climax at least 3 dB over the next effect. The check fails otherwise. | MEASURED (re-measured for this guide) |
| An impact that came early | The landing impact was placed by its peak. Its peak sits 0.149 s into the file, but its attack is at the very start. | The attack, the part you hear as "the hit", started 149 ms before the landing. | Hits are placed by their onset. | MEASURED |
| A drop 4 frames late | The drop kick was measured in 50 ms steps and read as 9.95 s. In 10 ms steps it is at 10.02 to 10.03 s. The track was shifted by the wrong amount. | The kick landed about 70 ms (4 frames at 60 fps) after the picture. | Measure the kick in 10 ms steps (`find_drop.py`). | MEASURED |
| A film 5 LU too quiet, peaks over the ceiling | The first fly-over was scaled so its highest sample hit -1 dBFS. Nobody measured loudness. | Sample peak is not loudness and not true peak. | Master to loudness. Measure true peak. | MEASURED: -19.3 LUFS integrated, true peak -0.66 dBTP |
| Squashed and flat | A limiter doing the mixing: it was turning the sound down on 9.6 % of all samples. | Quiet stretches came out 4 to 8 dB louder than the reference; small pops sat 20 to 30 dB under the bed. | Get loudness from levels. The limiter only catches peaks (under 1 % of samples). | MEASURED |
| Voice sped up or slowed down | TTS lines stretched to fit the reference's slots (0.72x to 1.3x). | Stretched speech sounds processed. | One natural take per line, never stretched. Change the words or the picture. | HEARD (critic and director) |
| Stumbles in the voice | "..." inside TTS text. | The model inserts 0.3 to 0.6 s pauses. | No ellipses. Longest pause inside a line 0.35 s. | MEASURED |
| "The voice is really bad" | A normal-sounding stock narrator for a brand film. | Stock narrators measured 128 to 136 Hz median pitch. Cinematic narrators measure about 85 to 105 Hz. Mixing does not lower pitch. | Measure voices; pick the deepest that fits. | HEARD + MEASURED |
| Random glitches felt like noise | Visual glitches placed on a timer, with no sound. | An event with no cause reads as a fault. | Glitch only on a real cut, one frame, with a click on that frame. | HEARD |
| A tail that came back | An impact's own tail swelled again about 0.45 s after the picture had settled. | Sound moving when the picture is still feels like an error. | Cut the effect at 0.4 s with a 0.25 s fade. | MEASURED |
| Clicks at edits; old audio in the MP4 | Music joined with a hard splice; the mix rewritten while ffmpeg was encoding. | A hard splice clicks. ffmpeg reads the wav when it starts. | Equal-power crossfades on bar lines; mux only after the final mix exists. | MEASURED |
| Cues on the wrong beat | Each cue snapped to the nearest onset in the reference's audio (which includes voice syllables and music beats). | Snapping followed the music, not the picture. 10 of 59 cues within 20 ms; whips read 0.6 s late. | Every cue has an explicit time from the picture. | MEASURED |
| Mix steps silently gone | A script edit replaced a slice of the mix code and deleted the de-esser, the ducks and the EQ. | Nothing failed; the next critic found a whoosh masking a voice line. | After any edit of the mix script, check every named step still exists. | MEASURED |

---

## 4. Music

### 4.1 Choose the music before you fine-tune timing

The cuts should land on the music, so choose it first (RULE OF THUMB).

- **Fit the viewer, not "tech launch".** An energetic SaaS score was rejected for a film aimed at homeowners; warm acoustic at 84 to 88 BPM in a major key fitted (RULE OF THUMB, from motion-video-kit's client work).
- **Tempo.** 100 to 125 BPM with a clear pulse is easy to cut to for short product films. Fly-overs: 110 to 124 BPM. A calm piece still needs a pulse (RULE OF THUMB).
- **Avoid:** vocals or humming (they fight any text and voice), vinyl crackle, ukulele and whistle "corporate" stock, trailer hits and EDM drops on calm pieces, anything "epic" by default (RULE OF THUMB).
- **Offer 2 or 3 tracks cut to the same picture at the same loudness,** so the choice is about the music, not the volume (RULE OF THUMB).
- **If the music resolves on the logo, add no separate sting.** Two musical endings clash (RULE OF THUMB).

### 4.2 Option A: a free licensed library (Mixkit)

Mixkit (mixkit.co) has free music and sound effects. What its licences said when we checked (on 2026-09-27; re-read them before you publish):

- **Mixkit Stock Music Free License:** free for commercial and personal video projects, on web and social platforms, including ads and YouTube. No credit required. Not allowed: selling or sharing the music file on its own, TV or radio broadcast, CDs and DVDs, video games, remixing it into a music-only track, claiming it as yours, or registering it with a rights system such as Content ID. So a film is fine online but **not cleared for TV or radio**.
- **Mixkit Sound Effects Free License:** free commercial use, no credit required, no sharing the sound files on their own.
- File links follow a pattern: music at `https://assets.mixkit.co/music/<id>/<id>.mp3`, effects at `https://assets.mixkit.co/active_storage/sfx/<id>/<id>-preview.mp3`. Write the link, the licence and the date you checked into `audio/SOURCES.md`.
- **Never commit the audio files to a public repository.** Link to them. Your scripts can download them again.

**Screen many tracks by numbers before you listen** (MEASURED method). For a 12 s sting we measured 18 Mixkit tracks: tempo by autocorrelation of the onsets, brightness (spectral centroid), low-end share, and the biggest "drops" (a bar where the next 2 bars are much louder than the previous 2.4 s and the low end jumps). The pick measured 124.008 BPM, the brightest of the set (centroid 3.3 kHz), and a breakdown into a drop of +9.0 dB overall and +31 dB in the low end. Ask Claude Code for this screen; it takes minutes.

### 4.3 Option B: ElevenLabs Music, measured

ElevenLabs can generate a track from text. We ran it two ways for the same 14.5 s fly-over, where the landing (the drop) had to hit 9.97 s.

| | Prompt only | Composition plan |
|---|---|---|
| Request | One paragraph: "120 BPM ... builds from 7 seconds, a brief moment of near silence at 9.3 seconds, then a drop with a deep soft kick exactly at 10 seconds", `music_length_ms` 15000 | Sections with exact lengths: intro 6970 ms, build into break 3000 ms, drop 3030 ms, outro 3000 ms |
| Length back | 15.07 s | 16.07 s (plan 16.00 s) |
| Where the drop came | No drop near 10 s. The loudest second was 8 to 9 s; the low end was falling from 8.5 to 11 s. The biggest low-end jump was at 6.0 s. | Kick at 10.03 s: 60 ms after the 9.97 s planned. Low end -50 dB in the 150 ms before, +24 dB step. |
| Beat grid | Kicks 25 to 31 ms off any 120 BPM grid | An exact 120 BPM grid: beats at 0.03 + 0.5k s, kicks within 2 ms of it. Bar lines at 2.03, 4.03, 6.03, 8.03, 10.03 s. |
| The "near-silence breath" | Not there | Only in the low end (the kick stopped). The pads kept playing: the full-band level barely changed. |
| Ending | Near silent by 13 s, 2 s early | Thinned out over the last 2 s as asked |

All MEASURED with `find_drop.py` (`tools/sound/`).

What this means:

1. **Use a composition plan, never a prompt with times in it.** The prompt-only track ignored every time we asked for.
2. **Every section must be at least 3000 ms.** A 1800 ms section was refused: HTTP 422, "Input should be greater than or equal to 3000" (MEASURED). Merge a short build and a short break into one 3000 ms section and describe both halves in its styles.
3. **The model keeps its own bar grid and puts section changes on its bar lines.** Ours put the drop on its bar line at 10.03 s, not at 9.97 s. So plan sections in whole bars of your tempo (at 120 BPM a bar is 2.000 s) and then shift the file in the mix by (picture time minus measured kick time). RULE OF THUMB: based on one measured plan.
4. **Carve the breath yourself.** If the picture needs near-silence before the drop, dip the music in the mix (the fly-over used -8 dB from 9.32 to 9.88 s). Do not trust the model to stop its pads.
5. **Measure the drop on every new generation.** Generations differ.

A plan in the shape that worked (invented film; the landing at 10.0 s; 120 BPM; whole bars):

```json
{"composition_plan": {
  "positive_global_styles": ["minimal modern product launch", "warm soft synth pulse", "gentle plucks",
                             "clean", "120 bpm", "instrumental"],
  "negative_global_styles": ["vocals", "cheesy", "EDM drops", "harsh", "silence gaps", "lo-fi hiss"],
  "sections": [
    {"section_name": "Intro pulse", "duration_ms": 6000, "lines": [],
     "positive_local_styles": ["soft continuous synth pulse from the first second", "airy pads", "light hi-hat ticks", "steady, never silent"],
     "negative_local_styles": ["silence", "fade-in from nothing"]},
    {"section_name": "Build into break", "duration_ms": 4000, "lines": [],
     "positive_local_styles": ["rising energy", "filter opening", "snare roll building for 3.4 seconds",
                               "then a sudden near-silence breath for the last 0.6 seconds, one held soft pad"],
     "negative_local_styles": ["drop", "kick in the last 0.6 seconds"]},
    {"section_name": "Drop", "duration_ms": 4000, "lines": [],
     "positive_local_styles": ["confident warm groove", "deep soft kick on the first beat", "full chords"],
     "negative_local_styles": ["harsh", "distorted"]},
    {"section_name": "Outro", "duration_ms": 3000, "lines": [],
     "positive_local_styles": ["groove gently thinning out", "soft ending"],
     "negative_local_styles": ["abrupt stop"]}
]}}
```

The drop section starts at 6000 + 4000 = 10,000 ms, a bar line at 120 BPM. This exact plan has NOT been run; the measured run used 6970 / 3000 / 3030 / 3000 ms. Check it with a dry run, `python3 eleven.py music src/music.mp3 plan.json` (it prints the call and sends nothing). Say what it will cost, get a yes, then run the same line with `--yes`, then `python3 find_drop.py src/music.mp3 10.0 120`.

Cost: the music calls were not logged, so their credit cost is NOT CHECKED. Our successful music calls ran on a paid plan; we did not test music generation on the free plan (NOT CHECKED).

### 4.4 Option C: your own track or the client's

- Trim it. Do not time-stretch it more than 3 % (RULE OF THUMB). If the tempo is far from what you need, choose another track.
- A client's finished mix (voice and music) is used untouched. Lock the picture to its word times instead (RULE OF THUMB).

---

## 5. Put the drop on a picture moment

### 5.1 The steps

1. **Choose the moment.** The biggest reveal, the landing, the hero button press. One moment.
2. **Measure the drop kick in the music file** to 10 ms:
   `python3 find_drop.py src/music.mp3 PLANNED_SECONDS BPM`
   It looks 0.6 s either side of where you expect the drop for the moment the low end jumps, and prints the kick time, the low-end level in the 150 ms before and after, and the beat grid. Why 10 ms: in 50 ms steps one drop read 9.95 s; the kick starts at 10.02 s (MEASURED).
3. **Shift the music** so the kick lands on the picture frame or up to 2 frames after it:
   `shift = picture_time + lag_frames / fps - kick_time_in_file`
   A negative shift trims the head of the file. A positive shift starts the music after the film starts, so pick an excerpt that starts earlier by whole bars instead.
   Why the picture leads: you see the event and the beat confirms it. In a reference sting at 124 BPM, all three hard cuts landed exactly 2 frames before their beat (MEASURED: -65 ms each at 29.97 fps). The general rule: cuts 0 to 2 frames before a beat; the drop kick 0 to 2 frames after the big moment (RULE OF THUMB).
4. **Write the beat grid down** as a table in seconds and frames, and storyboard on it before any shot code:
   `python3 beatmap.py BPM PHASE FPS DURATION 9.47:dive 9.97:landing`
   PHASE is the time of beat 0 in the film after you placed the music. It prints each event's nearest beat and how far off it is. Useful numbers: at 120 BPM one beat is 30 frames at 60 fps, 15 at 30 fps, 12 at 24 fps; at 124 BPM and 29.97 fps one beat is 14.50 frames.
5. **Check it in the music-only file** with `check_mix.py` (check 5): kick 0 to +2 frames from the picture, low-end step at least 12 dB.

### 5.2 Changing tempo and length

- **Time-stretch only to make the grid exact.** ffmpeg: `-af atempo=FACTOR` (pitch stays the same). The sting stretched a 124.008 BPM track by x0.999936 to exactly 124.000 BPM, then its beats sat a median of 1.2 ms (max 5.1 ms) from the reference grid (MEASURED). Keep stretches under 3 % (RULE OF THUMB). One remake slowed a track 5.4 % (110 to 104.05 BPM); it was never judged on its own (NOT CHECKED).
- **Every music edit is an equal-power crossfade on a bar line, 15 to 80 ms long.** A hard splice clicks; a splice in the middle of a bar stumbles (MEASURED, RULE OF THUMB for the length).
- **Fade the very first sample in over 5 ms.** A file that starts at full level clicks (RULE OF THUMB).
- **When the picture grows, the music grows by whole beats at the same point,** and every later cue moves by the same amount. A remake inserted 2 beats (1.033 s at 116 BPM) at 1.2 s to give a longer line room (MEASURED).
- **End on the track's own final hit** for a punchy film, spliced onto the end card with crossfades on bar lines. A calm fly-over can fade over 1.2 s. The brief decides (RULE OF THUMB).

### 5.3 Make the drop hit

- **A gap before it.** In a dead-stop style, the 150 ms before the drop at least 12 dB quieter than the 300 ms after (RULE OF THUMB, used as a gate on a 33 s remake). In a continuous style with pads, measure the low end instead; our generated track gave +24 dB (MEASURED).
- **A dip after compression.** motion-video-kit lowered the music by 2.5 dB over the build, after its compressors; the loudness step into the drop went from +0.2 LU to about +2.7 LU (MEASURED by them). Applied before the compressors, they flattened it.
- **Duck the music around the landing** so the impact has room: -4 dB, back over 0.6 s (RULE OF THUMB).

### 5.4 Measuring a reference's audio (remakes)

Use the reference's audio only to measure. None of it goes into your mix (RULE OF THUMB, and a licence matter).

- **Tempo:** autocorrelation of the spectral-flux onset envelope, then fit a grid to the strong onsets after the groove starts. On the sting reference: 124.0 BPM, mean error 10.7 ms, most within 5 ms (MEASURED).
- **Phase:** a matched filter against the kick, not the raw onset envelope. The onset envelope read 20 to 35 ms late; the matched filter found 57 kicks at 500.00 ms spacing with 0.02 ms maximum deviation (MEASURED).
- **Keep the drums out of any duck while you analyse.** A duck applied to the kick let the off-beat bass outweigh it and put the downbeat on the off-beat (MEASURED).
- **The drop:** short-term loudness and low-end level in 0.1 s steps. The sting's drop: about -16 to -9 LUFS short-term, low band -13.8 to -5.3 dB (MEASURED).
- **Effects hiding in the music:** after the groove starts, strong onsets more than about 20 ms off the grid are usually effects. In the sting, the only two (each -97 ms off-grid) sat exactly on cut frames (MEASURED).
- **Voice or not:** the share of energy in 300 to 3400 Hz and a 3 to 7 Hz syllable rhythm. The sting had 7.9 % and no syllable rhythm, so no voice (MEASURED).
- **Do not copy the reference's faults.** The sting peaked at 0.0 dBFS (clipped) at about -11.5 LUFS; we mastered to -14 LUFS and -1 dBTP (MEASURED).
- **Keep frame numbers, not audio times.** AAC adds about 21 to 46 ms of silent "priming" at the start of some files, so audio times from an MP4 can be offset (RULE OF THUMB).

---

## 6. Effects

### 6.1 How many, and where

At most 8 in the whole film (RULE OF THUMB, from the rebuild after "robotic"). Put them only where something real happens:

| Moment | Effect | Anchor |
|---|---|---|
| A real transition (a whip, a cut, a pass across the frame) | One soft, short whoosh | Peak on the fastest frame |
| The biggest landing, the climax | One deep, soft impact with a tail | Onset on the landing frame |
| The signature moment for your product | One sound that says what the product does: a camera shutter for a screen-capture app, a soft confirm tone otherwise | Onset |
| The title | One soft chime under the first line, nothing per word | Onset |
| A real action: a click, a keystroke, a counter step, a badge landing | A small click, tick or pop | Onset |
| A rise or build | Let the music carry it; add at most a quiet air layer | Peak |

Never: an effect per moving element, per word, or per card. A tick per keystroke is a real action (a reference we measured ticked on about 70 % of typing frames, MEASURED); a click per card that drifts up is not.

Example cue sheet (the music-led 14.5 s fly-over, levels from the passing test in section 12):

| Time (s) | On screen | Effect | Level | Anchor |
|---|---|---|---|---|
| 0.32 | Logo tiles lift off the button | Soft airy lift (1.2 s) | -10 dB | peak |
| 2.42 | Two icons pass the frame edges | One wide swoosh (1.0 s) | -9 dB | peak |
| 8.66 | The camera rises | Quiet air layer under the music's build (2.2 s) | -12 dB | peak |
| 9.30 | The whole page seen from above | Signature tone (1.0 s) | -10 dB | onset |
| 9.84 | The dive | Short dark whoosh (0.8 s) | -10 dB | peak |
| 9.97 | The landing, on the drop | Deep soft impact, 2 s faded tail | -3 dB | onset |
| 10.12 | First title line | One soft chime | -16 dB | onset |

### 6.2 Getting the sounds

**ElevenLabs sound effects** (`POST /v1/sound-generation`). Prompts that produced usable files (whether each sounds right is NOT CHECKED by ear):

| Use | Seconds | Prompt |
|---|---|---|
| Lift | 1.2 | soft airy whoosh lifting upward, gentle breath of air, warm, premium product film, no clicks |
| Wide pass | 1.0 | smooth wide cinematic swoosh passing left to right, soft and warm, low-mid, no harsh highs |
| Riser | 2.2 | slow rising air whoosh building up over two seconds, soft cinematic riser, warm, no hiss |
| Confirm tone | 1.0 | single soft digital confirm tone, warm glassy bell, premium app notification, gentle |
| Dive | 0.8 | short dark fast whoosh diving down, soft and deep, cinematic, no clicks |
| Landing | 3.0 | deep soft cinematic impact with long warm tail, subtle boom, premium, no distortion |
| Chime | 1.5 | very soft warm chime, single note, airy, elegant product reveal |
| Whip pass | 1.2 | a soft airy whoosh, smooth fast air pass for a camera whip pan, clean, no rumble, no bass |
| Glass tap | 0.5 | a single crisp glass UI tap, tiny bright glassy click, clean modern app interface sound, dry, no reverb |
| Message pop | 0.5 | a warm soft notification pop for a received chat message, gentle rounded blip, modern app, clean |
| Typing | 2.0 | soft quiet laptop keyboard typing, gentle chiclet key taps, close microphone, dry room |

- Cost: 10 credits per requested second (0.5 s = 5, 1.2 s = 12, 3.0 s = 30), over 27 logged calls (MEASURED). `prompt_influence` 0.6 to 0.7 (RULE OF THUMB).
- Say "no rumble, no bass" for whooshes. "Soft and deep" gave a dive with 71 % of its energy under 150 Hz (MEASURED).
- Make two versions of anything that repeats (`_a`, `_b`) so repeats differ (RULE OF THUMB).

**Library effects (Mixkit).** Download the preview mp3, soften it (high-pass 150 to 220 Hz, low-pass 9 to 11 kHz, 10 ms fade in, 150 ms fade out), screen it (RULE OF THUMB).

**Screen every effect before anyone listens:** `python3 screen_sfx.py sfx/*.mp3`. It prints length, rise time, energy under 150 Hz and over 6 kHz, the anchor to use, and a verdict. Reject (RULE OF THUMB, from motion-video-kit):
- boomy: more than 50 % of energy under 150 Hz (does not apply to the one landing impact, which should be low);
- harsh: more than 40 % over 6 kHz (a stock camera shutter measured 78 %, MEASURED);
- long: over 0.8 s for a transition that repeats.

**Bigger hits are layers** (RULE OF THUMB, from a 33 s remake): a landing = a deep boom (low-passed at 300 Hz, trimmed to 0.5 s) + a glass tap (high-passed at 2 kHz, -4 dB, 2 ms earlier). A whip = a sweep (high-passed at 200 Hz) + an air whoosh (high-passed at 250 Hz, -2 dB). A glass tile = a glass tap + a glass clink, both high-passed at 4.5 kHz.

**Low-pass every effect at about 10 kHz** before placing it (RULE OF THUMB). Nothing sharp above 8 kHz.

### 6.3 Anchors: peak or onset

`place()` in `sound_tools.py` lines up the anchor you name with the cue time.

- **Rule:** if a sound reaches within 3 dB of its peak in under 50 ms, it is a hit: anchor its **onset**. Otherwise it is a swell: anchor its **peak** (RULE OF THUMB; `screen_sfx.py` prints the rise time).
- **Why:** the landing impact reached its top within 26 ms but its loudest 10 ms sat at 0.149 s. Placed by peak, its attack came 149 ms before the landing (MEASURED).
- **Measure anchors after the master's low cut.** One generated lift had a sub-bass bump that the 35 Hz low cut removed; the level at its "peak" fell 10 dB and its loudest point moved about 145 ms earlier (MEASURED). The scripts measure on a 40 Hz high-passed copy.
- **A whip gets two sounds:** a lead-in whoosh peaking on the pan's fastest frame, and a hit on the frame where it settles (RULE OF THUMB).
- **Prove each cue alone.** Two effects within 150 ms read each other in a combined stem. `mix.py` measures every effect on its own after placing it; on the test mix every solo error was 1.1 ms or less (MEASURED), except a slow riser whose envelope is flat on top (within 1 dB at the planned time, which counts as on time).
- **Target:** every anchor within 20 ms of its picture time (RULE OF THUMB).

### 6.4 Pan by where it is on screen

- `pan = (x - width / 2) / (width / 2)`, clamped to about +-0.6 to 0.85 so nothing sits in one ear (RULE OF THUMB). `screen_pan()` does it.
- A sound at one point (a tap on a card): mix it to mono, then pan. A wide sound (a whoosh, the room): keep its own stereo and balance it (RULE OF THUMB). `place(mono=True/False)`.
- Something that crosses the frame: one stereo sweep, or two short swooshes panned left then right about 0.12 s apart (the fly-over used -0.85 at 2.36 s and +0.85 at 2.48 s) (RULE OF THUMB).

### 6.5 Pitch: variation and key

- **Repeats get a small pitch change** so they do not sound copy-pasted: resample factors between 0.92 and 1.12 (1.07 is 7 % higher and shorter), each repeat about 0.6 dB quieter (RULE OF THUMB). Use `resample_pitch()`.
- **A counter that steps up can step up a scale:** semitones 0, 2, 4, 5, 7, 7, 9, 9, 11, 12 ... (a major scale), factor 0.86 x 2^(semitones / 12) (RULE OF THUMB, from the "number goes up" loop).
- **Tonal effects in the music's key.** `python3 key_of.py src/music.mp3 sfx/chime.mp3` names the notes the music uses and the factor that moves the effect to the nearest one. On the sting's track it named F#, G#, A#, B, D#, C#, which fits the D# minor we had estimated; on the generated track, D, A, G (MEASURED). If the move is over 2 semitones (12 % shorter or longer), generate a new effect on the right note instead (RULE OF THUMB).

### 6.6 Levels

- **The climax is at least 3 dB above the next loudest effect,** measured as RMS over 120 ms (centred for peak cues, after the onset for onset cues). The "number goes up" loop's script refuses to finish otherwise (RULE OF THUMB). In the passing fly-over test: landing -7.5 dB, next loudest -11.1 dB, margin +3.5 dB (MEASURED).
- **Each effect in its own frequency band:** about +3 to +4 dB over the music in that band; the ear-sensitive 2 to 8 kHz band never more than +4 dB; no effect more than about 6 dB over the local music peak (8 dB for one signature hit); effects within 0.15 s of each other at 0.6x each; repeated sounds at one level (RULE OF THUMB, from a 40 s product film its client approved, via motion-video-kit). Full-mix loudness barely moves when you add an effect, so it cannot tell you whether a click is too loud.
- **Over a dead stop or a sparse intro,** "+4 dB over the music" is inaudible. Give those effects a floor level (RULE OF THUMB).
- **Small cues under a dense bed disappear.** On a 33 s remake most pops measured 20 to 30 dB under the bed. The fix that worked: duck the music 3 to 6 dB for 60 to 120 ms around each small cue, high-pass the cue above 1.2 kHz, and lift it (+8 dB there) until it sits +3 to +4 dB in its band (MEASURED problem, RULE OF THUMB fix).
- **Calm films get fewer, softer effects.** Copying a punchy film's effect density onto a calm score was rejected (HEARD by others).

### 6.7 Tails and loops

- Fade long tails (the landing impact faded over its last 2 s). Cut any tail that swells again after the picture is still (RULE OF THUMB).
- **Loops:** a tail that runs past the end wraps round to the start, and the room's tail wraps too, so the loop point has no gap or jump. Code in `tools/sound/sound_tools.py` (`place_loop`, `convolve_loop`). Tested: a 3 s impact placed 0.4 s before the end of an 8 s loop left -30.7 dB of tail in the first 0.5 s and a jump of 0.0004 at the seam (MEASURED).

---

## 7. Mixing

### 7.1 Ducking

| Under what | How much | Times | Label |
|---|---|---|---|
| The landing (music-led) | -4 dB | back over 0.6 s | RULE OF THUMB |
| The breath before the drop | -8 dB | about 0.55 s | RULE OF THUMB |
| A narrator (brand film) | -18 dB | 150 ms attack, 400 ms release | RULE OF THUMB |
| A voice line, measured test | -18 dB gave the voice +16 dB median, +10.3 dB at its quietest 10 %; -12 dB gave +10 / +4.3; -6 dB gave +4 / -1.7 | 150 ms / 400 ms, 50 ms lead | MEASURED (voice lines levelled to -15 dBFS active RMS over a -14 LUFS music master) |
| A 65 s remake's narrator | -6 dB | 60 ms attack, 300 ms release, 50 ms lead | RULE OF THUMB (the test above says this is too little over a loud master) |
| Small cues in a dense bed | -3 to -6 dB | 60 to 120 ms around each | RULE OF THUMB |
| Loud effects under a voice line | -3 to -12 dB | while the line plays | MEASURED (a whoosh under one line needed -12 dB) |

Duck only while the voice speaks (RULE OF THUMB). The `duck_gain()` function in `tools/sound/sound_tools.py` builds the curve from the voice itself.

### 7.2 One shared room

Every effect and a little of the music go into one reverb, so they sound like one space (RULE OF THUMB). Values that worked:

| Film | Room length | Decay time constant | Darkness (low-pass) | Sends | Wet level |
|---|---|---|---|---|---|
| Music-led fly-over | 1.6 s | 0.4 s | 3.5 kHz | effects 25 %, music 4 % | 0.5 |
| Effects-only fly-over | 1.4 s | 0.33 s | 4.5 kHz | 18 % (big moments 25 to 30 %, the landing 12 %) | 0.55 |
| 8 s UI loops | 0.9 to 1.0 s | 0.22 s | 4.5 to 5 kHz | 12 to 25 % | 0.5 |

The room is a decaying noise burst, different in left and right, low-passed. It is a processing effect applied to recorded sounds, not a sound source, so rule 2 still holds.

### 7.3 The master chain

In order (RULE OF THUMB unless marked):

1. Low cut at 35 Hz (40 Hz on short loops). A light UI piece with no music used 80 Hz with every effect high-passed above 300 Hz.
2. A gentle shelf down above 12 kHz (-3 dB), or a soft roll-off above 14 to 15 kHz.
3. Soft saturation: `tanh(x * drive) / drive`, drive 1.1 (music-led) to 1.6 (effects-only).
4. Gain to -14 LUFS integrated, measured.
5. A look-ahead limiter set 0.3 dB under the ceiling, for peaks only. It should act on under 1 % of samples (MEASURED: 9.6 % squashed a mix; the music-led test needed 0 %).
6. A 5 ms fade-in. A fade-out if the brief wants one (1.2 s on the fly-over), or a 60 ms safety fade on a hard out.
7. Measure loudness and true peak again on the written file.

`master()` in `sound_tools.py` does steps 1 to 6 and loops until loudness is within 0.1 LU and the true peak is under the ceiling.

### 7.4 Stems and the music-only version

- Write `mix.wav`, `music_only.wav` (same length) and `stems/sfx.wav` every time (RULE OF THUMB).
- When someone says "that sound is wrong", play the music-only file at that time first. Snare rolls and risers inside the music often sound like whooshes. Fix the layer that is actually at fault (RULE OF THUMB).
- For remakes, match the reference's shape, not only its loudness: momentary loudness every 0.5 s against the reference (both at -14 LUFS), and an 8-band energy share (20-60, 60-150, 150-400, 400-1k, 1k-2.5k, 2.5k-5k, 5k-8k, 8k-11k Hz) within 3 points per band. One remake matched all 8 bands within 1 point after a 3-pass EQ match; before it, the mix had 9.7 points too much under 150 Hz and was dull above 2 kHz (MEASURED).
- A flat wall of loudness reads as stock music. Energetic pieces want a loudness range (LRA) of about 3 LU or more (RULE OF THUMB).

---

## 8. Loudness

- **Target:** -14 LUFS integrated, true peak at or under -1 dBTP, for punchy web films (RULE OF THUMB; platforms normalise near -14). Calm pieces can sit at -16 to -19 LUFS; say which and why.
- **Measure the file on disk and the MP4,** never a buffer inside your script.
- **With a full ffmpeg:**
  `ffmpeg -i mix.wav -af ebur128=peak=true -f null -` (look at I and Peak), or
  `ffmpeg -i mix.wav -af loudnorm=I=-14:TP=-1:LRA=11:print_format=json -f null -` (look at `input_i` and `input_tp`).
- **Some bundled ffmpeg builds are stripped.** The one inside Remotion had only `aresample`, `atempo` and `loudnorm` among the audio filters: no `ebur128`, no `highpass`, `lowpass` or `afade`, and it could not write raw PCM (`-f s16le` failed) (MEASURED). That is why the scripts here filter in numpy and decode through a WAV pipe. Install a full ffmpeg (macOS: `brew install ffmpeg`) if you can.
- **The numpy meter in `sound_tools.py`** (BS.1770 K-weighting with the standard's exact filters at 48 kHz, 400 ms blocks every 100 ms, gates at -70 LUFS and -10 LU) against ffmpeg's loudnorm (MEASURED):

| File | numpy | ffmpeg loudnorm | True peak, both |
|---|---|---|---|
| 12 s sting (dense music) | -13.96 LUFS | -14.00 | -1.86 dBTP |
| Music-led fly-over | -14.66 | -14.55 | -4.97 |
| Test mix in section 12 | -14.03 | -13.92 | -1.77 |
| Effects-only fly-over (long quiet gaps) | -18.69 | -19.34 | -0.66 |

  Dense mixes agree within 0.11 LU. On the sparse effects-only mix they differ by 0.65 LU; a causal IIR version of the same filters gave the same -18.69, so the gap is in how the two meters handle that file, and we have not found which is right (NOT CHECKED). When ffmpeg is available, report ffmpeg's number. A rougher K-weighting approximation (a 60 Hz high-pass and a shelf) read -14.3 on the fly-over that measured -14.55 (MEASURED).
- **True peak, not sample peak.** One report said "under -1 dBTP" from a sample-peak reading; the true peak was -0.97 dBTP (MEASURED). The first fly-over's samples peaked at -1.00 dBFS; its true peak was -0.66 dBTP (MEASURED).

---

## 9. Voice-over

### 9.1 Options

| Option | Cost and licence | Use it when | Notes |
|---|---|---|---|
| Your own recording | Free, yours | You have a quiet room and a phone | Often the most natural. |
| ElevenLabs text-to-speech | Paid plans grant commercial use; the free tier is non-commercial and needs a credit to elevenlabs.io (as recorded; check the current terms) | You want a polished voice and word timings | 1 credit per character (MEASURED). Premade voices work on every plan; library and community voices returned HTTP 402 on the free tier; voice design said "only available on a paid plan" (MEASURED). |
| Kokoro-82M, local | Free, Apache-2.0 licence, commercial use allowed | Credits run out, or you want everything offline | `pip install kokoro-onnx soundfile`; model files from the kokoro-onnx project's GitHub releases. Voices starting `am_`/`af_` are American, `bm_`/`bf_` British. Treat it as a placeholder voice for brand films. |

Never clone a real person's voice. Use premade voices or your own (RULE OF THUMB).

**Pitch decides "cinematic" more than anything you can do in the mix** (MEASURED, HEARD). Measured median pitch of Kokoro voices reading the same sentence (`python3 kokoro_vo.py audit`, kokoro-onnx 0.4.7, model v1.0):

| Voice | Median pitch | Voice | Median pitch |
|---|---|---|---|
| am_onyx | 86.6 Hz | am_adam | 117.1 Hz |
| bm_lewis | 99.6 Hz | bm_daniel | 123.7 Hz |
| am_echo | 103.4 Hz | am_liam | 125.7 Hz |
| am_michael | 111.6 Hz | bm_fable | 135.6 Hz |
| am_puck | 111.6 Hz | bm_george | 137.1 Hz |
| am_fenrir | 137.9 Hz | am_eric | 158.9 Hz |
| bf_emma | 176.5 Hz | af_bella | 193.5 Hz |
| af_heart | 196.7 Hz | | |

A cinematic narrator measures about 85 to 105 Hz (MEASURED on the reference films we studied); a stock ElevenLabs narrator we used measured 128 to 136 Hz (MEASURED). Pitch alone does not make a voice good; listen to the two or three deepest (NOT CHECKED by ear for these voices).

### 9.2 Rules for voice lines

1. **One natural take per line, used whole.** Never chop, splice, speed up or slow down a take. If it does not fit, change the words or give the picture more frames (and move the music by whole beats) (HEARD).
2. **A line starts when its first word appears on screen,** 0 to +150 ms after, never before. A reply starts after its message pop (+80 ms so the pop is not under the first word) (RULE OF THUMB from a remake's rounds). Picture events lead the spoken word by 1 to 3 frames (MEASURED in references).
3. **No "..." inside a line.** Longest pause inside a line at most 0.35 s; split two sentences into two lines with their own start frames (MEASURED).
4. **A generation loop that worked:** up to 6 takes at decreasing speed (0.85, 0.85, 0.82, 0.7), keep the first whose longest internal silence is at most 0.12 s and whose length fits (RULE OF THUMB). Speed is set when you generate, never afterwards.
5. **Words on screen equal words spoken,** and appear no later than the voice (RULE OF THUMB).
6. **Mispronounced words:** spell them for the voice ("D-M-ing", "Hmm" for "Hm"), keep the right spelling on screen. Punctuation changes delivery: a flat "Oh." was rewritten with an exclamation mark to get a rising, surprised read (RULE OF THUMB).
7. **ElevenLabs settings that worked:** model `eleven_multilingual_v2`, stability 0.55 to 0.6, similarity 0.8 to 0.85, style 0.15 to 0.25, speaker boost on, speed 0.7 to 1.0 (RULE OF THUMB).
8. **Generate each line on its own.** Passing the previous or next line as context leaked 40 to 60 ms of the neighbouring line into the audio (MEASURED). A line that starts with an "s" sound can start mid-hiss: put a short `<break time="0.25s" />` before it and drop that pause from the word list (RULE OF THUMB).
9. **Voice 10 to 15 dB over everything else while it speaks.** 0 to 2.5 dB over buries it. Gate: the voice minus music and effects, in K-weighted 50 ms frames while it speaks, at least +8 dB at its quietest 10 % (RULE OF THUMB). See the ducking test in 7.1.
10. **De-ess dynamically** (turn down 5 to 10 kHz only when it spikes, threshold about -18 dB). A fixed -4 dB EQ cut was not enough (RULE OF THUMB).
11. **Level-match any second voice to the narrator** (no +6 dB jump) (RULE OF THUMB).
12. **Word times for captions:** ElevenLabs' `/with-timestamps` endpoint returns a time for every character; `eleven.py tts-ts` turns them into words. Whisper word times from a recording drift up to 0.8 s across long pauses: transcribe each stretch of speech separately (MEASURED).

Keep a voice table in your spec and in `vo.json`: id, role, exact text, the time its first word appears (from the picture), its start in the mix, the take file, its length and its longest pause.

---

## 10. ElevenLabs: what went wrong and the fix

| What you see | Cause | Fix | Label |
|---|---|---|---|
| `quota_exceeded`: "You have 0 credits remaining, while 12 credits are required for this request" | Out of credits. The free tier's quota was 10,000 credits. | Top up or upgrade on the website (a purchase, so a person clicks). Meanwhile use Kokoro and Mixkit. | MEASURED |
| HTTP 429, "too many requests" | Several requests sent at once. | One request at a time, about 1 s apart; on 429 wait 8, 18, then 28 s and retry. `eleven.py` does this. | RULE OF THUMB |
| A tiny "mp3" (well under 2 KB) that will not play | `curl -o file.mp3` saved the JSON error body as if it were audio. | Check that the first byte is not `{` and that the file is bigger than about 2 KB. `eleven.py` refuses to save JSON. | RULE OF THUMB |
| HTTP 422, "Input should be greater than or equal to 3000" | A composition-plan section was 1800 ms. | Every section at least 3000 ms. `eleven.py` checks before calling. | MEASURED |
| `missing_permissions`: "missing the permission user_read" (or `voices_read`) | The API key was created with limited permissions. | It still generates. Check your balance on the website, use known voice IDs, or create a key that includes those permissions (NOT CHECKED). | MEASURED |
| HTTP 402 on a voice | Library and community voices are blocked on the free tier. | Use a premade voice, or a paid plan. | MEASURED |
| "Only available on a paid plan" | Voice design on the free tier. | Paid plan, or a premade voice. | MEASURED |
| The music ignored your times | Times written into a prompt. | A composition plan with section lengths (section 4.3). | MEASURED |
| The drop is 60 ms off the plan | The model put it on its own bar line. | Plan whole bars, measure the kick, shift the file. | MEASURED |
| Python fails with `CERTIFICATE_VERIFY_FAILED` | Python cannot find its certificate store. | `pip install certifi`; `eleven.py` uses it when present. | RULE OF THUMB |
| The call fails only inside an agent's sandbox | The sandbox blocks the network. | Allow `api.elevenlabs.io` for that command. In one sandbox Python's urllib failed where curl worked; 537 urllib calls worked elsewhere. | MEASURED |
| The key shows up in a chat transcript or the process list | It was pasted into the chat, or passed as `-H "xi-api-key: ..."` on a curl command line. | Put it in `.env` yourself with one terminal command, keep `.env` in `.gitignore`, and treat a key that appeared in a chat as exposed (replace it). With curl, pass headers from a file only you can read: `curl -H @hdr.txt`, then delete the file. | RULE OF THUMB |
| Free-tier output in a client film | The free tier is non-commercial and needs a credit. | Regenerate the voice and effects on a paid plan before anything ships, and say so in `SOURCES.md`. | RULE OF THUMB (check current terms) |

Log every call (what, file, bytes, the cost header). `eleven.py` writes `eleven_usage.jsonl`.

---

## 11. Licences and the sources file

Write `audio/SOURCES.md` before the mix is final. One entry per file:

```markdown
## Music
- "Track title" by Artist, Mixkit #NNN, https://assets.mixkit.co/music/NNN/NNN.mp3
  Licence: Mixkit Stock Music Free License, https://mixkit.co/license/#musicFree, checked YYYY-MM-DD.
  Online and social use only; not cleared for TV or radio. Not redistributed.
  Edit: one excerpt from 44.0 to 56.1 s, stretched x0.999936 to 124.000 BPM, no splices.

## Effects
- land.mp3: ElevenLabs sound generation, prompt "...", 3.0 s, generated YYYY-MM-DD on a paid plan.
- whoosh.mp3: Mixkit #NNN "title", preview link, Mixkit Sound Effects Free License, checked YYYY-MM-DD.

## Voice
- L01 to L08: Kokoro-82M (Apache-2.0), voice bm_lewis, generated locally.

## Reference
- ref/audio.wav was used only to measure timing. None of it is in the mix.
```

- Never commit downloaded or generated audio to a public repository. Commit the scripts and the sources file; the scripts fetch or regenerate the files (RULE OF THUMB).
- If you copy motion-video-kit's scripts, keep its MIT licence file next to them. The scripts in this guide are our own and need no extra file.

---

## 12. Check a mix you cannot hear

Run `python3 check_mix.py` after every mix (`--effects-only` for a film with no music). It reads the files `mix.py` wrote and prints PASS or FAIL for:

1. **Loudness:** -14 LUFS +-1 and true peak at or under -1 dBTP, on the file.
2. **Cue timing:** every effect's anchor within 20 ms of its picture time, on the effects stem. When a neighbour disturbs the stem reading (a close cue, or a long swell still sounding underneath), the solo measurement `mix.py` made of that effect alone decides.
3. **Climax:** the named climax at least 3 dB above the next loudest effect, and where the loudest 400 ms of the whole mix sits.
4. **Gaps:** in an effects-only film, the quietest 5 % of 50 ms windows under -50 dBFS. A noise bed fails this (the rebuilt bed sat at -32.8 dBFS; the fixed mix at -62.7, MEASURED).
5. **Drop:** in the music-only file, the kick 0 to +2 frames from the picture moment and a low-end step of at least 12 dB.
6. **Plot:** `mix_plot.png`. Grey bars are the 10 ms peaks in dBFS, the black line is momentary loudness, orange lines are the cues. Look at it: each orange line should sit on a bump, the climax should be the highest point, and nothing should sit flat between cues in an effects-only film.

What a passing run looks like (the music-led test, MEASURED):

```text
1 LOUDNESS -14.03 LUFS (target -14 +-1), true peak -1.77 dBTP (ceiling -1)  PASS
   lift       planned   0.32 s  stem   0.320 s    -0.0 ms  (peak)
   swoosh     planned   2.42 s  stem   2.420 s    +0.0 ms  (peak)
   rise       planned   8.66 s  stem   8.635 s   -25.1 ms  (peak) (flat top: within 1 dB at the planned time)
   overhead   planned   9.30 s  stem   9.301 s    +0.5 ms  (onset)
   dive       planned   9.84 s  stem   9.840 s    -0.2 ms  (peak)
   land       planned   9.97 s  stem   9.920 s   -50.0 ms  (onset) (stem reading disturbed by a neighbour; solo +0.3 ms)
   chime      planned  10.12 s  stem  10.070 s   -50.0 ms  (onset) (stem reading disturbed by a neighbour; solo +0.5 ms)
2 CUE TIMING 7/7 on time (+-20 ms)  PASS
3 CLIMAX 'land' -7.5 dB vs next loudest effect -11.1 dB: margin +3.5 dB (want >= +3)  PASS; loudest 400 ms of the whole mix at 10.16 s
4 GAPS (music-led, info only) quietest 5 % -30.9 dBFS, median -18.0 dBFS
5 DROP kick at 9.97 s vs picture 9.97 s = +0.0 frames (want 0 to +2); low end -52.1 -> -27.2 dB, step +24.9 dB (want >= +12)  PASS
RESULT PASS | by-ear judgement: NOT CHECKED (a person must listen at full speed)
```

The same effects at the levels we first shipped (dive -5 dB, landing -6 dB placed by its peak) failed check 3 with a margin of -2.4 dB (MEASURED). The checks catch timing and balance faults. They cannot catch a cheap, harsh or boring sound.

**Then hand it to a person.** Send the full film and one 3 to 8 s clip around the climax. Ask: is any sound late, harsh, repetitive or missing? Report like this:

```text
Checked (by measurement, not by ear): -14.03 LUFS, -1.77 dBTP; 7/7 cues within 20 ms; landing +3.5 dB over
the next effect; drop kick on the landing frame. Plot attached.
Not checked: how it sounds. Nobody has listened at full speed. Please listen and tell me what is wrong, by time.
```

---

## 13. The sound pass, in order

Run everything from inside `my-film/audio/` (RULE OF THUMB layout):

```text
my-film/audio/
  src/            music (downloaded or generated; never committed to a public repo)
  sfx/            effects
  vo/             voice lines
  SOURCES.md      where every file came from, its licence, the date you checked
  plan.json       the ElevenLabs music plan, if you used one
  sound_tools.py, find_drop.py, beatmap.py, screen_sfx.py, key_of.py, mix.py, check_mix.py, eleven.py, kokoro_vo.py
```

1. Export the picture's event times from the same code that moves the picture (camera, lifts, cuts, words) into a list. On the first fly-over, sounds timed this way landed within 10 ms of the moments the camera crossed each heading (MEASURED: 3.03, 3.53, 3.99, 6.08, 7.19 s against 3.02, 3.53, 3.98, 6.08, 7.19 s). Keep sound and picture times in one table; change both together. If you trim the picture by shifting time, sound-locked events must use the unshifted time (MEASURED bug: captions and clicks ran 0.8 s late).
2. Get the music (section 4). `python3 find_drop.py src/music.mp3 PLANNED BPM`.
3. `python3 beatmap.py BPM PHASE FPS DUR event:name ...`; move cuts to 0 to 2 frames before beats if the storyboard allows.
4. Get the effects (6.2). `python3 screen_sfx.py sfx/*.mp3`. `python3 key_of.py src/music.mp3 sfx/chime.mp3` for tonal ones.
5. Voice, if any (section 9).
6. Fill the CONFIG block of `mix.py`. `python3 mix.py`.
7. `python3 check_mix.py`. Fix one thing per round, named by its time. Rerun.
8. Mux, after the final `mix.wav` exists (MEASURED: ffmpeg reads the wav when it starts; a mix rewritten during an encode shipped stale audio):
   `ffmpeg -i film_silent.mp4 -i mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart film.mp4`
   - Make `mix.wav` exactly the film's length (frames / fps x 48000 samples). Do not use `-shortest`: with AAC it dropped the last 4 frames of a film (MEASURED).
   - `-c:v copy` copies the picture untouched. An audio-only change is a new mux, never a new render.
   - Prove it: count frames with ffprobe, measure loudness on the MP4, and compare the MP4's audio with `mix.wav` (a correlation of 0.99 or more at zero lag; one remux measured 0.9996, MEASURED).
9. Write `SOURCES.md`. Report what you measured and that nobody has listened.

---

## 14. Prompts

Ready-to-paste prompts (the sound step for any film, an ElevenLabs music plan, a short effects-only loop, an audio critic) are in `prompts/sound-design.md`, in the same six-block format as every prompt in this skill. The audio critic is also in `notes/critics.md`.

## 15. The code

Every script this file names is in `tools/sound/`: `sound_tools.py`, `find_drop.py`, `beatmap.py`, `screen_sfx.py`, `key_of.py`, `mix.py`, `check_mix.py`, `eleven.py`, `kokoro_vo.py`. Requirements: Python 3, `pip install numpy pillow` (Pillow only draws the plot), and ffmpeg for mp3 input (`brew install ffmpeg`, or set `FFMPEG=/path/to/ffmpeg`). A bundled ffmpeg from another tool may only run from its own folder (the scripts run it there) and, on macOS, may also need `DYLD_LIBRARY_PATH` set to that folder.

Every script was run on real files when this guide was written (the MEASURED results above), except `eleven.py`, which was tested against a mocked network (the retry, quota, JSON-body and plan checks) and not against the live API in this write-up (NOT CHECKED live). It is a dry run until you pass `--yes`, because every call costs money.

For the fly-over, `engines/flyover/audio/mix.py` is a ready-made version of `mix.py` wired to the fly-over's cue sheet.
