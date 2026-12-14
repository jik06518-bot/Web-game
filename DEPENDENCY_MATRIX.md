# Dependency choices

| Library | Version | Role | Decision |
|---|---|---|---|
| Three.js | 0.187.0 | WebGL2 and addons | Single renderer, GLTFLoader, SkeletonUtils, OrbitControls, BokehPass, geometry tools |
| Rapier compat | 0.21.0 | Clock City | Deferred 4.33 MB JS/WASM chunk, about 1.67 MB gzip |
| glTF Transform core and functions | 4.5.1 | Offline optimization | Dev dependency only |
| Vite and TypeScript | 8.4.2 and 5.9.3 | Static build and type checks | npm ci, Node 24 |
| gltf-validator | 2.0.0-dev.3.10 | Model checks | Build tool |
| React Three Fiber, Ecctrl | evaluated | Scene and character control | Existing direct rendering avoids a React runtime migration |
| Recast, BVH, Yuka | deferred | Navigation and spatial queries | Re-evaluate when adding dense interiors or squads |
| Babylon.js, Godot, PlayCanvas | deferred | Alternative engines | Avoid parallel render runtimes |
| Blender MCP, Shader Skills | uninstalled | Optional development tooling | No local command server or broad tool access needed |

See package-lock.json for transitive versions. CI builds on Node 24. No data leaves the client during gameplay beyond fetching static files.
