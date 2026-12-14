# Runtime boundaries

The lazy play path runs from src/main.ts through Game.start to a single Three.js renderer. The host owns mode transitions, settings, end cards, loading and teardown. Each game chooses its participants, region factory and objective. See [module map](ENGINE_MODULES.md).

At 60 simulation ticks per second FixedClock supplies seconds to Game.step. Battle controls decisions, movement and hit resolution. The optional motor takes (actor, dt) and writes position, velocity and grounding. The arena uses map.move and the ward supplies districtPhysics.step. Presentation samples the resulting state in Follow.update, pose, Hud.update and the active region callback. Pause, bag and photography suppress simulation.

To add a mode, extend modes and modeIcons together. Choose a stable ID for saved results. Load participating IDs before constructing Fighter. Instantiate objectives after Battle creation. Gate progression in Game.step, use finish for scoring and remove per-mode meshes and actors in stop. Test mode switching in tests/cities.py. To build a different game start from FixedClock and the region factory with a separate host. The Astral-specific fighter, camera, inputs and combat are still coupled to the catalog. No general ECS or separate editor ships.

## District traversal

A district constructor creates a scene and render update callback. The host applies the staged collision footprints after destination setup succeeds. The Rapier motor accepts position, velocity, ground and flight state and a landing callback. It accepts explicit collision footprints so a staged destination is independent of the current list. The original arena motor remains available.
