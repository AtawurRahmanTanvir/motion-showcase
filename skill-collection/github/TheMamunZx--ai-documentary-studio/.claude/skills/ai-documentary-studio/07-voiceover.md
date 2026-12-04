# 07 — Voiceover

Inputs:
  - documentary-projects/<slug>/script.md (narration text)
  - documentary-projects/<slug>/plan.md (voice tone, language)
  - documentary-projects/<slug>/brief.md (narrator preference)
Output:
  - documentary-projects/<slug>/assets/voice/*.wav
  - documentary-projects/<slug>/voice-manifest.md
Gate: 08-assembly.md is BLOCKED until every narration line in 
      script.md has a delivered audio segment.

## Goal

Turn the narration text into broadcast-quality voiceover that:
  - matches the tone in plan.md
  - respects language and pronunciation from brief.md
  - syncs to the timing plan in script.md
  - has clean audio (no clipping, no room noise, no artifacts)

## Voice selection

Before generating any audio, decide:

1. Voice source — one of:
   - tts — text-to-speech (ElevenLabs, Azure, Google, OpenAI, 
     edge-tts for free)
   - user_asset — a real human recording the user provided
   - mixed — TTS for most lines, human for specific quotes

2. Voice identity — pick ONE voice and stick with it:
   - Language, accent, gender, age
   - Pace (slow / medium / energetic)
   - Pitch (low / medium / high)

3. Document choice in plan.md or at the top of voice-manifest.md.

## Language and pronunciation

- Language follows brief.md. Do not switch.
- If language is Hindi, use Devanagari in the TTS input — do NOT 
  romanize (it introduces errors).
- For proper nouns, provide pronunciation hints:
    "Buriganga (Boo-ree-gon-gaa)"
- For numbers, spell out how they should be read:
    "1972" → "nineteen seventy-two" (not "one thousand nine 
             hundred seventy-two")
- For dates, decide format and stick to it.

## Timing sync

The script gives you:
  - Per-scene duration in script.md
  - Total narration word budget

Before generating:
1. For each line, estimate duration at the chosen WPM.
2. Sum per scene. Compare to scene duration in script.md.
3. If TTS audio comes out > 5% over the scene duration, either:
   - Split the line across two TTS calls at a natural break
   - Adjust pacing (TTS speed parameter) within ±10%
   - Flag it to the user: "Scene 2.3 will run long by 4s"

Do NOT let TTS drift accumulate across scenes.

## Generation protocol

For each scene in script.md, in order:

### Step 1 — Extract the narration text
Use the "Full narration text" section at the bottom of script.md, 
or the NARRATION lines per scene. Do NOT paraphrase.

### Step 2 — Prepare the TTS input
  - Remove markdown, punctuation that confuses TTS ("—", "…")
  - Replace with natural pauses (, and .)
  - Apply pronunciation hints
  - Insert a short silence break (0.5s) at scene boundaries

### Step 3 — Generate
Use the chosen TTS tool with:
  - Voice ID
  - Speed parameter (default 1.0, ±0.1 tolerance)
  - Output format: WAV (48kHz, 24-bit) — for editing headroom

### Step 4 — QC the audio
Before accepting, check:
  - [ ] No clipping (peak < -1 dBFS)
  - [ ] No silence > 2s unless scripted
  - [ ] No mispronounced proper nouns (spot-check)
  - [ ] No wrong-language words
  - [ ] Duration matches estimate ±10%
  - [ ] File opens in ffprobe without errors

If any check fails, regenerate that segment only.

### Step 5 — Save with the scene ID
    assets/voice/<scene_id>.wav
    Example: assets/voice/1.1.wav

Combine short lines within a scene into ONE file — do not deliver 
one file per sentence unless the user wants it.

### Step 6 — Log it
Append to voice-manifest.md.

## Audio specs (mandatory)

- Format: WAV
- Sample rate: 48 kHz
- Bit depth: 24-bit
- Channels: mono (assembly will stereo-ize if needed)
- Loudness target: -16 LUFS (integration), -1 dBTP true peak
- No background music in this file — music is added at 08

## Output — voice-manifest.md

# Voice manifest — <working title>

## Voice configuration
- Source: tts / user_asset / mixed
- Tool: <name>
- Voice ID: <name>
- Language: <from brief>
- Pace: <from plan>
- Speed parameter: 1.0

## Segments

### 1.1 — Cold open (45s)
- File: assets/voice/1.1.wav
- Actual duration: 44.8s
- Target duration: 45.0s
- Drift: -0.2s (within tolerance)
- QC: passed (no clipping, no silence, pronunciation OK)
- Notes: "Buriganga" read as "Boo-ree-gon-gaa" as specified

### 1.2 — Act 1 scene 1 (30s)
... (same structure)

## Timing summary
- Total narration duration: Ns
- Target video duration: Ms
- Drift: ±Ns (must be within ±5% of target)
- Scenes over target: <list>

## Pronunciation log
- Buriganga → Boo-ree-gon-gaa (verified by user)
- Padma → Pud-ma
- 1972 → nineteen seventy-two (not "one thousand…")

## Unavailable or flagged
- <any line that failed QC after retries>
- <any language mismatch>

## Anti-patterns

- Do NOT use more than one voice per video (unless brief says 
  otherwise for specific quotes).
- Do NOT apply reverb, compression, or EQ here — that's 08.
- Do NOT deliver MP3 or AAC — always WAV for editing.
- Do NOT let one TTS segment sit 15% over budget — split or 
  regenerate.
- Do NOT proceed to 08-assembly.md until voice-manifest.md shows 
  every scene's audio delivered and QC-passed.
- Do NOT romanize Hindi/Devanagari input — always use the script 
  the TTS supports natively.

## Handoff to 08-assembly.md

When complete:
1. Report: "N segments delivered, total Xs, drift ±Ys vs target."
2. Show the timing summary and any flagged items.
3. Ask: "Audio approved? Proceed to assembly?"
4. 08-assembly.md will combine: voice segments, visual assets 
   from 06, and music/SFX per plan.md.
