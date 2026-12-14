# Optional art workstation

The release pipeline uses scripts/avatars.py, scripts/companions.py and scripts/optimize.mjs. No Blender installation, graphical session, MCP server or model generator is required. Blender automation was not integrated. For a future offline art pass preserve author metadata, units, rest transforms, UVs and facial targets. Export a separate GLB, inspect the diff against the pinned source and rerun the documented validation path in ASSET_PIPELINE.md.
