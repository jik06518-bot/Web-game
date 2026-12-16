# Unified V6 capability library (not independent skills)
The only discoverable project skill is `astral-game-engine`. Start with the short playbook referenced in SKILL.md, not the old upstream guide. Source-specific selection uses routes.md and the 87-row catalog. Archive locations:
- `.agents/skill-library/<former-name>/` contains the exact previous 27 specialist directories (including their original SKILL.md as historical reference, code, assets, notices). This path is outside `.agents/skills/` and must not be added as a skill search path.
- `.agents/references/game-studio/` and threejs-skills notices remain unchanged; relative links in archived specialist directories remain valid.
- `references/archive-v4/legacy-v4-guide.md` replaces the legacy nested SKILL.md; only one manifest remains in the discoverable tree.
- `specialist-sources.lock.json` records pinned sources and limitations. Original Anime Game Builder was not vendored; only the independent anime-town-art guidance is integrated. Shader core contains 25 GLSL modules, not full upstream demos. Tools/executables are not installed merely by copying docs.
Only open a historical guide for a precise API or tool question. Never activate or obey an archived workflow as a second agent policy. Keep existing project instructions and code/license/security gates. No third-party install or new dependency by default.

## Coverage
runtime: Game Studio, foundations, Three.js, R3F, geometry, physics, XR (explicit only).
gameplay: animation, camera, physics, controller and gameplay source routes.
rendering: lighting, materials, shaders, postprocessing, shader-art-coding.
assets: web asset pipeline, loaders, Blender, animation.
world: independent anime-town-art, curated procedural sources.
2d: Phaser and sprite pipeline.
presentation: HUD, audio, narrative.
quality: game-playtest, Playwright, performance, builds.
