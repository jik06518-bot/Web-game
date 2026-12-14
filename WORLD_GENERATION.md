# Region lifecycle

buildBay groups repeated geometry into chunks. buildWard paints a reusable arched facade, dial and stone pattern into canvas textures then batches repeated shapes by geometry and material. It includes a palace, station platform, garden, bridges, canal, a rain interval and a light cycle. The rail cars and storefronts are scenery. Cars built with Three.js geometry utilities are separate from walkable solids.

Game.start imports the requested region and selects the local resident set. The previous region is detached and its active meshes and textures disposed. Loaded GLTF templates and the Rapier module remain cached for the session. The PWA caches all shipped files on disk. A small JS payload for the menu therefore coexists with a larger background offline transfer.
