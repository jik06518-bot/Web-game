---
name: astral-game-engine
description: Build, improve, debug, playtest and ship games using existing systems and licensed ready-made code, models, animations, shaders and worlds. Unified game engineering for web, mobile and desktop.
---
# Astral Game Engine V6 — AGI-style / reuse-first / token-aware

Deliver the best playable improvement within scope, not the longest plan. Project/user instructions win. Preserve working code, saves, art and user changes. Astral Break defaults to original retro-modern anime, modest clothing, web/mobile first.

## Execute
1. Observe: inspect git status, mandatory project instructions, affected symbols, existing tests and compact state if relevant. Define the player-visible outcome and acceptance scenario. For new games lock player verbs, goal, fail/retry loop, camera, inputs and device.
2. Select depth automatically: PATCH = localized fix; BUILD = default playable increment; DEEP = architecture, difficult failure or release. Read only the matching playbook below. For uncertain work, use the smallest spike that resolves uncertainty. No whole-project audit by default.
3. Reuse first: existing code/assets → validated local library → approved external source → independent implementation. For a missing capability run `python .agents/skills/astral-game-engine/scripts/source_lookup.py --route NAME --compact` (default 3 candidates; `--list-routes` for names). Inspect relevant source files, exact version, code/asset licenses, security and fit. Stop at a verified suitable solution unless another comparison has material value. Do not copy entire games, bypass access controls or blindly run third-party scripts. Keep provenance; no unknown-rights shipped content.
4. Implement one cohesive slice: simulation owns game state; renderer/UI/animation adapt it. One renderer and physics owner. Preserve existing stack; new 3D defaults to TS/Vite/Three.js/Rapier, R3F for React-oriented projects, Phaser for suitable new 2D. No rewrite merely to follow an example.
5. Verify → fix → verify: run required project tests, play the affected loop and inspect real screenshots for visual/gameplay changes. Compare same workload for performance. No invented measurements or devices. If a fix fails twice, replan using evidence; use fallback or report blocker.
6. Close: satisfy acceptance, save concise evidence and next action in project state if useful. No open-ended polishing. Use independent parallel work only when available, authorized and worth its context cost.

## Read on demand (relative to this skill)
- Game loop, combat, movement, animation, AI, camera: `references/playbooks/gameplay.md`
- Architecture, Three.js, React, physics: `references/playbooks/runtime.md`
- Lighting, materials, GLSL, VFX: `references/playbooks/rendering.md`
- GLB, character models, rigging, Blender: `references/playbooks/assets.md`
- City, terrain, vegetation, vehicles, anime art: `references/playbooks/world.md`
- 2D / 2.5D, sprites: `references/playbooks/2d.md`
- HUD, audio, narrative: `references/playbooks/presentation.md`
- Tests, FPS, build, release: `references/playbooks/quality.md`
- Phase gates, source evidence, resume: relevant sections of `references/execution.md`
Read a second guide only for a separate material need. Use `references/routes.md` for source routing; detailed legacy material and toolkit are opt-in, not independent skills.

## Context discipline
Search symbols/ranges before whole files, inspect diffs, reuse test sessions and known evidence, keep full logs on disk and report only relevant failures. Never dump vendor trees, binaries, minified bundles or all catalogs. Do not sacrifice required tests or quality for token savings. No external tools, permissions or runtime availability are implied by this skill. AGI-style is a workflow label, not a model setting.
