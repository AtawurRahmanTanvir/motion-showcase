# Character Consistency

## Character Reference
Before generating scenes, establish a fixed character reference.

Document:
- Character name and role
- Face shape and facial features
- Hairstyle and hair color
- Skin tone
- Clothing and accessories
- Body proportions
- Distinctive visual details
- Art style and rendering style

## Consistency Rules
- Use the same reference image for every scene where possible.
- Keep facial features and proportions consistent.
- Do not randomly change clothing, hairstyle, or accessories.
- Maintain the same visual style, lighting language, and material quality.
- Avoid introducing unexplained changes between shots.

## Image Generation Workflow
1. Create the main character reference.
2. Review and approve the character design.
3. Create additional poses and expressions using that reference.
4. Generate scene images while preserving character identity.
5. Inspect every generated image for visual differences.

## Multiple Characters
Maintain a separate reference for each character.

Document:
- Character identity
- Screen position
- Relative height
- Clothing
- Voice identity
- Speaking role

## Scene Continuity
Before generating a new scene, compare it with the previous scene.

Check:
- Face and hairstyle
- Clothing and accessories
- Character proportions
- Environment
- Lighting
- Camera direction

## General Rules
- Never redesign an approved character without permission.
- Do not assume that a text prompt alone guarantees identity consistency.
- Prefer reference-image workflows when supported.
- Keep approved character references organized and reusable.

## Sample 3D Diorama Reference Prompt (9:16)
Use a single reference image (`public/char.jpeg`, `9:16` vertical) showing both characters in one scene so lighting, proportions, and desk placement stay identical across all camera shots:

> *"Stylized low-poly matte 3D figurine animation frame of a young developer with neat dark hair, light beard, and thin round black glasses wearing a bright amber-yellow puffer jacket over a dark navy shirt, sitting at a cozy wooden desk at night. On the desk in front of him is a small chunky cute low-poly electric-blue geometric cloud-shaped AI mascot creature with two vertical black pill eyes, alongside a smartphone on a stand, a white coffee mug, a mechanical keyboard, and a monitor showing colorful code blocks. Through the large grid window behind him is a deep twilight purple and sunset-orange city skyline with soft bokeh lights. Warm desk lamp lighting, shallow depth of field, vertical 9:16 framing. Do not render any text."*

## Measuring Mouth Coordinates (`MAIN_MOUTH`, `BUDDY_MOUTH`)
1. Check exact image dimensions (`IMG_W`, `IMG_H`) using Python or `ffprobe`:
   ```bash
   ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 public/char.jpeg
   ```
2. Generate a temporary coordinate grid overlay (`python3 templates/starter/find_coords.py`) or inspect pixel `(x, y)` at the center of each character's closed mouth in `public/char.jpeg`, then set `MAIN_MOUTH` and `BUDDY_MOUTH` in `src/reel/Reel.tsx`.
