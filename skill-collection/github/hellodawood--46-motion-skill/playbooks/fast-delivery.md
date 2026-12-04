# Playbook: fast delivery (a clip in under an hour)

Use this when a 5 to 15 s clip has to ship today: a screenshot brought to life, a short product sting, or a fly-over of a page you have permission to use. It keeps the parts that make the clip good and cuts the parts that only make it safer, and it tells you how to say which parts you cut.

The one-line rule: **never cut real material, the one idea, stills before motion, the scans, or the honest scope line.** Everything else can be cut if you say so.

## Pick the fastest path that fits

| You have | Path | Measured time on past builds |
|---|---|---|
| One screenshot of a product screen | `playbooks/screenshot-to-motion.md`, template `ui2d` (count-up) or `glide` | about 24 minutes from screenshot to finished MP4 (file timestamps) |
| A landing page you may use | `playbooks/landing-flyover.md`, the packaged engine | about 87 minutes from first probe to film with sound and side-by-side (file timestamps); the render itself is minutes |
| A short reference you want the rhythm of | `playbooks/remake.md`, one session, no builders | a few sessions (RULE OF THUMB) |
| Nothing but an idea | `playbooks/launch-film.md`, cut to 3 shots on one curve | the longest: most time goes into the look, not the render |

The codes below (P1, P2, P7, T6, D9, D12, C11) point to `notes/directing-claude.md` and `notes/critics.md`.

---

### G1. Where the time actually goes

[MEASURED on past builds unless marked]

| Step | Time | Note |
|---|---|---|
| One still | about 0.7 s | Stills are the cheap check |
| A full render in a headless browser | about 0.7 s per frame | 1,322 frames took about 15 minutes, while another render shared the machine |
| Encode with a stripped ffmpeg build piping PNGs | about 10 minutes for 1,322 frames | Encode is not free; don't re-encode for sound-only changes |
| GPU render, no subframes | 445 frames in 130 s | A 7.4 s clip at 60 fps |
| GPU render with subframe motion blur | 480 frames (5,466 subframes, up to 64 on a frame) in 187 s | Blur cost is in the fast frames |
| 6 parallel GPU chunks | 110 to 189 frames each, 66 to 108 s each | A 14.5 s fly-over at 60 fps |
| Frame capture method | 644 ms to 198 ms per frame | Switching to the browser's fast PNG capture (Chrome DevTools Protocol, `optimizeForSpeed`) |
| Shared browser process | about 65 subframes per minute with 8 workers | One browser per worker: about 450 per minute |
| Disk | 14,000 subframes filled 18 GB and the render died | Average each frame as it finishes, then delete its subframes |
| Screenshot to finished MP4 | about 24 minutes | A short count-up clip from one dashboard screenshot (file timestamps) |
| Landing-page fly-over, first probe to film with sound and side-by-side | about 87 minutes | File timestamps |
| A critic review | 5 to 10 minutes [RULE OF THUMB] | Per round, per agent |
| A whole launch film | about 10 rejected versions before 3 were approved, in one long session | The time went into wrong directions, not renders |

**What made projects slow, ranked:**
1. A wrong direction discovered after full builds (genre, concept, invented look). Fix: P2, P3 and P7 before any motion.
2. Critic loops that did not converge (12 rounds). Fix: C11 stop rules.
3. Full renders used as checks. Fix: stills and short clips.
4. Machine contention (many agents and renders at once). Fix: T6.
5. Rebuilding approved work after a small note. Fix: D9, D12.
6. Tooling walls found mid-render: the browser blocked by a sandbox, a stripped ffmpeg, a full disk, voice credits at zero. Fix: run a 10-frame test render and check free disk before starting.
7. Re-rendering the picture for a sound change. Fix: G3.

### G2. The under-one-hour recipe

For a 5 to 15 s clip: a screenshot brought to life, a short product sting, or a fly-over of a page you have permission to use. [RULE OF THUMB, anchored by the measured 24-minute and 87-minute builds above]

| Minutes | Do | Never skip |
|---|---|---|
| 0-5 | Inputs in one message with defaults (P1). Copy the real screenshot or page into the project. | Real material |
| 5-10 | Write the one idea (P2). Pick one reference and one named move. Write a 6-line brief: keep, change, ban. | The one idea |
| 10-20 | Cut the screenshot into pieces or rebuild the key UI. Render 3 stills: opening, climax, end card. Show them. | Stills before motion |
| 20-25 | Director's yes or one note. Lay the beat grid if there is music. | Approval logged |
| 25-40 | Build the motion on one curve. Render a 3 to 8 s proof of the hardest motion. Show it. | The short clip |
| 40-50 | Full render (GPU, or chunks in parallel). Encode. Run the scans: frame count, frame difference, cuts, flash scan, loudness. Open a 2 fps contact sheet. | The scans |
| 50-55 | One fresh critic on the stills and scan output. Fix the top item only. | Disclose the single round |
| 55-60 | Deliver one file named by meaning, with the scope line and NOT CHECKED. | The honest scope line |

What you cut to fit the hour: verification rounds, a second critic, a full sound design pass (use one licensed track and 3 to 5 recorded effects on the biggest moments), 60 fps (render at 30 first), the side-by-side unless it is a remake.

What you never cut: real material, the one idea, stills before motion, the scans, the scope line.

### G3. Speed moves that keep quality

- **Stills mode first.** Render 4 to 7 named frames, not the film.
- **Partial re-render.** Every frame is a pure function of its frame number, so any range can be rendered alone. "Render only the frames from 9.97 s to the end, then encode and mux again."
- **Sound-only changes never touch the picture.** "Raise the dive whoosh 2 dB, rebuild the sound only, then mux again. Don't render the picture." Mux with the picture copied, not re-encoded.
- **Motion blur only where things move fast.** 4 subframes per frame by default, 16 on moving frames, up to 64 on whips around 100 px per frame or more; hard cuts on whole frames with 1 subframe. [RULE OF THUMB, values from past builds]
- **Parallel chunks.** Split a full render into 2 to 4 ranges on one machine (6 worked on a GPU render). One browser process per worker.
- **Fast capture.** Use the browser's fast PNG capture instead of the default screenshot call.
- **Clean before rendering.** Delete the old frames folder; assert the frame count on encode.
- **Check disk first.** Before any subframe render, check free space; average subframes as you go and delete them.
- **A cheap preview before the expensive final.** Render a quick 30 fps preview and measure it (for a fly-over: the camera speed must never dip, the zoom must never reverse) before the 60 fps final.
- **Start from the approved file.** Never from scratch.
- **Reuse proven pieces.** One shared definition of the cursor, the logo, the card.
- **Kill orphan render processes** before every new render.

---

## What you may skip, and how to say it

From `notes/directing-claude.md` T8 and T10:
- The measured scans (frame count, frame difference, cuts, flash scan, loudness) are never skipped. They take seconds.
- A small task (an icon, a copy line, one colour, one file): no critic. Say so.
- The director said "good enough" or waived the round: skip it and log the waiver in `FEEDBACK_LOG.md`.
- A clip that must ship within an hour: one fresh critic on the stills plus the scans; no verification round. Say so in the first line of the report.
- Never skip the critics before the first showing of a new direction.
- Whenever a critic was skipped, the report says so first, before anything else.

The report for a fast clip, in this order:

```text
Skipped: verification round and the second critic (fast delivery). One fresh motion critic ran on the stills.
Checked: frame count 480 = 480; motion_scan PASS (0 frozen runs, 0 jumps); flash_scan 0 outside the odometer cell;
dead_scan PASS; -14.1 LUFS, -1.4 dBTP; 2 fps contact sheet opened.
NOT CHECKED: nobody has watched it at full speed with sound.
Next step: watch the 4 s clip around the sale (f300-f420) and tell me if the sale lands late.
```
