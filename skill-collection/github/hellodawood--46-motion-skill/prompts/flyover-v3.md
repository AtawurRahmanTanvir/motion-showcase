# Prompt: landing-page fly-over (version 3, generalised)

A 14.5 s 3D film of a real landing page: one camera glides down the page while real pieces lift off it, climbs until the whole page is in view, then drops onto the hero, which becomes a card under a two-line title. The sound is music-led. Every number in it, and the failure behind each gotcha, is explained in `playbooks/landing-flyover.md`.

Use it on your own page, or a page you have permission to use.

Paste this into Claude Code running on your own computer, in an empty folder. It asks for your inputs, captures your page, stops twice for your OK (the cut-out pieces, then seven stills), renders the picture, builds the sound and puts them together.

**Status.** Every part of this prompt ran in a real build: the capture, camera, focus, lifts, rise, dive and title on Sites A to D; the version 3 sound on Site D. The prompt as one piece has not been run end to end from a blank session: NOT CHECKED. Rendering starts Chromium on your GPU; approve it if Claude Code says it must run outside its sandbox.

```text
<inputs>
Before you build anything, ask me these in one message, each with the default shown:
1. The landing page: a link, or an HTML file in this folder.
2. The brand name as it should read on the end card.
3. The logo mark alone, without the wordmark: an SVG or PNG I put in this folder (default: take it from the page header).
4. The closing title in two parts: a plain statement, then a short tail set in italics. It must say something my hero headline does not.
5. Should the page's own product videos play inside their cards? (default: yes, when there are any)
6. Which sections to leave out (default: pricing, FAQ, newsletter sign-up, and any section with no product in it).
7. The one signature sound for the overhead moment (default: a shutter sound for a product that records or captures the screen, otherwise one soft click).
8. A music track and its licence, if I have one (default: you find or make one, see Sound in <build>).
When you have looked at the page, list the pieces you plan to lift and let me change that list before you capture anything.
</inputs>

<direction>
The film: 14.5 s, 1440 x 1152, 60 fps. One unbroken camera move over my real landing page, with music and a handful of designed sounds.
The set: my page rests on a pale studio floor, #F9FBFB at the centre shading to #F2F3F6 at the corners. The page has 24 px rounded corners and a broad, soft shadow.
The move: the camera begins low over the hero and travels toward the footer at an even pace while it keeps looking back up the page. Then it rises until the whole page lies below it as one long strip, drops onto the hero, and the hero settles as a card beneath a two-line title.
Focus: very shallow. Anything closer to the lens than the subject dissolves into blur; anything further away softens only a little.
Pieces: as the camera passes, real parts of my page come up off it (photos, chips, cards, the testimonial), rise toward the lens and tip up to face it, each casting a soft shadow on the page. Product videos keep running inside their cards, so the viewer sees the product at work.
Logo tiles: at the start, four small tiles carrying my logo peel up next to the hero button and leave the frame past its top corners. Three of them are pinned to the page around the hero, so they return in the overhead view and end up resting on the end card.
Type: the statement in Geist 500, the italic tail in Instrument Serif.
Real material only: everything on screen is taken from my page or my brand. Add nothing for decoration.
Never: a cut or a crossfade; the glide stopping, slowing or surging; the camera turning, swinging sideways, or a zoom that pushes in and then pulls out; glow effects; large blurred blobs or tiles drifting close to the lens; any words laid on the picture before the title appears; a hiss or noise bed under the sound; a click or tick for each moving element.
</direction>

<structure>
Five phases, the same on every page. Keep their times exactly:
- 0.00 to 8.20 s: the glide
- 7.75 to 9.25 s: the rise (it overlaps the end of the glide)
- 9.25 to 9.47 s: the overhead
- 9.47 to 9.97 s: the dive
- 9.97 to 14.50 s: the end card and title
The lift times below fit a typical page. Move each one to where my real pieces sit. Where my page has nothing to match (side icons, a testimonial, a card grid, a hero video), drop that move and tell me which ones you dropped.
Moment by moment:
- 0.00 s: the camera sits 56 degrees from straight down, 1,360 px from the point it aims at, aimed at the upper half of the hero. The hero product is sharp and its video is already running. Four 32 px logo tiles wait beside the button.
- 0.00 to 0.60 s: the glide starts from rest and eases up to half speed.
- 0.10 to 1.35 s: the button comes up 34 px. The tiles peel off, grow to between 90 and 150 px and hover beyond the two upper corners of the page. The chips under the hero come up 70 px and tip back 30 degrees.
- 1.25 to 1.60 s: the glide doubles to full speed while the hero drops behind.
- 1.45 to 2.75 s: the next section's two icons climb about 200 px, tip to 54 degrees and leave past the left and right edges near 2.4 s.
- During the glide: each section's main card or video comes up 100 to 120 px and tips to 46 degrees while it crosses the frame; its tags come up 30 px; card grids lift two at a time.
- 3.00 to 7.30 s: every remaining section goes by at that same even speed, in focus where it crosses the frame's centre, softer underneath.
- 5.45 to 6.30 s: the testimonial climbs from 22 px to 112 px, tips to 30 degrees and shows a 34 px white edge.
- 7.30 to 8.20 s: the glide slows down as the footer comes in.
- 7.75 to 9.25 s: the rise. The zoom-out runs at an even log rate; the tilt flattens between 8.15 and 8.95 s; the bottom of the page comes to rest 42 px above the bottom of the frame.
- 9.25 to 9.47 s: the overhead. The full page, centred, as a single long strip, drifting 3.5 % closer.
- 9.47 to 9.97 s: the dive. While the page grows, its upper edge stays locked to the top of the frame; everything under the hero fades away; then that top edge drops to y 283 and the hero lands as a card 1,018 px wide with 38 px corners and a soft shadow, its video still running. Three sharp logo tiles sit at its corners, and nothing else.
- 10.02 s: a white pill holding the logo and brand name (21 px) appears at y 44.
- 10.12 s: title line 1 at 74 px, a new word every 0.06 s.
- 10.36 s: the italic tail at 82 px in grey #8B8B92, a new word every 0.05 s. Each word comes up 16 px out of a 12 px blur over 0.34 s.
- 10.60 to 14.50 s: the hold. The card moves 2 % closer; the tiles drift by a few px.
</structure>

<build>
Capture
1. Load my page in headless Chromium through Playwright at 1440 x 900, device scale 2. Scroll to the bottom and back once, so lazy images load and scroll-triggered animations finish.
2. Tag each piece that will lift with a data-layer attribute: the hero button, chips, product mockups, feature photos, cards, the testimonial.
3. Save three things: the full page with the tagged pieces hidden; each piece on its own on a transparent background with a 28 px margin; and a JSON file holding each piece's position on the page.
4. For each product video: pause the page's own player, step through it at 30 steps per second of video and screenshot every step inside its card, so the film can play it.
Film page
5. One WebGL2 page, 1440 x 1152. A function seek(t) draws the frame for time t from scratch. Nothing may depend on timers or CSS transitions, and video frames are picked by t.
6. The page is one textured rectangle lying on the floor; each piece is its own textured rectangle at its own height. Draw them lowest first, without a depth buffer.
7. Generate mipmaps and switch on 16x anisotropic filtering for every texture. Without both, small far-off text shimmers.
Camera
8. Drive the glide from a single speed curve, and add it up over time to get the page position. Never key positions every half second: keys make the glide stop and surge.
9. Lens and pose: focal length 1,880 px, tilt 56 degrees, distance easing out from 1,360 px to 1,700 px and never coming back in, no turning.
10. Speed, measured against cruise (the full glide speed): 0 at 0 s; 0.5 at 0.6 s, held until 1.25 s; 1.0 at 1.6 s, held until 7.3 s; then down to 0.12 at 8.3 s. Set cruise from my page so the look point (the page point under the centre of the frame) reaches the top of my footer at 8.0 s. On a 9,160 px page that came to about 1,090 page px per second.
11. Lift windows: a section starts lifting when the look point is 1,100 to 1,250 px above it and is fully up when the look point is 300 to 350 px above it.
Focus
12. Depth of field for every pixel. For a pixel at depth d with the focus at distance F: in front of the focus (d < F) the blur radius is 75 (F - d) / d; behind it (d > F) it is 6 (d - F) / d. Never more than 120 px. Take 40 samples spread on a golden-angle spiral, and sample from the mipmap level whose size suits the radius. The focus tracks the piece passing through the frame's centre.
Lifts and shadows
13. A lifting piece turns about its horizontal centre line, its top edge coming toward the lens.
14. Each piece drops a shadow on whatever lies under it: its own silhouette filled with #1A2133, shifted by (0.10 z, 4 + 0.36 z) px, blurred by 7 + 0.5 z px, at 26 % opacity, where z is the piece's height above the page.
Rise and dive
15. Rise: zoom out on a log scale with a trapezoid speed profile, speeding up from 7.75 to 8.35 s, steady from 8.35 to 8.95 s, slowing to zero at 9.25 s. Between 8.0 and 8.5 s, blend from the glide camera to a camera that keeps the page's bottom edge on that 42 px line.
16. Dive: zoom on a log scale with a quadratic ease-in-out, and work out where the camera aims from the top edge you keep fixed. A rounded-rectangle mask closes in from page size down to the hero's outline while its corner radius grows from 24 to 38 px.
Render
17. Render on the real graphics chip through Playwright: --use-angle=metal on a Mac or --use-angle=d3d11 on Windows, plus --enable-gpu and --ignore-gpu-blocklist. 60 fps, with 16 subframes spread over 0.7 of each frame for motion blur. Split the frames over 3 or 4 render processes. Encode to H.264 MP4.
Sound
18. The music carries the film; designed effects mark a few moments. At most 8 effects in the whole film, never one per element.
19. Music: about 15 s, minimal, a soft pulse and a warm low end, no vocals, 110 to 124 BPM. Choose its tempo and start offset so a downbeat falls exactly on the landing at 9.97 s. It builds through the rise, drops almost to silence for the overhead, and the full groove comes back on the landing. With my track, fit it the same way: trim it, and never stretch its timing by more than 3 %. Without one: if I give you an ElevenLabs key, generate it from a composition plan with exact section lengths and tell me the credit cost before you spend anything; if not, pick a free licensed track and write its link and licence in audio/SOURCES.md.
20. Effects, each made for its moment (ElevenLabs when I gave a key, otherwise the closest free licensed sound, softened):
    0.15 s: one soft, airy lift as the tiles peel off (one sound, not four)
    about 2.4 s: one wide swoosh as the two icons leave, panned left, then right
    the testimonial settling: one warm, soft tap
    8.66 s: the rise; the music's build does the work, add only a quiet layer of air
    9.30 s: the overhead; my one signature sound
    9.84 s: the dive; a short, dark whoosh
    9.97 s: the landing; a deep, soft impact with a long tail, on the downbeat
    10.12 s: the title; one soft chime under line 1, nothing for each word
21. Every effect is soft and warm: weight in the low mids, nothing sharp above 8 kHz, no plastic interface clicks. Time each one from the film's own timeline: a whoosh's loudest point sits on its moment, a hit's first attack sits on its moment. Pan each to where its element is in the frame. The landing is the loudest moment, at least 3 dB above every other effect.
22. Mix: duck the music 4 dB under the dive and the landing and bring it back over 0.6 s. Effects and music share one soft, dark reverb of about 1.6 s. Master to -14 LUFS integrated with the true peak at -1 dBTP, a low cut at 35 Hz, a gentle high shelf down above 12 kHz, and a 1.2 s fade at the end. The first 0.4 s stays quiet; never open on a hit.
</build>

<gotchas>
- If this session cannot execute code on my machine, say so first: it can show a live preview, but the MP4 needs Claude Code.
- If the 46 Motion Skill is installed (~/.claude/skills/46-motion-skill), use engines/flyover and follow playbooks/landing-flyover.md instead of writing these files. If it is not, write capture.mjs, cam.js, film.html, render.mjs and a sound script in the film folder, and render on the real GPU as in step 17.
- Transparency shows what is underneath. A phone or card that fades out reveals the layers below it, so fade it toward the haze colour first and make it transparent only in its last frames.
- Keep most lifts small, 20 to 40 px. Lock the page before you time anything: when one section's height changes, everything after it moves.
- A logo tile near the lens turns into a large blurred blob. Only the opening tiles beside the button may pass soft at the top corners, and only in the first 2.6 s. After that, keep every tile far from the camera.
- Before any screenshot, take cookie banners, chat bubbles and pop-ups out of the page (remove them; never click accept or decline), and make sure a sticky header shows once, at the top.
- Pause or seek every video on the page before the full-page screenshot, or it catches a random frame.
- Some video players show a security error to a default headless browser. Use a normal desktop Chrome user agent and hide the automation flag. Never put an error panel in the film: find the real player and record it from inside, retrying with a reload. Do not hide every iframe, because video players live in them.
- If my sections are sized to the window height (a heading moves when the window gets taller), capture by scrolling a 1440 x 900 window and stitching the strips, not with one full-page screenshot.
- If my cards animate, freeze the page's clock, record them at 30 frames per second and play them inside their cards.
- The first frame is the thumbnail: make it bright, and make it show my product.
- If a lifted piece covers my page's own words, lift it less or later. My copy beats these heights.
- Every lift is flat again by 9.25 s, so the overhead is sharp.
- On the end card, keep the tiles outside the hero card's corners, never over my logo or my main button, and put the focus on the tiles' plane so my logo stays sharp.
- If the trimmed page is short and cruise comes out well under about 1,090 page px per second, tell me before you build on it.
- Check the motion before the final render: render a 30 fps preview and read it with optical flow (a measure of how far each part of the picture moved between frames). During the glide, page speed may not fall at any point, and the camera may only pull back, never push in.
- You cannot hear the mix. Plot its loudness against the cue times and check: every effect on its moment, the landing on a downbeat and loudest of all, -14 LUFS integrated, no hiss, no click for each element. Then tell me it is ready for me to listen. I judge the sound.
- If a render process dies, list the missing frames, render only those in small batches, and check that every frame is newer than your last code change.
</gotchas>

<start>
Make a folder called landing-film/, then put the questions in <inputs> to me. After that, capture my page. Show me the full-page screenshot and a sheet of every cut-out piece on bright magenta, then wait for my OK. Build the film. Show me stills at these seven times, side by side: 0, 1.6, 2.5, 5, 6.5, 9.3, 11 s. Wait for my OK before rendering. Render the picture first, then make the sound, then put the two together.
</start>
```

**Where this prompt comes from.** The six-part format (inputs, direction, structure, build, gotchas, start), the shape of the film and its starting numbers come from a free prompt another creator posted publicly on X: [the original post](https://x.com/twoclipping/status/2110329502676951367). That post grants no licence, so it is linked here, not reproduced. The prompt above is written from scratch in our own words and order.

- **From that post:** the 14.5 s length, 1440 × 1152 at 60 fps, the floor colours, the 24 px page corners, the five phase times, the 1,880 px focal length, the 56 degree tilt and the 1,360 to 1,700 px distance, the speed shares, the depth-of-field factors (75 and 6, capped at 120 px, 40 golden-angle samples), the shadow formula, mipmaps with 16x anisotropic filtering, 16 subframes over 0.7 of a frame, the end-card layout (y 283, 1,018 px wide, 38 px corners, the pill at y 44) and the title type (Geist 500 at 74 px, Instrument Serif at 82 px in #8B8B92, a word every 0.06 and 0.05 s).
- **Added or changed by our builds** (Sites A to D, Part A of `playbooks/landing-flyover.md`, each number labelled there): cruise worked out from the page's own length (MEASURED: about 1,090 page px/s on a 9,160 px page), lift windows tied to the look point, three logo tiles pinned for the overhead and the end card, the 2.6 s limit on tiles near the lens, every capture fix (user agent, cookie banners, window-height pages, animated cards, iframes, video seeking), the render split and retry, the camera and focus checks, and all of the sound design (version 3).
