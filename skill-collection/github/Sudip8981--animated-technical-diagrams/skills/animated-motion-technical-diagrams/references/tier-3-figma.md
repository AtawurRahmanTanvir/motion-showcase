# Tier 3: Figma vector and UI motion

Use for polished, reusable vector diagrams and packet-flow prototypes. Start with native shapes so the workflow does not depend on a particular plugin.

## Build the vector scene

1. Create a 1920 x 1080 frame and a consistent component style. Name layers by their role, such as `Browser`, `API`, `Database`, and `Packet_Request`.
2. Create icons with native shapes or use properly licensed assets. Icon plugins are optional; inspect their permissions and asset terms. Do not assume a plugin named "Flat Icon" is available or free.
3. Draw connection vectors with the Pen tool, including explicit arrowheads. Keep labels separate from moving packets.
4. Place small packet circles at the start of each active edge. Use distinct labels or shapes for responses rather than relying only on color.

## Native prototype fallback

Duplicate the frame into ordered states. Keep corresponding layer names and hierarchy consistent, move the packet to its next waypoint, and connect states in Prototype mode using Smart Animate where supported.

Use intermediate states for bends; position interpolation does not automatically follow an arbitrary Pen vector. Set transition and delay values to fit the storyboard, then preview in presentation view. Capture a clean playback if direct export is not available in the user's setup.

## Motion UI or another motion plugin

The original workflow used a plugin described as **Motion UI**, with **Add Path**, a vector source, and a one-second packet animation. Those exact plugin identity/version, controls, pricing, and export formats were **not independently verified** here.

If the user has a suitable plugin, verify its current documentation, select the vector as a path source if supported, and sequence each packet using the storyboard. Test a single route before building the full scene. Do not guarantee GIF/SVG/CSS export from an unidentified plugin.

## Figma Motion and export

Figma's official documentation currently describes **Figma Motion in open beta**. Where available, select a top-level frame with animated layers, open **Export > Animated**, choose an offered format such as MP4, WebM, GIF, or SVG, configure size/frame rate, and export.

That workflow is for Figma Motion animations, not proof that every ordinary prototype or imported GIF can be exported as a movie. Availability, file permissions, resolution/frame-rate limits, and supported effects can vary. If the Animated tab is absent, check the selected frame and feature availability; fall back to a recorded prototype or another production tool.

SVG and CSS are not MP4. If you hand off vector/code animation, also specify the intended player/runtime and check playback there. Test Lottie effects in the target player if choosing that format.

## Official sources

- [Figma: Smart Animate in prototypes](https://help.figma.com/hc/en-us/articles/360039818874-Create-advanced-animations-with-Smart-animate)
- [Figma: animation export and Figma Motion beta limitations](https://help.figma.com/hc/en-us/articles/41307983648407-Export-animations-from-Figma)

Do not generalize a beta feature or plugin capability to all Figma users.
