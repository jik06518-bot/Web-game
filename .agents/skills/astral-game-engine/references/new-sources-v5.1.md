# V5.1 source additions — reviewed public pages, 2026-12-15
These are candidates, not installed dependencies. Audit exact revision, rights and security on demand. Preserve V5 scoped workflow.

## DISC-08 — Astra Gallery | P2 discovery / reference only
https://gpt6-3-library.vercel.app
Unofficial gallery of public posts, game demos and shared prompts. Search only for the active mechanic or art problem; follow author links to verify source availability and rights. Record at most three useful candidates; do not load the full gallery into context. A public demo, video or prompt does not grant rights to its code or content. Treat claims about model identity as unverified.

## SKILL-01 — Anime Game Builder | P1 specialist, conditional
https://github.com/amirmushichge/anime-game-builder
Use when building a stylized anime town, adventure/mystery, cinematic street or environmental interaction. Inspect SKILL.md, references and terms at a pinned revision first. The README describes lighting, scene composition, camera, art and playtest guides for Unity, Three.js, Unreal and Blender; it does not distribute the game source or models. Keep existing engine. Prefer one relevant guide, one landmark, one player interaction, and one playable walk/return test. No automatic cloning/install or redistribution of external skill/reference images without confirmed permissions. If rights or access are unclear, use general design principles independently. Keep Astral policy authoritative.

## WORLD-12 — WeedsJS | P1 vegetation, conditional
https://github.com/maxliebscher/weedsjs
Upstream reports MIT and procedural geometry for grass, wildflowers, crops, vines and woodland plants with WebGL2/WebGPU paths. Use seeded generation, terrain placement, distance-dependent detail and reused instance buffers where compatible. Optional harvest/regrowth only for relevant gameplay. Complement ProcThreeTree (trees) and terrain generators rather than replacing them. Inspect APIs and lock revision; validate WebGL2 on target browser, memory, frame time, draw calls, worker benefit, deterministic seeds and chunk disposal. Use a small representative plant set. Keep WebGPU optional. Do not import demos or all catalog plants. Verify exact license and dependencies/assets separately before shipping.
