# Capability routing — load only applicable row
Use `scripts/source_lookup.py --route NAME`; default result 3, add `--limit 8` when needed. `--query TEXT` searches all metadata, `--id` selects original catalog ID, `--category` filters. Each result includes a unique URL-derived key; forks retain original IDs but differ by URL. Ordered candidates are provisional.

| Route | Selection intent |
|---|---|
| core | Existing Three.js/Vite, Rapier only if physics needed; no duplicate runtime. |
| movement | Sketchbook Rapier fork, Ecctrl, upgraded Sketchbook; adopt one controller; use others only for complementary improvements. |
| astral-05 | Sixteen user-selected sources with pinned files in astral-05.md. |
| ui | ThreeUI, Cinetic, MotionSites and GSAP as lightweight interface references. |
| combat | Astral Wake for enemy/encounter loop; Skybreak for combos and timing; Power Trip for abilities/feedback. |
| traversal | Spider-Verse for traversal/camera, Sketchbook for ground motion, Skybreak for flight if needed. |
| animation | Quaternius 1/2 for reusable rigged clips, existing licensed animation; retarget only required clips. |
| characters | 13/16/19 first for rigged/modifiable leads; 18/21 NPCs; 25 VRM; 14 cyber style optional. |
| city | 46/52/48 for assets, Random City and City Tour for layout; Urbe/Web Engine for streaming later. |
| world | ProcThreeTree for vegetation, Watershed for terrain ideas, world references only where needed. |
| vehicles | Sketchbook for baseline, Strada for driving/roads, Sunflower Drive for track feel; art packs separately. |
| physics | Rapier, BVH for complementary queries, Small Magic for optional interaction. |
| ai | Recast for navmesh, Astral Wake for enemy states, Miniplex if ECS helps; no forced ECS. |
| shaders | GLSL Studies, Three.js examples, postprocessing; audit shader-skills as development-only. |
| asset-pipeline | glTF Transform, Blender, Three.js examples; headless tools preferred for repeatable jobs. |
| fps | Riposte as optional game mechanics reference. |
| magic | Small Magic and Power Trip, preserve one physics owner. |
| release | Vite, Capacitor; build tooling and export only when required. |
| discovery | Demos and lists are references, not source repositories. Do not assume public source or rights. |
| 2d | Existing runtime or Phaser for new 2D; use technology matrix V4 only for the chosen feature. |

Use detailed per-source extraction/exclusion in indexed CSV output. If a candidate is unsuitable or inaccessible, next candidate or independent implementation. Art references never override original designs or licensing. For all 13 technology categories and additional features (UI, audio, narrative, 2.5D etc.), read only the matching section of `archive-v4/09-technology-matrix.md`. For additional gameplay rules use relevant parts of `archive-v4/10-gameplay-art-pipeline.md`.

## V5.1 focused routes
| Route | Selection intent |
|---|---|
| vegetation | WeedsJS for grass, flowers and understory; ProcThreeTree for trees; no duplicate vegetation owners. |
| farming | WeedsJS crops/harvest/regrowth where relevant. |
| anime-town | Anime Game Builder for art direction and playable town design; existing assets and engine remain primary. |
| specialist-skills | Use the relevant V6 module; inspect archived upstream data only for a concrete missing technique. |
| discovery | Astra Gallery first for targeted demo/prompt discovery; no assumed source rights. |
For the three new sources read only the applicable entry in `new-sources-v5.1.md`.

For technical implementation select the relevant row in skill-registry.md; the former specialists are passive guides, not separate active skills.
