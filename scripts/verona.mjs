// Adapted from Strada's STR1 layout in art/coachwork.py and src/motor.js.
// MIT, Copyright (c) 2026 Leonxlnx and Strada contributors. See public/licenses.txt.
// Only reviewed binary inputs are read. No upstream scripts or Blender plugins run.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";
import { strict as assert } from "node:assert";
import { MeshoptSimplifier as simplify } from "meshoptimizer";
const catalog = JSON.parse(readFileSync("ASSET_MANIFEST.json", "utf8"));
const dest = "public/assets/verona.bin";
const entry = catalog.assets.find((v) => v.files?.includes(dest));
const revision = entry.version;
async function input(name) {
  const base = process.env.STRADA_DIR;
  let bytes;
  if (base) bytes = readFileSync(base + "/" + name);
  else {
    const url =
      entry.source.replace("github.com", "raw.githubusercontent.com") +
      "/" +
      revision +
      "/" +
      name;
    const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
    if (!response.ok)
      throw Error("Failed to fetch " + name + " " + response.status);
    bytes = Buffer.from(await response.arrayBuffer());
  }
  assert.equal(
    createHash("sha256").update(bytes).digest("hex"),
    entry.inputs[name],
    name,
  );
  return bytes;
}
await simplify.ready;
const out = [Buffer.from("ABV1")];
function group(data, offset, target) {
  const n = data.readUInt32LE(offset),
    count = data.readUInt32LE(offset + 4);
  const v = new Int16Array(data.buffer, data.byteOffset + offset + 8, n * 8);
  const idx = new Uint32Array(
    data.buffer,
    data.byteOffset + offset + 8 + n * 16,
    count,
  );
  const end = offset + 8 + n * 16 + count * 4;
  const pos = new Float32Array(n * 3);
  const attr = new Float32Array(n * 5);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < 3; j++) {
      pos[i * 3 + j] = v[i * 8 + j] / 12000;
      attr[i * 5 + j] = v[i * 8 + 3 + j] / 32000;
    }
    attr[i * 5 + 3] = v[i * 8 + 6];
    attr[i * 5 + 4] = v[i * 8 + 7] / 255;
  }
  // Constrain the outline, illumination and material seams. Never use a simplified
  // collision shape to generate these meshes. Distant variants retain all faces.
  const indices = target
    ? simplify.simplifyWithAttributes(
        idx,
        pos,
        3,
        attr,
        5,
        [0.01, 0.01, 0.01, 1, 0.003],
        null,
        target * 3,
        0.004,
        ["Permissive"],
      )[0]
    : idx;
  const [remap, used] = simplify.compactMesh(indices);
  assert(used < 65536);
  const block = Buffer.alloc(8 + used * 12 + indices.length * 2);
  block.writeUInt32LE(used, 0);
  block.writeUInt32LE(indices.length, 4);
  for (let i = 0; i < n; i++) {
    const index = remap[i];
    if (!(index < used)) continue;
    const off = 8 + index * 12;
    for (let j = 0; j < 3; j++) {
      block.writeInt16LE(v[i * 8 + j], off + j * 2);
      block.writeInt8(
        Math.round((v[i * 8 + 3 + j] / 32000) * 127),
        off + 6 + j,
      );
    }
    block[off + 9] = v[i * 8 + 6];
    block[off + 10] = v[i * 8 + 7];
  }
  for (let i = 0; i < indices.length; i++)
    block.writeUInt16LE(indices[i], 8 + used * 12 + 2 * i);
  out.push(block);
  return [end, indices.length / 3, used];
}
for (let id = 0; id < 3; id++) {
  let metadata;
  for (const lite of [false, true]) {
    const name = "public/models/" + id + (lite ? "-lite" : "") + ".car";
    const car = await input(name);
    assert.equal(car.toString("ascii", 0, 4), "STR1");
    if (!lite) {
      metadata = car.subarray(4, 28);
      out.push(metadata);
    } else assert(metadata.equals(car.subarray(4, 28)));
    const [offset, b, vb] = group(car, 28, lite ? 0 : 34000);
    const [end, w, vw] = group(car, offset, lite ? 0 : 1750);
    assert.equal(end, car.length);
    assert(vb + 4 * vw < 65536);
    console.log(name, vb + 4 * vw, "vertices", b + 4 * w, "triangles");
  }
}
const result = gzipSync(Buffer.concat(out), { level: 9 });
console.log(
  dest,
  result.length,
  createHash("sha256").update(result).digest("hex"),
);
writeFileSync(dest, result);
