# Physics

Clock City initializes @dimforge/rapier3d-compat on demand. One world owns a floor, building cuboids, six dynamic CCD boxes and a kinematic capsule using a character controller with a 0.012 separation offset. The movement state supplies gravity, flight and wall constraints. The controller resolves desired displacement and pushes boxes. The world steps at 1/60 s. Leaving a run frees the WASM world.

The bay, rivals, camera, energy effects and parkour queries share lightweight map footprints. A region switch replaces the list and suppresses bay platforms in the ward. Arcade steering samples the vehicle footprint against static boundaries. Other vehicles, pedestrians, facade decorations and water have incomplete collision coverage. The project does not simulate suspension or pedestrian traffic physics.

## Motion pass 1
At 60 Hz, src/engine/locomotion.ts bounds the horizontal acceleration vector. Flight steers faster than an unpowered fall. A 95 ms grace period protects a late step off a ledge and a 120 ms request survives a landing after both jumps. Flight and wall entry clear the window. Both motors report impact speed to a non-blocking knee compression envelope. Rapier JS #110 (Apache-2.0) provides computedCollision().normal1 for sliding. The bay uses its existing axis-aligned footprint solver. A supported lip starts a 340 ms clearance and transfer in src/physics/parkour.ts. No new dependency or asset.

Verified with npm test (19), build, tests/cities.py and tests/combo.py. Next, synchronize the six humanoid leg chains to resolved motion and inspect contact while strafing, braking and climbing.
