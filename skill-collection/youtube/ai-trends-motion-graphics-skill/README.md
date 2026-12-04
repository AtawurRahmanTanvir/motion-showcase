# ai-trends-motion-graphics-skill

A Claude Code skill that adds premium motion graphics to faceless AI-tutorial YouTube videos. Claude writes every animation as code in [Remotion](https://www.remotion.dev/) and renders the final video on your own computer. You don't need After Effects or any keyframing.

You give it your video plus an SRT file (or let it transcribe the audio with Whisper), then name a style. Claude storyboards the video, builds it, checks the frames and renders the MP4.

## Motion styles included

| Style | Look |
|---|---|
| `ai-trends` | Punchy: dark glass cards, glossy red pills and stamps, red-flash cuts, bottom rows of plates. |
| `matt-loui` | Calm keynote UI: focus pulls, depth of field, one glowing subject, slow camera. |
| `zinny-studio` | Warm editorial glass: copper stage, glossy glass frames, bold Inter with one serif-italic word. |
| `pinterest` | Product-UI showcase: neon-rimmed cards, shuffling decks, self-drawing charts, glowing prompt bar. |
| `higgsfield` | Premium keynote: glass node cards joined by self-drawing wires, text that resolves from blur, glass pills, italic lockups, caps text placed in 3D in the room. |

All styles share one **brand kit**, `assets/brand/brand.ts`, which sets the colours and fonts. To make the videos look like *your* channel, change the colours there.

The skill also includes:
- full example builds of two long tutorials (`assets/patterns/`);
- scripts for contact sheets, Whisper word timestamps, rendering with automatic retry, and auto-cropping screen recordings (`scripts/`).

## Install
1. Click **Code → Download ZIP** and unzip it.
2. Rename the folder to `ai-trends-motion-graphics-skill` (remove the `-main` at the end).
3. Copy it into `C:\Users\<your name>\.claude\skills\`. Create the `skills` folder if it isn't there.
4. Open a new Claude Code session and say: *"Use the ai-trends-motion-graphics-skill and set up Remotion on my computer."*

Full guide: [GUIDE-EN.md](GUIDE-EN.md) · Tiếng Việt: [HUONG-DAN.md](HUONG-DAN.md)

## Note
The styles were learned from other creators' videos. We kept the methods and rebuilt every piece in our own brand kit. Screenshots of their videos are **not** included. To teach Claude a new style, send it your own reference videos and a style name.
