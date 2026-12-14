# Shading

| System | Technique | Cost control |
|---|---|---|
| characters/avatar | GLSL material injection, bind-space garment panels, toon light threshold, hair band, rim and expression morphs | Extra outline shells only at medium and above, absent on citizens |
| characters/companion | Modify Three.js standard output for cel bands and edge tint | Reuse the embedded skeleton and textures |
| world/garden | Painted alpha-tested instanced leaf cards with wind | One canopy batch |
| world/bay | Animated surface shading and fog | Range-limited detail |
| engine/photo | OrbitControls, RenderPass, BokehPass, OutputPass, CSS and canvas filters | Loaded only for photos, depth buffers allocated on demand |

Pin Three.js. After version changes inspect shader includes, verify deformed hair silhouettes and test depth in photo.py. No external shader-agent code was installed.
