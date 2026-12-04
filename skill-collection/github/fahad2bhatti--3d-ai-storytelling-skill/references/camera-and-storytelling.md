# Camera Movements and Visual Storytelling

## Story Structure for Short-Form Reels (30–60s)
Structure every episode around fast, clear narrative beats:
1. **Hook (0–4s):** Open with a relatable question, problem, or bold visual state.
2. **Setup (4–10s):** Establish the characters and what is being explained.
3. **Core Beats (10–35s):** Break the concept into 3–5 bite-sized visual steps, alternating speakers every 2–4 seconds.
4. **Payoff & Next-Episode Hook (Last 4–6s):** Summarize the outcome and tease the next episode.

## Shot Compositions
Define deterministic camera presets using focal coordinates `(fx, fy)` and zoom `z`:
- **Wide Shot (`wide`):** Shows both characters and the workspace environment (`z ≈ 1.02–1.10`). Use for episode openings, transitions, and endings.
- **Main Character Close-Up (`face`):** Frames the primary speaker clearly during explanations (`z ≈ 1.24–1.55`).
- **Companion Close-Up (`buddy`):** Focuses on the AI sidekick or secondary character for reactions and follow-up questions (`z ≈ 1.85–2.20`).

## Smooth Camera Motion
- Avoid abrupt cuts or harsh camera shake during dialogue.
- Combine subtle zoom progression (`z0` to `z1`) with gentle horizontal drift (`dx`) using `interpolate()` and `Easing.inOut(Easing.sin)`.
- Clamp translation offsets `tx` and `ty` so image edges never enter the frame.

## Dynamic Framing Around UI Overlays
- When an `InfoCard` or checklist appears in the lower third, automatically reduce camera zoom and shift the vertical focal point `fy` downward so the speaking character's face and mouth remain completely unobstructed.
- Never place cards over active lip-sync coordinates.

## Mobile & Social Safe Zones (1080×1920)
Keep all essential text, badges, and interactive cards inside platform-safe boundaries:
- **Top Safe Margin (`top >= 150px`):** Leave room for status bars, episode title chips, and top navigation controls.
- **Right Safe Margin (`right >= 140px`):** Keep clear of vertical engagement buttons (Like, Comment, Share).
- **Bottom Safe Margin (`bottom >= 320px`):** Keep cards above platform caption bars and audio tickers.

## Shot-Reverse-Shot Pacing
- Switch camera focus cleanly when the active speaker changes.
- Keep non-speaking characters in subtle idle states while highlighting the active speaker through framing, mouth animation, or ambient glow.
- Limit consecutive lines on the exact same camera move to maintain visual momentum.
