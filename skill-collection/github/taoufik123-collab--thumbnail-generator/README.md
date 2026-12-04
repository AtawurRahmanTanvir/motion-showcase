# Thumbnail Generator — Claude Code Skill

A Claude Code skill that generates YouTube thumbnails using Gemini's image generation. Describe a topic and get 3 professional thumbnail variations — bold typography, high-contrast layouts, ready to upload at exact 1280x720 dimensions. Optionally swap your face onto existing thumbnails for recreation-style content.

Created by [Taoufik](https://instagram.com/taoufik.ai)

## What It Does

- **Topic-to-thumbnail**: Describe a video concept and get 3 original thumbnail designs — text-forward, professional, ready for YouTube
- **Face-swap mode**: Give it an existing thumbnail URL and your headshot, and it recreates it with your face swapped in
- **Edit passes**: Refine any generated thumbnail with natural language instructions ("change the background to dark blue", "make the text bigger")
- **3 variations by default**: Each generation produces 3 intentionally different style tweaks
- **Exact 1280x720 output**: Every thumbnail is resized to YouTube's native thumbnail dimensions

## Quick Setup

### 1. Get a Gemini API Key

Go to [aistudio.google.com/apikey](https://aistudio.google.com/apikey) and create a key. This is what powers the image generation (~$0.15 per thumbnail, ~$0.50 for 3 variations).

### 2. Install Dependencies

```bash
pip install google-genai opencv-python mediapipe pillow python-dotenv requests numpy
```

### 3. Set Up Your Environment

Create a `.env` file in your project root (or copy `.env.example`):

```
NANO_BANANA_API_KEY=your_gemini_api_key_here
```

### 4. Install the Skill in Claude Code

Copy the `SKILL.md` file to your Claude Code skills directory:

```bash
mkdir -p ~/.claude/skills/thumbnail-generator
cp SKILL.md ~/.claude/skills/thumbnail-generator/SKILL.md
```

Copy the script to your project's execution folder (or anywhere Claude Code can reach):

```bash
mkdir -p execution
cp recreate_thumbnails.py execution/recreate_thumbnails.py
```

### 5. Use It

In Claude Code, describe the thumbnail you want:

```
/thumbnail-generator Anthropic secret AI model, forbidden, classified aesthetic
```

```
/thumbnail-generator AI agents building software, futuristic, clean design
```

Claude will generate 3 variations and save them to `.tmp/thumbnails/YYYYMMDD/`.

## Face-Swap Mode (Optional)

If you want to recreate an existing thumbnail with your face swapped in:

### Add Your Face Photo

Drop a clean headshot as `.tmp/thumbnails/face/face.png` in your project directory. Square (1024x1024) works best. Clean background, no text overlays — just your face.

```bash
mkdir -p .tmp/thumbnails/face
cp ~/path/to/your-headshot.png .tmp/thumbnails/face/face.png
```

### Invoke With a Source

```
/thumbnail-generator https://youtube.com/watch?v=VIDEO_ID
```

Or point to a local image:

```
/thumbnail-generator recreate this thumbnail: path/to/thumbnail.jpg
```

Claude will download the source, analyze the face pose, swap your face in, and generate 3 variations with subtle style tweaks.

## How It Works

### Topic Mode (default)
1. Claude reads your topic description
2. Designs a text-forward thumbnail concept (bold typography, high contrast, clean layout)
3. Generates 3 variations with Gemini, each with different color/style tweaks
4. Saves 1280x720 PNGs to `.tmp/thumbnails/YYYYMMDD/`

### Face-Swap Mode
1. Downloads the source thumbnail and inspects the face pose (yaw/pitch)
2. Finds the best-matching reference photo from your face directory
3. Sends the source + your face to Gemini with a detailed face-swap prompt
4. Generates 3 variations with subtle style tweaks
5. Saves 1280x720 PNGs to `.tmp/thumbnails/YYYYMMDD/`

## Cost

| Operation | Cost |
|-----------|------|
| 1 generation | ~$0.14-0.24 |
| 3 variations (default) | ~$0.50 |
| 1 edit pass | ~$0.14-0.24 |

## Tips

- For topic mode: be specific about the aesthetic ("dark background, red accents, warning symbol") — the more detail, the better the result
- For face-swap mode: use `--refs 1` with a single clean headshot for best results
- Run variations in parallel for speed
- Edit passes refine — don't regenerate from scratch

## License

MIT
