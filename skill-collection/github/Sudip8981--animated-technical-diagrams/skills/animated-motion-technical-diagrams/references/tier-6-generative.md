# Tier 6: Optional AI-generated assets and motion

Use to create supporting icons, backgrounds, stylized parts, or illustrative clips. Keep the reviewed diagram and its labels authoritative. Image/video generators can alter connections, text, part counts, geometry, and timing.

## Still-image prompt template

```text
Create a clean supporting visual for a technical explainer about [topic].
Subject: [one component or assembly].
Style: [flat vector-like / restrained isometric / neutral CAD illustration].
Composition: [position, margins, camera angle], consistent lighting.
Background: [solid color suitable for masking, or transparency if supported].
Do not add text, logos, invented connectors, or extra components.
Keep the silhouette clear at small display sizes.
This is an illustrative asset; technical labels will be added separately.
```

Generate components separately if a model cannot preserve the topology of a whole architecture. Requesting transparency does not guarantee an alpha channel; inspect the file.

## Image-to-video prompt template

```text
Use the supplied approved still as the visual reference.
Duration: [seconds]. Camera: [locked / slow pan / controlled dolly].
0-[a] seconds: hold the assembled composition.
[a]-[b] seconds: move only [named part] along [direction].
[b]-[end] seconds: hold the final state.
Preserve component count, shape, spacing, and all unchanged relationships.
Do not invent new arrows, labels, parts, cuts, or connections.
Keep motion smooth and restrained; no flashing or rapid zoom.
```

Tool-supported durations, frame rates, input images, negative prompts, and output rights vary. A prompt is an intention, not a guarantee of frame-exact timing.

## Tool choice and delivery

The original workflow named Nano Banana/OpenArt for still imagery and Hailuo for image-to-video. These remain optional examples of changing offerings, not required dependencies, verified integrations, or endorsements. Verify the current vendor/model, availability, pricing, upload policy, and commercial terms before use.

Do not upload confidential architectures, customer data, private certificates, or proprietary CAD without permission. Do not create fake product interfaces, screenshots, test evidence, or testimonials.

If the model changes a label or topology, reject the clip or replace those elements with deterministic overlays in an editor. Do not "fix" the written architecture to match a hallucinated video.

## Acceptance checklist

- Same components and relationships as the reviewed diagram.
- No malformed labels, invented ports, or arrows pointing backward.
- No intersecting solids or changed part geometry.
- Correct event ordering and readable holds.
- Rights and consent for reference images, assets, and uploads.
- Final exported file reviewed in full; provide a static/captioned alternative.

This tier intentionally makes no vendor-specific capability promises. Use current official vendor documentation for the actual selected service.
