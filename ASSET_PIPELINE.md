# Asset pipeline

1. Check [catalog](project-library/README.md), author, original terms, redistribution and derivative rights per file. Keep unverified inputs out of public. Record source version, license and modifications in ASSET_MANIFEST.json.
2. Run npm run avatars with Python, Pillow and NumPy. The two Python processors fetch pinned sources into node_modules/.cache/avatars, check digests and repack GLBs. VRM meta must state CC0. Facial channels are blink, anger and open mouth. The runtime retargets procedural poses to humanoid joints. Three KayKit files each keep 29 embedded clips and RobotExpressive keeps 14.
3. npm run assets runs glTF Validator. npm run optimize uses glTF Transform to deduplicate selected resources, prune and resample into dist-optimized. It rejects changed joint lists, clip names, morph-target counts or validation errors. Review sizes.json and test visual quality before replacing originals. This optional output is separate from the release.
4. Run tests/poses.py, inspect the portrait and full figure on touch, then test combos and rebuild portable. Bind transforms, foot placement and garment boundaries need visual checks beyond structural validation.

Automatic character LOD, generic retargeting from arbitrary skeletons, KTX2, Draco and Meshopt bitstreams have not been shipped. Footprint collisions are authored with the region geometry.
