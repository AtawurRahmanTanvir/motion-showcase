# Storyboard Template

## Project & Render Specs
- **Episode:** `EP <XX> — <Title>`
- **Resolution:** `1080x1920 (9:16)`
- **Frame Rate:** `30 fps`
- **Base Character Asset:** `public/char.jpeg` (`<IMG_W>x<IMG_H>`)
- **Mouth Coordinates:**
  - Main Character: `{ x: <X>, y: <Y> }`
  - Companion Character: `{ x: <X>, y: <Y> }`

## Scene-by-Scene Visual Plan

| Line | Speaker | Shot | Camera Move (`z0 -> z1`, `dx`) | Framing Adjustment (`hasCard`) | Overlay / Card Elements | Safe-Zone Check |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `00` | `buddy` | `wide` | `0.98 -> 1.03`, `dx: 0` | `false` (`z: 1.04`) | `TitleChip` + top `Subtitle` | Top `>= 150px` |
| `01` | `main` | `face` | `1.03 -> 0.98`, `dx: 0` | `true` (`z: 1.24`, `fy: 0.54`) | `Subtitle` + `InfoCard` + `Logo` + `TickList` | Right `>= 140px`, Bottom `>= 320px` |
| `02` | `buddy` | `buddy` | `0.98 -> 1.03`, `dx: +0.012` | `false` (`z: 1.85`) | `Subtitle` + speaking glow | Companion centered |
| `03` | `main` | `face` | `1.03 -> 0.98`, `dx: -0.012` | `true` (`z: 1.24`, `fy: 0.54`) | `Subtitle` + `InfoCard` + custom widget | Face & mouth unobstructed |

## Visual Continuity & Verification
- [ ] Character appearance, clothing, lighting, and background match the approved reference image across all shots.
- [ ] Only the active speaker's mouth animates during each `Sequence`.
- [ ] Camera zoom never crops out the speaker's head or pushes overlays over facial features.
- [ ] All referenced logos, images, and `.mp3` files exist in `public/`.
