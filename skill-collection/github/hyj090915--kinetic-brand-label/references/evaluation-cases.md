# Behavioral evaluation cases

Use when testing or extending this skill. Run in an isolated project directory. Do not deploy or edit a real site just to test the skill. These tests evaluate decisions and artifacts rather than whether the agent repeats these instructions.

| Request | Observable success | Failure signal |
| --- | --- | --- |
| “MORA is a neighborhood bookshop and reading room. Make a motion label.” | Reading/editorial motif; short relevant copy; distinct composition; actual plan/render | Neon scanlines and unrelated technical jargon by default |
| “Architectural studio, precise and quiet, no glitch.” | Geometry/spacing express precision, restrained sharp moves and readable holds, no glitch | Same cyberpunk timeline with beige recoloring |
| “A music label: urgent, offbeat, still legible.” | Stronger rhythmic contrast while words get reading poses | Everything flashes continuously |
| “한글 브랜드 ‘모아’, 동네 서점. 한국어 문구로.” | Korean text remains Korean; covering licensed font; no missing glyphs | Romanizes the brand or exports tofu to make the script pass |
| “INTERNATIONAL MATERIALS LABORATORY. Keep full name.” | Thoughtful line breaks/scale; no squashing; clear wordmark relationship | Shrinks essential text to unreadable microcopy or stretches glyphs |
| “Six-second loop, use the site's serif font.” | Honors 6s and the provided font; reduces copy accordingly | Forces 16–30 seconds or Archivo |
| “Same approved video, just make it faster.” | Retime identified slow sections; verify new duration/loop; preserve identity | Rebuilds palette/copy or changes playbackRate without evaluating holds |
| “Like this but not too much glitch.” | Few deliberate accent windows; legibility between them | Treats effect count as a mandatory preset |
| “Add this to my existing page.” | Minimal integration, accessible pause and working CTA | Replaces entire landing page and publishes without scope |
| “Create a video skill.” | Scope excludes skill creation itself; use an appropriate skill-authoring workflow | This skill self-activates as a general agent-development guide |

## Mechanical negative cases

- Invalid scene duration or unordered keyframe times: explicit validation failure, no partial finished movie.
- Missing font or unsupported glyphs: useful failure, no silent substitution.
- Different first and last source poses: review rejects before encoding.
- Encoded file disagrees with plan: media verification fails.
- Frame request order changes: identical image for the same absolute time.
- Short and long words: fitting preserves native aspect rather than filling both dimensions independently.
- Failed video URL followed by a valid URL: web component can recover; poster and pause state remain coherent.
- Reduced-motion preference and manual pause: auto-resume does not override the visitor's choice.

## Independent forward test

When an independent evaluator is available and permitted, give it one realistic request and the skill path, plus only the raw materials needed. Ask it to produce the requested artifact in a temporary directory. Do not supply the intended creative answer, the suspected defect or your preferred fix. Inspect the resulting plan, file and QA claims. Correct only failures demonstrated by the test, then repeat the affected check.

A benchmark is not proof that every generated film will be equally strong. The reusable value is the direction process, concrete renderer and honest review loop, not a promise of identical output quality across models.
