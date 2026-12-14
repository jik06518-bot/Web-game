# Physics

Clock City initializes @dimforge/rapier3d-compat on demand. One world owns a floor, building cuboids, six dynamic CCD boxes and a kinematic capsule using a character controller with a 0.012 separation offset. The movement state supplies gravity, flight and wall constraints. The controller resolves desired displacement and pushes boxes. The world steps at 1/60 s. Leaving a run frees the WASM world.

The bay, rivals, camera, energy effects and parkour queries share lightweight map footprints. A region switch replaces the list and suppresses bay platforms in the ward. Arcade steering samples the vehicle footprint against static boundaries. Other vehicles, pedestrians, facade decorations and water have incomplete collision coverage. The project does not simulate suspension or pedestrian traffic physics.
