// Convert the checked Kenney Godot level and Strada surveys once. No external
// code is executed. All downloads are optional for a normal build.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { gunzipSync, gzipSync } from "node:zlib";
import assert from "node:assert/strict";
const entry = JSON.parse(readFileSync("ASSET_MANIFEST.json")).assets.find((x) =>
  x.files?.includes("public/assets/frost.bin"),
);
const cache = "node_modules/.cache/frost/";
mkdirSync(cache, { recursive: true });
const inputs = {};
for (const set of entry.sources) {
  for (const { path, sha256 } of set.inputs) {
    const file = cache + sha256;
    let bytes;
    if (existsSync(file)) bytes = readFileSync(file);
    else {
      const url =
        set.source.replace("github.com", "raw.githubusercontent.com") +
        "/" +
        set.version +
        "/" +
        path;
      const response = await fetch(url);
      assert(response.ok, url);
      bytes = Buffer.from(await response.arrayBuffer());
    }
    assert.equal(
      createHash("sha256").update(bytes).digest("hex"),
      sha256,
      path,
    );
    if (!existsSync(file)) writeFileSync(file, bytes);
    inputs[path] = bytes;
  }
}
function geometry(name) {
  const glb = inputs["models/" + name + ".glb"];
  const n = glb.readUInt32LE(12);
  const doc = JSON.parse(glb.subarray(20, n + 20));
  const [mesh] = doc.meshes;
  assert.equal(mesh.primitives.length, 1);
  const { indices, attributes } = mesh.primitives[0];
  const values = (index, Type, size) => {
    const a = doc.accessors[index],
      v = doc.bufferViews[a.bufferView];
    assert.equal(a.componentType, Type === Uint16Array ? 5123 : 5126);
    assert(!v.byteStride || v.byteStride === Type.BYTES_PER_ELEMENT * size);
    const offset =
      glb.byteOffset + 28 + n + (v.byteOffset || 0) + (a.byteOffset || 0);
    return Array.from(
      new Type(glb.buffer, offset, a.count * size),
      (x) => +x.toFixed(5),
    );
  };
  return {
    position: values(attributes.POSITION, Float32Array, 3),
    normal: values(attributes.NORMAL, Float32Array, 3),
    indices: values(indices, Uint16Array, 1),
  };
}
const scene = inputs["scenes/main.tscn"].toString();
const names = ["platform-large-grass", "platform", "wall-high", "wall-low"];
const layout = [];
for (const [, node, transform] of scene.matchAll(
  /\[node name="([^"]+)" parent="Level".*\]\s+transform = Transform3D\(([^)]+)\)/g,
)) {
  const type = names.indexOf(node.replace(/\d+$/, ""));
  assert(type >= 0, node);
  const m = transform.split(",").map(Number);
  assert(m.length === 12 && m.every(Number.isFinite) && m[4] === 1);
  layout.push([type, m[9], m[10], m[11], Math.atan2(m[6], m[0])]);
}
assert.equal(layout.length, 13);
const heights = inputs["public/models/crinale.bin"];
// Preserve three cross-sections of the 24-column Strada elevation grid.
const ridges = [1, 8, 21].map((col) =>
  Array.from(
    { length: 340 },
    (_, n) => heights.readInt16LE(2 * (n * 8 * 24 + col)) / 32,
  ),
);
const island = gunzipSync(inputs["public/models/forte.bin"]);
assert.equal(island.toString("ascii", 0, 4), "FOR1");
const meta = Buffer.from(
  JSON.stringify({ layout, models: names.map(geometry), ridges }),
);
const header = Buffer.alloc(4 + Math.ceil(meta.length / 4) * 4);
header.writeUInt32LE(meta.length);
meta.copy(header, 4);
const data = gzipSync(Buffer.concat([header, island]), { level: 9 });
writeFileSync(entry.files[0], data);
console.log(
  layout.length,
  "placements,",
  names.length,
  "models, fortress and",
  ridges.length,
  "ridges,",
  data.length,
  "bytes",
);
