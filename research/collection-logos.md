# Logo / Icon Collection — Report

Collected 2026-12-03 (owner's explicit go-ahead to ignore the clone security flag, same as the 2026-12-02 skill install). All files copied into `~/workspace/motion_lab/assets/logos/`; source repos remain in `~/workspace/motion_lab/repos/`. Nothing deleted — deduplication is a later phase (notably: `assets/icons/` already holds 3,478 simple-icons SVGs from Track E, and Iconify's JSON sets overlap lucide/heroicons/simple-icons — all to be reconciled in the dedupe phase).

## Per-source results

| Source | assets/logos/ folder | Files | Format | Size | License |
|---|---|---|---|---|---|
| glincker/thesvg | `thesvg/` | 15,055 | SVG — 8,081 brand folders under `public/icons/`, several variants per brand (default/mono/color etc.) | 73 MB | MIT for the repo content; the brand logos themselves remain their owners' trademarks. (Repo's own UI-icon set and website graphics carry separate licences — those were not copied.) |
| simple-icons/simple-icons | `simple-icons/` | 3,477 | SVG (flat, one per brand, from `icons/`) | 15 MB | CC0 1.0 Universal |
| gilbarbara/logos | `gilbarbara-logos/` | 2,098 | 2,097 SVG + `logos.json` index | 22 MB | CC0 1.0 Universal |
| iconify/icon-sets | `iconify/` | 295 | JSON — 294 per-collection data files + `collections.json` index | 761 MB | Each icon set keeps its own licence (MIT / Apache / OFL / CC-BY etc.), recorded per set inside `collections.json`. The set data compiles **289 collections with 590,165 icons** in total. JSON is the raw Iconify format — any icon can be rendered to SVG on demand in the Remotion pipeline. |
| **EXTRA** lipis/flag-icons | `flag-icons/` | 542 | SVG — every country/territory flag in 1x1 and 4x3 variants | 5.3 MB | MIT |

## Totals

- **assets/logos/: 21,467 files, 875 MB**
- Directly usable SVG files: 21,171 (thesvg 15,055 + simple-icons 3,477 + gilbarbara 2,097 + flag-icons 542)
- Plus 590,165 icons available as Iconify JSON (renderable to SVG when needed)
- Repos cloned this round: `repos/icon-sets` (918 MB, shallow) and `repos/flag-icons` (nested .git removed, consistent with the library clean-up)

## Extra collection (gap-fill, max 2 allowed — 1 used)

- **lipis/flag-icons** — the canonical free flag set; flags were clearly missing from the library (lucide/heroicons have none, and country flags recur constantly in data/news-style motion videos). No second extra was needed: Iconify's 289 sets already cover the other major open icon families.

## Notes for the dedupe phase

- simple-icons now exists in three places: `repos/simple-icons`, `assets/logos/simple-icons/` (this round) and the earlier `assets/icons/` extraction (3,478 SVGs).
- Iconify JSON includes lucide, heroicons and simple-icons as sets — overlap with the standalone SVG folders is expected and intentional at this stage; the dedupe phase decides the single canonical copy per the owner's keep-the-better rule.
