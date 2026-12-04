# Prompt: sound design for a finished picture

Paste this into Claude Code after the picture is locked (rendered, approved, with a timeline in code). It builds a music-led soundtrack with a few designed effects, masters it to -14 LUFS and checks it with numbers, because Claude cannot hear. Every rule behind it is in `playbooks/sound-design.md`; the scripts are in `tools/sound/`.

Status: every script and number below ran on real files (MEASURED in the playbook). The prompt as one piece has not been run end to end from a blank session: NOT CHECKED. Generated audio (ElevenLabs) costs money: the prompt makes Claude ask first.

---

## Main prompt (music-led, any film)

```text
<inputs>
Ask me for, with a default for each: the film (frames or the silent MP4) and the code that times it (its cue list or
timeline); the biggest moment, where the drop must land (default: the landing, reveal or press the storyboard calls the
climax); the music: my own track and its licence | 5 to 10 free licensed library tracks you find and measure |
a generated track from a composition plan if ELEVENLABS_API_KEY is set (default: library tracks); the mood and tempo
(default: warm, minimal, 110 to 124 BPM, instrumental); my product's signature sound (default: a soft confirm tone; a
camera shutter if my product captures or records); voice-over or none (default: none); US or UK spelling for any voice.
</inputs>

<direction>
Music carries the film and a few designed sounds mark its biggest moments. At most 8 effects in the whole film, never
one per element or per word. No constant noise or hiss anywhere: quiet between effects is fine. Nothing synthesised in
code: code only edits, places and mixes recorded or generated audio. The drop lands on the biggest moment, on its frame
or up to 2 frames after it. The climax is the loudest moment, at least 3 dB above the next loudest effect, and
everything before it builds toward it. Effects are soft and warm: nothing sharp above 8 kHz, whooshes with no rumble
(under half their energy below 150 Hz), no plastic UI clicks. Master to -14 LUFS integrated, true peak at or under
-1 dBTP, measured on the file on disk. Start quiet, never on a hit.
</direction>

<structure>
1. One table of picture events with times, exported from the film's own code (cuts, landings, presses, title lines).
2. The music placed so its drop kick lands on the climax frame.
3. The cue sheet: at most 8 rows, each a real moment (a real transition, the climax, the signature moment, the title).
   Whooshes and swells anchored by their loudest point; hits (taps, clicks, chimes, impacts) by their onset. Each panned
   to where its element sits on screen.
4. One shared dark room (1.6 s) for the effects and a little of the music; the music dips 4 dB under the climax and
   recovers over 0.6 s.
5. Files: mix.wav, music_only.wav and stems/sfx.wav at exactly the film's length, cues.json, mix_plot.png, SOURCES.md.
</structure>

<build>
SKILL = ~/.claude/skills/46-motion-skill. Copy its sound kit into the film: mkdir -p audio && cp $SKILL/tools/sound/*.py
audio/. Run everything from audio/.
1. Export the picture's event times from the code that moves the picture. Never time a cue by ear.
2. Music. Library: measure each candidate (tempo, brightness, low-end share, where its drop is) and show me the best 2
   or 3 cut to the same picture at the same loudness. Generated: write plan.json with every section a whole number of
   bars and at least 3000 ms, show me the plan and its cost, and wait for my yes before eleven.py music ... --yes.
   Then python3 find_drop.py src/music.mp3 PLANNED BPM and shift the file so the kick lands on the climax frame or up
   to 2 frames after it. Never time-stretch more than 3 %.
3. python3 beatmap.py BPM PHASE FPS DURATION t:name ... and tell me which cuts sit 0 to 2 frames before a beat.
4. Effects: generated (eleven.py sfx, after my yes on the cost) or library files, each softened (high-pass 150 to
   220 Hz, low-pass 9 to 11 kHz, 10 ms fade in). python3 screen_sfx.py sfx/*.mp3 and reject anything boomy (over 50 %
   under 150 Hz, except the one landing impact), harsh (over 40 % above 6 kHz) or long (over 0.8 s for a repeated
   transition). Tonal effects: python3 key_of.py src/music.mp3 sfx/chime.mp3.
5. Fill the CONFIG block of mix.py and run it. Run python3 check_mix.py and paste its output. Show me mix_plot.png.
6. Mux with the picture copied, not re-encoded, never with -shortest: ffmpeg -i film_silent.mp4 -i mix.wav -map 0:v
   -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart film.mp4. Count the frames and measure loudness on the MP4.
7. Write SOURCES.md: every file, its link, its licence and the date you checked it.
</build>

<gotchas>
Code-made music and effects measured perfectly and were rejected by ear three times as sounding like a toy. A quiet
noise bed under the film was heard as a constant "shhh". A click on every moving element was called robotic. An impact
placed by its loudest point started 149 ms early: hits go by their onset. A dive at -5 dB and a landing at -6 dB made
the dive 2.4 dB louder than the climax. A drop measured in 50 ms steps read 9.95 s; the kick started at 10.02 s, 4
frames late at 60 fps: measure in 10 ms steps. A generated track ignored every time written into its prompt: use a
composition plan, and measure the drop on every generation because the model puts sections on its own bar lines. A
limiter acting on 9.6 % of samples squashed a mix: get loudness from levels, the limiter only catches peaks (under 1 %).
ffmpeg reads the WAV when it starts: a mix rewritten during an encode shipped stale audio, so mux after the final mix.
A scripted edit of a mix script silently deleted the de-esser, the ducks and the EQ: after any scripted replace, check
every named step still exists. Never commit downloaded or generated audio to a public repository: commit the scripts and
SOURCES.md. Keep the API key in an environment variable; never print it, never paste it into a chat.
</gotchas>

<start>
Ask me for the inputs. Show me the event table and the music shortlist (or the plan and its cost) and wait for my
choice. Build the mix, run check_mix.py, show me the output and the plot, then mux. End with: what you measured, and
that nobody has listened yet. I judge the sound by ear, at full speed, and tell you what is wrong by time.
</start>
```

---

## Variant: an effects-only loop (UI clips under about 10 s)

```text
<inputs>
The loop's frames or MP4 and its event list (steps, a sale landing, a whip) from the clip's own code. Loop length.
</inputs>
<direction>
Effects only, no music, no bed. One sound per real event in the picture's timeline, none per moving element. The
climax at least 3 dB louder than anything else. Energy above 300 Hz so phones play it. Real stereo: pan by screen
position. Quiet between sounds.
</direction>
<structure>
Repeats change pitch slightly (resample 0.92 to 1.12, each repeat about 0.6 dB quieter). A counter's steps go up a
major scale (semitones 0, 2, 4, 5, 7, 7, 9, 9, 11, 12; factor 0.86 x 2^(semitones / 12)). Tails and the room wrap
across the loop point.
</structure>
<build>
Copy $SKILL/tools/sound/*.py into audio/. Place each sound with place_loop() and the room with convolve_loop() from
sound_tools.py (set MUSIC = None in mix.py for a one-shot clip). Run python3 check_mix.py --effects-only: the quietest
5 % of 50 ms windows must sit under -50 dBFS.
</build>
<gotchas>
A tail that swelled again after the picture had settled read as an error: cut effects at 0.4 s with a 0.25 s fade
when they outlive the picture. A first glide mix sat at 85 to 163 Hz and was effectively silent on a phone, and
measured left/right correlation 0.97 to 1.00 (mono). One cue sonified a lift that happened off screen: only sound what
is on screen.
</gotchas>
<start>
Place the sounds, check the seam (the jump at the loop point should be near 0), run check_mix.py --effects-only, show
me the output, and say nobody has listened yet.
</start>
```

---

## Variant: an ElevenLabs music plan

```text
<inputs>
Length in seconds, tempo in BPM, mood, and the time of the drop in the film.
</inputs>
<direction>
An instrumental composition plan whose drop starts exactly on a bar line at the drop time. No vocals, nothing harsh,
no hiss, no silence gaps.
</direction>
<structure>
Every section length is a whole number of bars (one bar = 240000 / BPM ms) and at least 3000 ms. Before the drop: a
build, then near silence for the last 0.6 s ("no kick in the last 0.6 seconds" in its negative styles). After it: a
confident groove, then a soft thinning outro.
</structure>
<build>
Write audio/plan.json. Show me the plan, its section start times and what the call will cost. After I say go: python3
eleven.py music src/music.mp3 plan.json --yes, then python3 find_drop.py src/music.mp3 DROP BPM. Tell me where the kick
really is and how far you will shift the file.
</build>
<gotchas>
A prompt with times written into it ignored every one of them. A section of 1800 ms was refused with HTTP 422. The
model keeps its own bar grid: a planned 9.97 s drop landed on its bar line at 10.03 s. The "near-silence breath" stayed
only in the low end; the pads kept playing, so dip the music yourself in the mix (-8 dB for about 0.55 s).
</gotchas>
<start>
Write the plan and wait for my go before any call.
</start>
```
