# Integrating a motion label into a website

Use when embedding the result. Preserve the existing site's content, routes and conversions. The motion should be one confident band in the page, not the start of an unrelated redesign.

## Geometry and art direction

Place the label outside the normal text `max-width` wrapper. Let the section use the containing page width; avoid `100vw` inside layouts where the scrollbar makes it overflow. Remove ornamental rounded frames, inset mats, drop shadows, fake browser chrome and player progress rails unless explicitly requested.

Use the film's real aspect ratio. The generic template defaults to `8 / 3` for a 1920×720 master. Override it when the master differs. Choose the band's height deliberately relative to the surrounding hero; do not make it full-screen simply because it is animated.

Align the film's flat background with the section's surface token. Inspect seams against the actual page, not just a black preview window. The film may change background within a scene, but the surrounding layout should not develop accidental side gutters. Use `object-fit: contain` at the matching ratio. `cover` is acceptable only with verified safe cropping at every target viewport.

Keep navigation, download/purchase actions and meaningful site copy in real HTML. A brand-only film is not a substitute for a semantic page heading or for explaining an unfamiliar product. Avoid duplicate visible slogans when the page already contains them.

## React template

Copy `assets/MotionLabel.tsx` and `assets/motion-label.css` into the existing project. They require React and a CSS-capable build; they do not introduce a UI framework. Use the project's established conventions instead when necessary.

```tsx
<MotionLabel
  src="/media/brand-label.mp4"
  poster="/media/brand-label-poster.jpg"
  brand="MORA"
  description="MORA. A neighborhood bookshop for readers and small gatherings."
  aspectRatio="8 / 3"
  scrollTarget="#books"
  scrollLabel="Explore our books"
  pauseLabel="Pause animation"
  playLabel="Play animation"
/>
<section id="books">{/* existing useful content */}</section>
```

The example copy is fictional. Use the current site's words and localize control labels. `scrollTarget` is optional: omit it when no cue is requested or when the following section is already obvious. A supplied hash must correspond to an existing element; no dead arrows.

Set `--kbl-bg`, `--kbl-ink` and `--kbl-line` in the site's CSS to match its palette. The template keeps the video accessible through a short description, provides a 44px pause/play hit target and uses a stable poster if playback fails. Keep control contrast and focus visibility legible on every film background; a transparent control over varying scenes may need a small solid backing.

## Playback state is user state

The template uses muted, inline, looping playback and a visibility observer. Its policy is:

- Start only when the element is visible, the tab is visible and reduced motion is not requested.
- Pause when offscreen or when the tab is hidden.
- Preserve a manual pause when scrolling away and back. Do not use `canplay` or `IntersectionObserver` to override it.
- Under reduced motion, show the stable poster until the visitor deliberately presses play. A later system preference change may reapply the system preference.
- Catch an autoplay rejection and keep a usable poster/control; do not loop aggressive play attempts.
- On source failure, use the image fallback. A changed source may recover; do not permanently unmount the video ref.

The example is a starting component, not proof of compatibility with a site's SSR, routing or media infrastructure. Adapt without changing these interaction promises. A native HTML/JS version should preserve the same state model rather than simply adding `autoplay` to a `<video>` tag.

## Scroll boundary

A small central downward cue can mark the end of the motion band. Prefer a plain arrow, a short vertical stem and a quiet divider. Use a real anchor. Keep a useful touch target without making the icon visually heavy. Any cue animation should be slow, subtle and disabled for reduced motion. Avoid adding “SCROLL TO DISCOVER / EXPERIENCE THE FUTURE” microcopy.

Account for a sticky header using `scroll-margin-top` on the destination. Do not intercept the link with elaborate scrolling code unless the existing site already does. Do not nest the pause control inside the scroll anchor.

## Mobile and loading

At 360px width, a 1920px source shrinks to 18.75% of its source scale. Check the actual rendered word size. Supporting phrases that look fine on a desktop contact sheet may be unreadable on a phone. Shorten the phrase, recompose onto two lines or make a separate mobile film with the same brand grammar. Avoid CSS distortion or a tall empty box around a panoramic movie.

Reserve space with `aspect-ratio`; supply a poster; keep file names/cache behavior consistent with the project's build. A new render must not leave the browser serving an old immutable asset. Use the framework's public/media path or import pipeline correctly. Never replace a production media file with an incomplete encode.

The template uses metadata preload, which balances loading against autoplay readiness. Verify the site's actual LCP/network behavior rather than declaring it optimized. Do not eagerly download multiple desktop/mobile/video-format alternatives at once without checking resource selection.

## Browser checks

Use available browser tooling and visible page state. At minimum inspect a desktop and narrow viewport, then verify:

1. No horizontal scrollbar, clipping of meaningful copy, layout jump or artificial outer frame.
2. The movie loads and runs at intended speed, without audio or native player chrome.
3. Pause remains paused after leaving/re-entering the viewport; play works by keyboard and touch.
4. Reduced motion starts static; hidden-tab behavior and failed-media poster are usable.
5. The scroll cue reaches the real next section and remains visible against the boundary.
6. Existing calls to action still work; no links or sharing permissions changed as a side effect.

If browser control is unavailable, run the available build/type checks and report the missing interaction checks explicitly. A screenshot does not establish autoplay behavior. Publishing or changing an audience is a separate action governed by the user's task and available tools, not by this skill.
