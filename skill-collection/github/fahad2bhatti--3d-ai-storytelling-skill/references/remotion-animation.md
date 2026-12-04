# Remotion Video Rendering and Animation

## Core Technology
- Remotion: React-based video composition and rendering.
- React and TypeScript: Reusable visual components.
- FFmpeg: Audio/video processing and asset preparation.
- FFprobe: Audio duration and media metadata inspection.

## Video Configuration
Support:
- Vertical 9:16 compositions.
- 1080x1920 output where required.
- 30fps and 60fps compositions.
- MP4 rendering.

Always inspect the existing project configuration before changing resolution or frame rate.

## Remotion Components
Use:
- AbsoluteFill: Full-frame scene layouts.
- Sequence: Frame-based scene and element timing.
- Audio: Voice tracks and sound effects.
- Img: Still images and character artwork.
- OffthreadVideo: Background video and video assets.

## Animation
Use:
- spring() for pop-ups, cards, captions, and transitions.
- interpolate() for progress bars, opacity, scale, and position.
- Easing.inOut(Easing.sin) for smooth camera movement.

Keep animations deterministic and frame-based.

## Camera and Composition
Support:
- Wide shots for establishing scenes.
- Face close-ups for dialogue.
- Shot-reverse-shot compositions.
- Smooth zooms and camera drifts.
- Freeze-frame zooms.
- Character reactions.

Keep important content inside Instagram-safe zones.

## Reusable Components
Create reusable components where appropriate:
- PopBox
- NeoBrutalistCaptions
- Mouth
- InfoCard
- TickList
- Subtitle
- Logo
- TitleChip

Inspect existing components before creating duplicates.

## Visual Assets
Support:
- AI-generated 3D characters and environments.
- App screenshots and promotional posters.
- Background videos and meme clips.
- Custom inline SVG graphics.
- CSS-based HUDs and interface elements.
- simple-icons for official brand logos and brand colors.

Use existing project dependencies when possible.

## Animated UI Elements
Support:
- Progress bars.
- Floating badges.
- Animated checkmarks.
- Scanner reticles.
- Roulette animations.
- Floating phone mockups.
- Console-style information cards.
- Directional arrows and status indicators.

## Audio and Scene Synchronization
Use Sequence and frame-based timing to coordinate:
- Dialogue.
- Subtitles.
- Sound effects.
- Character animation.
- Visual transitions.

Refer to voice-and-lip-sync.md for audio processing details.

## Rendering Workflow
Typical commands:
- npx remotion studio
- npx remotion render

Use the project's existing render configuration and scripts.

## Quality Checks
Before final export, inspect:
- Resolution and aspect ratio.
- Frame rate.
- Scene timing.
- Camera framing.
- Subtitle safe zones.
- Audio synchronization.
- Missing assets.
- Final MP4 playback.

## General Rules
- Preserve the existing project architecture.
- Reuse components and assets.
- Avoid unnecessary dependencies.
- Never overwrite approved assets without permission.
- Render a test before the final export.
