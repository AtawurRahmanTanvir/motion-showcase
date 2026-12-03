# GLB Conversion — State

_Last updated: COMPLETE (main batch + ASCII sweep + cleanup all done)_

## Result
- Total attempted: **8,995** — converted ok **8,808**, skip (GLB already existed) **59**, fail **128**
- Originals deleted after strict GLB verification: **8,867** (log: `conversion-deletions.log`)
- Orphan .mtl removed: **3,246**
- Library GLB total now: **14,325** — every one passes strict verification
  (magic 'glTF' + declared length == actual file size); 0 invalid
- Remaining non-GLB model files: **128** (111 DAE + 17 FBX) — the failures below;
  their originals are intentionally kept.

## Failures kept (originals preserved)
- 111 DAE — Blender Collada importer "Parsing errors in Document"
- 17 FBX — no mesh objects in file

## Tools
- Blender 4.2.3 headless, `tools/convert_to_glb.py` (2 parallel workers)
- FBX2glTF 0.9.7 (`tools/FBX2glTF`) for the 834 ASCII FBX files Blender cannot read
- Full detail: `research/conversion-report.md` · Log: `research/conversion-log.csv`

## Rules in force
- Original deleted ONLY if its GLB passes strict verification.
- Failed conversions keep their originals.
- Orphan .mtl cleanup only in folders with no .obj left.
