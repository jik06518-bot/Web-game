# Asset pipeline

1. Check [catalog](project-library/README.md), author, original terms, redistribution and derivative rights per file. Keep unverified inputs out of public. Record source version, license and modifications in ASSET_MANIFEST.json.
2. Run npm run avatars with Python, Pillow and NumPy. The two Python processors fetch pinned sources into node_modules/.cache/avatars, check digests and repack GLBs. VRM meta must state CC0. Facial channels are blink, anger and open mouth. The runtime retargets procedural poses to humanoid joints. Nine models use this path. Quaternius George retains 20 clips from the Animated Mech Pack. The heavy variant has a separate proportional edit. Atelier samples the joints of the imported skeleton in bind space for its fitted pieces.
3. npm run assets runs glTF Validator. npm run optimize uses glTF Transform to deduplicate selected resources, prune and resample into dist-optimized. It rejects changed joint lists, clip names, morph-target counts or validation errors. Review sizes.json and test visual quality before replacing originals. This optional output is separate from the release.
4. Run tests/poses.py, inspect the portrait and full figure on touch, then test combos and rebuild portable. Bind transforms, foot placement and garment boundaries need visual checks beyond structural validation.

Automatic character LOD, generic retargeting from arbitrary skeletons, KTX2, Draco and Meshopt bitstreams have not been shipped. Footprint collisions are authored with the region geometry.

## 0.4.1 optimized assets

The release integrates glTF Transform deduplication, pruning and animation resampling for the ten pinned GLBs. Run npm run optimize for an isolated comparison. npm run optimize:apply validates the full batch before writing smaller candidates to public/assets. npm run avatars reproduces the source import and applies the same optimization. The source models and hashes remain recorded in the manifest and import scripts. For this release the GLBs went from 19,950,220 to 18,905,668 bytes. Validation found zero errors. Existing warnings and the standing height and foot-contact checks are tracked separately.

## 0.5 vehicle library

Run `npm run fleet` with the same Python dependencies used by the avatar scripts. The manifest pins each original model. The converter validates SHA-256, samples the kit palette, preserves four wheel pivots, bakes each car as one mesh and writes a texture-free GLB. The runtime reads normalized custom attributes `_AXLE` and `_PAINT`. Avatar optimization skips this library. Render the two angles in `python3 tests/fleet.py` against the active dev server and check the eight bodies and lights. The portable builder includes the library.
