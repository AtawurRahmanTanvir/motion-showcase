---
name: 46-motion-skill
description: The method, measured numbers, engines and checks for making studio-grade motion video in code with Claude Code, never AI slop. Use it for ANY motion or video work, from a beginner's first clip to a frame-locked remake: a launch film, product promo, teaser, ad, brand film, sting, demo video, a 1:1 remake of a reference video (with a side-by-side), a landing-page 3D fly-over, a screenshot or dashboard brought to life, a count-up or chart animation, kinetic type, a logo animation, or sound design and music for a video. Also use it when someone says "make a video", "animate this", "make this move", "remake this video", "make it look premium", or asks why their motion looks cheap, floaty, choppy or AI-made. Code-rendered (seek(F) HTML or WebGL -> Playwright -> ffmpeg), with measured easing, beat grids, motion blur, gates and critic agents. Sister of 46-design-skill.
---

# 46 Motion Skill

This skill turns Claude Code into a careful motion designer. It is a method plus the numbers behind it: every curve, duration and loudness target here was measured from real films or learned from a real rejection, and each one is labelled MEASURED or RULE OF THUMB. It ships three render engines, the scripts that check a film by numbers, and installable critic agents.

It has no house style. It makes your film match the quality of a real reference, with your real product, your words and your brand.

## Step 1. Ask what they want to make, then open the playbook

Ask one short question if the request does not already say it. Then read the playbook for that job before writing any code, and say which files you read.

| They want | Open | What they will get |
|---|---|---|
| A launch film, promo, teaser or brand film, with no video to copy | `playbooks/launch-film.md` | A 12 to 30 s film on one idea, real screens, stills approved first, cuts on the beat |
| To remake a video they love, frame for frame, with their own brand | `playbooks/remake.md` | The remake, a side-by-side and a stacked sync check, every remaining difference listed |
| A 3D fly-over of their landing page | `playbooks/landing-flyover.md` | A 14.5 s film: glide down the real page, rise, dive, land the hero under a title |
| A screenshot or dashboard brought to life | `playbooks/screenshot-to-motion.md` | A 3 to 8 s clip: count-up, 3D glide, exploded view or build-in; at rest it is the real screen |
| Music, effects, voice or a mix for a video | `playbooks/sound-design.md` | A music-led mix at -14 LUFS, checked by numbers, with a sources file |
| Anything above, today, in under an hour | `playbooks/fast-delivery.md` | The fastest path that still keeps real material, stills, scans and an honest report |

First time on this machine: `setup.md` (Node, Python, Playwright with Chromium, ffmpeg; about 10 minutes). `$SKILL` in every command is this skill's folder, usually `~/.claude/skills/46-motion-skill`. Every command runs from the film's own folder.

Keep these open while you build:
- `notes/craft.md`: every motion rule with its number (easing, camera, blur, stagger, text, counters, UI, transitions, holds, texture, story).
- `notes/design-basics.md`: hierarchy, contrast, spacing, type, composition, colour for a video frame.
- `notes/directing-claude.md`: the order of work, how to turn adjectives into decisions, notes, approvals, honest reporting.
- `notes/critics.md` and `agents/`: the review agents and when to run them.
- `notes/corrections.md`: every failure and the rule it created. Read it before every critic round.
- `notes/issues-log.md`: verified bug fixes. Read it before you debug.
- `notes/glossary.md`: every term in plain English.
- `prompts/`: paste-ready prompts in six blocks (`<inputs> <direction> <structure> <build> <gotchas> <start>`).
- `engines/*/README.md` and `tools/README.md`: the code reference.

## Step 2. The hard gates (each one cost a rejected film)

1. **One idea.** Before any code, write "This film's idea is ___" in one sentence: a concept, not a feature list. If you cannot, stop and ask.
2. **Measure, don't describe.** The model invents average motion and copies measured motion well. Even an original film picks 2 to 4 references and measures them. A remake measures every moving thing per frame from a copy at 1080p or better.
3. **Real material only.** Rebuild the real product screens from screenshots or HTML; official logo files; real copy; sourced numbers or numbers flagged as illustrative. Never invent UI, stats, logos, quotes or faces. If a screen is missing, ask for it.
4. **Learn from a reference, never copy its decorations or its subject.** Take its idea, camera, motion and level of quality. Every element on screen comes from the product, the page, the brand or a stated reason. Copy frame by frame only when told "copy frame by frame", and then rewrite every word.
5. **Stills first.** Render 3 key frames at full resolution (opening, climax, end card) next to their reference frames and ask: is ours at least as expensive, frame against frame? Only an approved look gets animated. Motion cannot save an ugly frame.
6. **Storyboard on the beat grid, as pictures.** Music first, beat grid as a formula and a frame table, then key frames rendered on it. Cuts 0 to 2 frames before a beat; the drop on the biggest moment.
7. **Validators before every render.** One bad measured value is one visible glitch. `tools/validate_tracks.py` (the renderer refuses to run while it fails), then on the encoded MP4: `tools/motion_scan.py`, `tools/flash_scan.py`, `tools/dead_scan.py`, every cut checked on its frame plus and minus 1, frame count equal to rendered count, loudness measured on the file.
8. **Critics before anything is shown.** Fresh agents that did not build it (`agents/motion-critic.md`, `agents/creative-critic.md`), default stance reject, anchored to named references, judging "is anything broken?" and "is it good?" separately. If a critic was skipped, say so first.
9. **Short clips to a person, early.** Claude cannot watch motion or hear sound, and neither can a critic. Show 3 to 8 s clips that contain the hardest motion. Never send the quietest 5 seconds.
10. **Honest scope.** Never say done, fixed, smooth or matches about something you did not open, run or measure this session. Label claims TESTED, MEASURED, DOCS, GUESS or NOT CHECKED. Every report ends with what nobody has checked yet, usually "nobody has watched it at full speed with sound".
11. **Ask before spending money or making anything public.** Generated audio and paid APIs: state the cost, get a yes. The scripts that call paid APIs stay in dry-run mode until `--yes`.

## The banned list

Motion: ease-in-out on arrivals, linear UI moves, floaty slow fades, crossfades between shots, everything moving on one frame, bouncy springs on product UI, frozen frames (except one planned end hold), a camera parked on a hold, glitches anywhere but on a real cut, flashes longer than 1 frame, formula-smoothed measured motion, stacked copies on fast moves (too few subframes).

Look: invented product UI, grey skeleton cards, post cards without real profile pictures, fake stats or logos, stock footage unrelated to the story, a background world unrelated to the story, a centred card on a flat mat in every shot, decorative particles, glows, sparkles and giant blurred blobs, purple, indigo and violet unless the brand owns them, rainbow gradients, the accent colour everywhere, worm-wiggle chart lines, hand-modelled 3D props pretending to be real objects, a feature tour instead of an idea.

Sound: music or effects synthesised in code, a click on every moving element, a constant noise or hiss bed, a climax that is not the loudest moment, a mix that was never measured.

Truth: real public figures (use invented personas such as Marlow Reeve or Priya Nair), customer data, the reference's words, footage, music or logos in anything you deliver, numbers that contradict the words or the picture, sending a client anything the director has not approved.

## How the skill grows

Claude forgets everything when a session ends; these files are the memory.
- Every correction the director makes becomes a row in `notes/corrections.md`: what was caught, why it happened, the rule now.
- Every verified bug fix goes into `notes/issues-log.md` as symptom, cause, fix at file and line. Unverified fixes are not logged.
- A rule that a newer build proves wrong is moved to "Rules that were withdrawn or corrected" in `notes/corrections.md`, never left standing.
- Inside a project, standing notes go into `TASTE.md` and every note into `FEEDBACK_LOG.md` (`notes/directing-claude.md` D10 and D11).
