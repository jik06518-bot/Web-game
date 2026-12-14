# Region lifecycle

buildBay groups repeated geometry into chunks. buildWard paints a reusable arched facade, dial and stone pattern into canvas textures then batches repeated shapes by geometry and material. It includes a palace, station platform, garden, bridges, canal, a rain interval and a light cycle. The rail cars and storefronts are scenery. Cars built with Three.js geometry utilities are separate from walkable solids.

Game.start imports the requested region and selects the local resident set. The previous region is detached and its active meshes and textures disposed. Loaded GLTF templates and the Rapier module remain cached for the session. The PWA caches all shipped files on disk. A small JS payload for the menu therefore coexists with a larger background offline transfer.

## Connected districts

Modes 1, 10 and 11 are the playable districts. Clock City is the hub. A gate contains the destination mode and its world position. Reciprocal gates set the entry point five meters away from the destination trigger. Geometry, collision footprints and optional Rapier props are prepared before the active district is torn down. Preparation failures leave the origin and its fighter active. The region disposer owns GPU resource teardown, including detached Bay chunk resources. Character templates remain cached across districts.

Bay and Clock City have directional street lanes with staggered spacing. The Foundry Quarter uses an arc-length sampled Catmull-Rom loop and lowers the speed at tighter turns. Background traffic follows scripted lanes. Parked cars retain the existing player driving controller.
