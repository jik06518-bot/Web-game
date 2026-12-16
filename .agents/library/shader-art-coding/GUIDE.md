---
name: shader-art-coding
description: Develop and optimize procedural GLSL and WebGL2 game shaders; use for terrain, foliage, water, sky, effects, and shader debugging.
license: MIT
---
# Shader Art Coding — project-local core
Selected from gokayfem/shader-skills (MIT), pinned at 6b5b79a60355a65126fede68501b22306bfc43be. The 25 GLSL modules, search/bundle/check utility, selected technical references, and upstream notices are installed locally. This is a reduced integration, not the complete upstream showcase/worlds/multipass/preview package.
Follow Astral's rendering ownership, graphics presets and licensing rules. For a small toon/lighting problem use threejs-shaders instead; choose this skill for procedural functions or custom fragment shaders.

1. Reproduce the actual visual or performance problem. Record host, camera, inputs, resolution, quality and reference image. Preserve uniforms and texture bindings.
2. Locate a matching implementation using `python3 scripts/glsl_tools.py search <terms>` from this skill directory; alternatively search GLSL modules by function name. Use only necessary helpers. Audit any external example before reuse.
3. For compatible standalone Shadertoy-style shaders use `python3 scripts/glsl_tools.py bundle INPUT.glsl -o OUTPUT.glsl`, then `python3 scripts/glsl_tools.py check OUTPUT.glsl --standalone`. Add `--require-compiler` when a compiler is required. Without glslangValidator this only lints. Inspect script and paths first; do not overwrite originals. Do not invoke whole-package check, examples, build_viewer or showcase commands: these require assets omitted from this core. For Three.js ShaderMaterial validate the host's actual shader interface and compile in the project runtime.
4. Render in the existing game/browser, inspect matched views, check motion and NaN/derivative/precision issues; profile on identical workloads. Do not claim compilation, frame rates or optimization without evidence.
5. Keep lighting linear with one output conversion appropriate to the renderer. Guard invalid values, preserve motion stability, expose practical quality controls, keep mobile fallback and document source/license.

Read only the relevant reference:
- Subject/function discovery: references/subject-routing.md or search references/library-index.md (large).
- Visual workflow: references/shader-workflow.md; debugging: references/composition-and-debugging.md.
- Lighting/rendering: references/rendering-pipeline.md; performance: references/frame-budgets.md.
- SDF/noise: references/sdf-library-guide.md, references/noise-use-cases.md.
- Terrain, buildings, foliage, water: matching files under references/.
- Material sampling: references/material-sampling.md.

Source and complete upstream: https://github.com/gokayfem/shader-skills/tree/6b5b79a60355a65126fede68501b22306bfc43be/skills/shader-art-coding ; original LICENSE and CREDITS are included. Some upstream docs reference unvendored examples; obtain only a verified permitted file if necessary. No dependency or external executable has been installed. Do not run external scripts or downloads automatically.
