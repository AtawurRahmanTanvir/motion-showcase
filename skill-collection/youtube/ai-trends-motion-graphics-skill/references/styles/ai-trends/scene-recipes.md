# Scene recipes

Each recipe names the example file in `assets/styles/ai-trends/scene-examples/` that implements it. Props are frame offsets inside the scene's Sequence, produced by `timing.ts`.

## Overlays (A-roll stays visible)

| Recipe | Use when | Example |
|---|---|---|
| **Word plates row + punchline stamp** | the presenter lists things then lands a twist ("my face, my voice, the way I move… it's all AI"). Plates appear on each word, red strike-through sweeps across them, red stamp + burst for the twist. | `AllAiOverlay.tsx` |
| **Horizontal ticket** | offers, promo codes, discounts, stats. Icon block · label + value · big counter · dashed perforation · CTA pill, along the bottom; a small context pill above it ("Stick around till the end"). | `CouponOverlay.tsx` |
| **Feature pill row** | "it has a ton of features": a row of pills along the bottom with a context pill + logo above, staggered pop, light sweep, gentle float. | `FeaturesOverlay.tsx` |

## Full-frame cutaways (dark bg, audio continues)

| Recipe | Use when | Example |
|---|---|---|
| **Concept → tool → cost** | introducing a problem with a tool: headline phase, then tool tile + name + qualifier pills, then a data card slides in (counter + filling block grid), then a stamp. Phases are driven by marks; earlier phases blur out or slide aside. | `SeedanceCost.tsx` |
| **Product card** | presenting the solution/method: floating 3D-ish tilted tile on the left (bob + slow rotate + ground shadow), on the right a context pill, BlurText title, subtitle on its spoken word, benefit pills (green burst for "free"). | `NewMethod.tsx` |
| **Step + click-through** | "First, head over to X": "Step N" red pill, headline, a card with the real logo + "Link below this video" + red button; cursor glides and clicks on the word "link", then zoom into the button and white-out into the next scene. | `HeadToDreamFace.tsx` |
| **Screen showcase** | a screen recording in the source: window frame (traffic lights + logo title bar) floating on the light grid bg, slow push-in, label pill on top. Pass `recordingFrom` = where the recording starts in the source so it plays from its beginning even if the scene starts later. | `ScreenShowcase.tsx` |

## Other patterns seen in the reference video (not yet built - build from the lib when needed)

- **Pipeline / process row**: circular icon nodes joined by lines, labels under each, nodes light up and get green check badges one by one, red "✦ AI automates it" pill below. Great for "the whole workflow: research → script → voiceover → edit".
- **A + B = result tree**: two app tiles with "+", connector lines branching down to 2-3 thumbnail cards that pop in with labels (light theme).
- **Fake UI walkthrough**: rebuild a simplified app UI (sidebar, menu, dialog, upload progress bar with red fill + green "installed" pill) and drive a cursor through it, with a handwritten red annotation ("profile menu") and a dark tooltip pill ("← Bottom of the sidebar").
- **Production-time card**: "PRODUCTION TIME" label, big count-up number ("30 days"), grid of red day-blocks filling, red "4+ weeks" pill, then a "NOT ANYMORE" stamp.
- **End word reveal**: single huge word blur-typed on the light bg ("Ready.").

## Composition skeleton

```tsx
<AbsoluteFill style={{ backgroundColor: "#000" }}>
  <OffthreadVideo src={staticFile("v43.mp4")} />
  <Sequence from={T.hook.from} durationInFrames={T.hook.dur}>
    <HookOverlay {...T.hook.marks} duration={T.hook.dur} />
  </Sequence>
  {/* … one Sequence per scene … */}
  <RedFlash at={T.problem.from} />
</AbsoluteFill>
```

## Gotchas met so far

- `PopIn` applies its own `transform`; passing `style={{ transform }}` to it overrides the animation. Wrap an inner div instead.
- A row that grows as items appear re-centres and jumps - lay out all items from the start.
- ffmpeg `fps=1` contact sheets label times slightly off the true frame; for exact checks use `select='eq(n\,F)'`.
- PowerShell `*>` redirection makes a successful render look failed (exit code 4); run through `cmd /c "… > log 2>&1"` and read `%ERRORLEVEL%`, as `scripts/render.ps1` does.
- Whisper can drift ~0.7 s inside long segments; re-anchor to SRT segment starts.
