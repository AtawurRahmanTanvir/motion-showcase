# Large files (>100 MB) — stored as split parts

GitHub rejects individual files larger than 100 MB in a normal git push, and Git LFS free quotas are far too small for this library. Eight files in the library exceed that limit. Each is stored in this repo as **split parts** (95 MB each) next to where the original belongs; the original file itself is excluded via `.gitignore`. On the production machine the originals are present and untouched, so the models work as-is locally.

## How to restore a file

```bash
cat "path/to/file.bin.part-"* > "path/to/file.bin"
```

Then verify the byte size matches the table below (and, if you want, the SHA-256 prefix).

| Original file (path relative to repo root) | Size (bytes) | SHA-256 (first 16) | Parts |
|---|---|---|---|
| `assets/models/polyhaven/pine_tree_01/pine_tree_01.bin` | 948,849,556 | 9955ac7e2f8fe28d | 10 |
| `assets/models/polyhaven/fir_tree_01/fir_tree_01.bin` | 478,462,204 | ba2ef15a1061a84c | 5 |
| `assets/models/nasa/international-space-station-iss-e-internal/International Space Station (ISS) (E) (internal).zip` | 305,691,278 | 6511f7d40ce8527b | 4 |
| `assets/models/polyhaven/pine_sapling_medium/pine_sapling_medium.bin` | 263,481,032 | 0a15a43c8b2ff9ab | 3 |
| `assets/models/polyhaven/jacaranda_tree/jacaranda_tree.bin` | 208,307,808 | 4310d1e25db8ac63 | 3 |
| `assets/models/nasa/dragonfly/Dragonfly (3MF).zip` | 166,480,307 | 650e4851d7cb0f15 | 2 |
| `assets/models/nasa/international-space-station-iss-d-igoal/International Space Station (ISS) (D) (IGOAL).zip` | 165,633,264 | c76a8c0790431bb0 | 2 |
| `assets/models/nasa/james-webb-space-telescope-a/James Webb Space Telescope (A).zip` | 117,832,886 | c717d50ddfc7c4a5 | 2 |

Notes:
- The four Poly Haven `.bin` files are the geometry buffers of their glTF tree models — the matching `.gltf` file in the same folder references them, so restore the `.bin` before using those four models from a fresh clone.
- The four NASA `.zip` files are the original NASA download archives (ISS and James Webb models); their contents are the models themselves.
- Part files are named `<original name>.part-000`, `.part-001`, … and live in the same folder as the original.
