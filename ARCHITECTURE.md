# Runtime
Vite builds static files with a relative base. The bilingual UI loads the game module on demand. One WebGL 2 renderer persists across matches. A fixed 60 Hz simulation consumes up to six steps per frame. Presentation, camera and adaptive resolution update per frame. The simulation intentionally slows during longer stalls.

- core/game owns mode transitions, opponents, victory and checkpoints. missions/stages defines the ladders.
- input/controls unifies pointer capture, keyboard and standard gamepads. combat/battle resolves buffered actions, timing, projectiles, impact and stamina. combat/rules provides pure scoring and beam curves. ai/duel and physics/map operate on the same actor state.
- world/bay batches procedural geometry, physics/map holds solid footprints and landing planes. characters/fighter shares GLB geometry and owns per-actor palettes. animation/pose blends joint transforms. vfx/effects recycles up to 128 meshes.
- ui/hud draws the radar with Canvas 2D and controls with DOM. audio/sound uses Web Audio after a gesture. save/profile stores small, versioned data in localStorage. No backend or account.
- All ten character bodies, including citizens, come from downloaded CC0 models. scripts/avatars.py converts VRoid and scripts/companions.py selects KayKit clips and normalizes RobotExpressive hand weights. npm run avatars prepares sources with pinned digests. npm run assets validates the checked-in outputs. No generator is required at runtime.
- VRoid models follow an internal pose controller. Companion models crossfade their embedded AnimationMixer clips. Hands provide equipment attachment points. The kit is separate from the body. src/physics/parkour.ts handles wall constraints and transitions to roofs.
- The backpack suspends simulation and resets held inputs. A compact HUD hides secondary controls. The portable build inlines fonts, code, graphics and models. Hosted production uses a scoped service worker.

## Graphics and loading in 0.3
- The hosted build splits the engine, GLTFLoader and bay into separate chunks. The first gallery visit decodes one GLB. The game prepares the selected player plus either the configured rival or the three district and campaign actors. Loaded templates are shared for the lifetime of the tab. The offline worker still caches all files, and the standalone build embeds them.
- Asset preparation verifies SHA-256 on both cache hits and downloads. Delete node_modules/.cache/avatars to force a fresh download. Face, eye and jacket maps keep up to 1024 pixels. Transparent layers use lossless PNG.
- The camera follows displacement before smoothing the framing offset. Increasing speed widens FOV gradually. The distance setting applies to gameplay. The gallery uses a separate portrait lens and a full-body lens.
- Automatic resolution is limited by drawing-buffer area and ignores the first few seconds of play. The gallery never adapts down. Medium and higher or Auto enable a local directional shadow map and selective inverted-hull outlines. Low and Battery Saver retain contact shadows.
- The garden builds an atlas once. All leaf clusters share one instanced pass, the drifting petals a second. The three-dimensional branch structure and inner canopy provide depth and cast shadows. A single uniform animates each pennant in the breeze.

[Runtime boundaries and test entry points](ENGINE_ARCHITECTURE.md)
