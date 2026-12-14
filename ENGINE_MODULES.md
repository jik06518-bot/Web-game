# Module map

| Path under src | Contract or responsibility | Verification |
|---|---|---|
| engine/clock | FixedClock.advance(elapsed, step) with 100 ms ceiling | mechanics.test.mjs |
| engine/physics | districtPhysics(scene) returns step and dispose | mechanics.test.mjs, cities.py |
| engine/garage, engine/traffic | Garage.use, drive, dispose and batched car geometry | cities.py |
| engine/photo | studioPhoto(game, modal, exit) owns a temporary camera and rig | photo.py |
| animation, characters | pose, skinning, palette, crossfades and attachments | poses.py |
| combat, ai | Battle.step and duel decisions | combo.py, smoke.py |
| camera, physics | Follow and parkour constraints | camera.test.mjs, smoke.py |
| world, missions | region lifetime, resident pool, progression | cities.py |
| ui, save, input | bilingual menus, gestures and local profile | menu.py, smoke.py |
| rendering, vfx, audio | quality controller, transient effects and Web Audio | benchmark.py, smoke.py |

Module registry paths refer to real code. The boundaries are incremental. Vehicle steering, actors and photography still consume game types.
