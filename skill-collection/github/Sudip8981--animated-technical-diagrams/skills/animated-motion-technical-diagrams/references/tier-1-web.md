# Tier 1: Zero-code and web workflows

Use for a fast architecture explainer with editable components and readable directional flow. Build a correct static diagram first. Menus and export options vary across hosted, desktop, and embedded editions.

## Draw.io + Mermaid or PlantUML

1. Create a blank diagram. Use a left-to-right layout for a short request path; use lanes for responsibility boundaries.
2. In the current documented editor, choose **Arrange > Insert > Mermaid**, paste the Mermaid block, and insert as **Diagram** for editable shapes/connectors. **Image** produces a single SVG instead. Older editions may place Mermaid under **Advanced**.
3. PlantUML is separately documented under **Arrange > Insert > Advanced > PlantUML**. Check availability in your edition. A rendered container/image may not expose individual editable connectors; redraw connectors if needed.
4. Name every node and connector. Keep responses visually distinct from requests. Use rounded bends and line jumps only to clarify crossings; avoid arrows that appear to terminate at unrelated nodes.
5. Select editable connectors and enable **Flow Animation** in the **Style** panel. This animates dashes along an edge; it does not automatically implement the storyboard's staged causal sequence. Use **Properties** to tune flow direction/duration where available.
6. To show one step at a time, use explicit page/layer states or stage the capture manually. Record the selected steps in storyboard order instead of animating every edge simultaneously.
7. Save the editable diagram. Current documentation describes animated connector SVG export and an animated GIF option. Check the actual exported file in its destination viewer; SVG animation support is platform-dependent. A static PNG loses motion.
8. For MP4, screen-record a clean preview or use another animation tool. HTML export uses the draw.io viewer and may require internet access; HTML is not a self-contained video.

**Preview check:** a packet must travel toward the arrowhead. Verify request and response labels remain legible at the final display size. Re-editing Mermaid source can regenerate layout and overwrite manual geometry, so finalize the model before extensive repositioning.

## Flowyboard alternative

Preserve the same nodes, edges, and step numbers when recreating the scene in Flowyboard. Use licensed transparent PNG/SVG component icons, restrained glowing borders, moving dashed/dotted arrows, and a short title if supported. Keep effects subordinate to the explanation.

The original recipe's exact Flowyboard product version, glowing-border controls, gradient-title controls, and direct MP4/GIF export were **not independently verified** for this publication. Do not confuse similarly named products with Flowyboard or promise those capabilities. Verify the actual product, permissions, and export options first. If export is unavailable, screen-record a preview or build the animation in a documented alternative. Optional camera emphasis can be added in a video editor such as DaVinci Resolve after a real recording exists.

## Canva alternative

Canva documents **Quick Flow** as a layout aid: add a shape, right-click, choose **Enable Quick Flow**, and use the surrounding arrows to add connected shapes. It helps construct the diagram; it is **not evidence of automatically animated data-flow connectors**.

Build the static flow, then use animation controls available in your edition or duplicate pages for staged reveals. Preview and check supported download formats before specifying an export. Do not equate adding a connector with animating a packet along its path.

## Lucidchart alternative

Use swimlanes for cross-team handoffs or the appropriate BPMN/UML notation for formal process explanations. Label participants, triggers, decisions, and outcomes before adding visual effects.

Treat data linking, conditional formatting, live status indicators, and export options as plan/integration-dependent. Verify against the current product help and the user's workspace before promising them. A data-linked status visualization is not automatically a time-based animation.

## Official sources

- [Draw.io: Mermaid import and editing](https://www.drawio.com/docs/manual/mermaid/)
- [Draw.io: code-based diagrams and PlantUML](https://www.drawio.com/docs/tutorials/diagrams-from-code/)
- [Draw.io: animate connectors](https://www.drawio.com/docs/manual/connectors/connector-animate/)
- [Draw.io: HTML export and viewer requirements](https://www.drawio.com/docs/manual/export/export-to-html/)
- [Canva: Quick Flow](https://www.canva.com/help/create-flowcharts-quick-flow/)

These sources support the named features, not a claim that this repository tested every application or edition.
