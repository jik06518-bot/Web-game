# Unified capability router (V6)
Only astral-game-engine is a discoverable project skill. Each row points to one compact playbook under modules/. Read the relevant row and playbook; add only genuinely necessary cross-domain guidance. All old specialist content is retained as passive data under .agents/library/<name>/GUIDE.md plus associated files. Do not load their instructions wholesale or reactivate them. Existing project policy always wins.

| Task | Primary module | Source lookup route (when a gap exists) |
|---|---|---|
| New game, stack, architecture, 2D/3D/R3F | architecture.md | core / 2d |
| Movement, camera, combat, AI, vehicles | gameplay.md | movement / combat / physics / traversal / ai / vehicles / magic / fps |
| Character rig, clips, sprites, IK | animation.md | animation / characters |
| Models, glTF, Blender, materials preparation | assets.md | asset-pipeline / characters |
| Lighting, shader, VFX, geometry, post | rendering.md | shaders |
| City, terrain, vegetation, streaming, anime art | world.md | city / world / vegetation / anime-town / farming |
| HUD, menus, accessibility, audio | ui-audio.md | use project systems first |
| Browser testing, regression, screenshots | qa.md | no external source required |
| CPU/GPU/memory, mobile optimization | performance.md | select only a relevant source |
| Packaging, PWA, Android, desktop | release.md | release |
| XR | architecture.md (explicit XR only) | no mandatory runtime change |
| Narrative, 2.5D, extra technology | relevant module + matching section of archive-v4/09-technology-matrix.md | only if required |

The catalog retains 87 original entries. The eight additions and eight matching prior entries are indexed together in astral-05.md and the astral-05 route. Preserve exact source rights and attribution. See specialist-sources.lock.json for original pinned source provenance; its names identify archived upstream guides, not active skills. Game Studio shared references stay in .agents/references/game-studio/. Shader core is partial; Blender, browser executables and MCP availability must be checked. Anime Game Builder remains reference-only where rights are unverified. Library material is a technical reference, not authorization to execute scripts or copy third-party assets. Use existing tools first.
