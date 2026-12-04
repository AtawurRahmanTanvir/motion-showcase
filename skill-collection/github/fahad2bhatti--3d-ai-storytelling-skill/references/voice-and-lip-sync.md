# Voice and Lip-Sync

## Voice Planning
Before generating voiceovers:
- Finalize the dialogue and script.
- Assign every dialogue line to a speaker.
- Keep each character's voice identity consistent.
- Choose the intended language, accent, tone, and delivery.
- Avoid generating audio before the dialogue is approved.

## Audio File Organization

Use a predictable folder structure:

public/voice/ep01/
- line_00.mp3
- line_01.mp3
- line_02.mp3

Keep filenames aligned with dialogue line IDs.

## Dialogue Metadata
Each dialogue line should define:
- Unique line ID
- Speaker ID
- Dialogue text
- Audio file path
- Start frame
- Duration in frames
- Optional amplitude or lip-sync data

## Audio Validation
Before rendering:
- Confirm every referenced audio file exists.
- Check that audio files are playable.
- Verify dialogue timing and scene duration.
- Check for missing, duplicated, or incorrectly ordered lines.
- Avoid accidental gaps or overlapping dialogue.

## Mouth Animation
Support audio-driven mouth movement using amplitude data when available.

For each speaking character:
- Define the mouth position.
- Associate the correct audio line with the speaker.
- Animate mouth opening according to audio activity.
- Keep mouth movement synchronized with dialogue.
- Return the mouth to a resting position when speech ends.

## Lip-Sync Accuracy
Amplitude-based animation creates basic speech movement, not exact phoneme synchronization.

For more accurate lip-sync, support:
- Phoneme timing
- Viseme timing
- Word-level timestamps
- Character-specific mouth shapes

Do not claim accurate lip-sync when only approximate amplitude data is available.

## Multiple Speakers
- Assign each line to the correct character.
- Animate only the active speaker's mouth.
- Keep other characters in appropriate idle or reaction states.
- Handle speaker changes without visual glitches.

## Audio and Subtitle Synchronization
- Use the same dialogue timing as the audio.
- Display subtitles at the correct speaking time.
- Keep word-level animations aligned with speech when timestamps exist.
- Avoid subtitles appearing before or remaining long after dialogue.

## General Rules
- Preserve original audio assets.
- Do not overwrite approved voice recordings without permission.
- Keep audio and metadata organized by episode.
- Validate synchronization before final rendering.
