# GLB Conversion — Final Report

Owner's decision: every non-GLB 3D model in the Motion Lab library converted to
GLB with Blender, so the whole models library is one format, directly loadable
in Remotion / three.js. Successful conversions -> original removed ("keep the
better one" rule). Failures -> original kept.

## Headline numbers

| | |
|---|---|
| Files attempted | **8,995** |
| Converted OK | **8,808** (98.6% of all files incl. skips: 8,867/8,995) |
| Skipped (valid GLB already beside source) | 59 |
| Failed (originals kept) | **128** |
| Originals deleted (only after strict GLB verification) | **8,867** |
| Orphan .mtl files removed | 3,246 |
| GLB files in library now | **14,325 — all strict-valid, 0 invalid** |
| Models dir size | 12 GB -> 13 GB (see note) |

Size note: deleting the originals removed 2.09 GB, but the 8,812 newly created
GLBs add ~3.1 GB (GLB carries embedded buffers; many source files were tiny
ASCII text formats). Net effect ≈ +1 GB for a fully uniform, load-ready library.

## Per-format results

| Format | Total | OK | Skip | Fail | Notes |
|---|---|---|---|---|---|
| FBX | 3,683 | 3,659 | 7 | 17 | 834 were ASCII FBX (see below); 17 files contain no mesh |
| OBJ | 3,222 | 3,206 | 16 | 0 | — |
| STL | 1,021 | 1,019 | 2 | 0 | — |
| DAE | 855 | 730 | 14 | 111 | Blender Collada importer parse errors |
| Blend | 214 | 194 | 20 | 0 | — |

## The ASCII FBX problem (and fix)

Blender's FBX importer **cannot read ASCII FBX at all** — 834 of the FBX files
(Kenney nature/space/furniture kits, kenney-extra, retro3d) are ASCII format and
all failed in Blender with "ASCII FBX files are not supported". They were swept
afterwards with **FBX2glTF 0.9.7** (Meta's standalone converter, kept at
`tools/FBX2glTF`): **834/834 converted successfully**, each output strictly
verified before being accepted.

## Failures (128 files — originals preserved)

1. **111 DAE — "Parsing errors in Document"**: Blender's built-in Collada
   importer rejects these files (mostly retro3d-assets). No other converter was
   available on this machine; the .dae originals remain in place.
2. **17 FBX — "no mesh objects after import"**: the files contain no mesh
   geometry (empty/helper files). Originals remain.

In collision cases (same model shipped in several formats in one folder, 41
groups in retro3d-assets), formats were processed in priority order
FBX > Blend > DAE > OBJ > STL; the first success created the GLB and the
sibling originals were then removed as duplicates of an already-GLB model —
exactly the owner's dedupe rule.

## Verification

- Every GLB relied on for a deletion passed **strict verification**: 'glTF'
  magic + header-declared total length == actual file size. Zero GLBs failed
  this check.
- Final sweep of the whole `assets/models/` tree: **14,325 GLB, all valid**.
- Spot check: 3 converted GLBs re-imported into Blender — real geometry
  confirmed (meshes + vertices present).
- Remaining non-GLB model files in the tree: exactly the 128 failures above.

## Method / resumability

- `research/conversion-list.txt` — the full 8,995-file work list.
- `tools/convert_to_glb.py` — one Blender process per half-list; per file:
  clear scene -> import by format -> export GLB beside source -> append result
  to the log immediately. Skip rule (valid sibling GLB) makes any re-run safe.
- `tools/sweep_ascii_fbx.py` — the FBX2glTF sweep, same logging discipline.
- `research/conversion-log.csv` — 9,829 result rows (8,995 Blender + 834 sweep).
- `research/conversion-deletions.log` — every deleted original + orphan .mtl.
- `research/conversion-state.md` — state handover file.
- Incident: worker 2 initially failed to launch (working-directory issue in
  the launch command); it was relaunched with absolute paths. The log proves
  all 8,995 files were attempted exactly once by the Blender pass — no loss,
  no double-processing.
- Texture files were never touched; Poly Haven / glTF-Sample / BMW models were
  already glTF/GLB and out of scope.
