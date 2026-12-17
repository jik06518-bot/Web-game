// Convert the CC0 Quaternius standard rig once. All humanoids then share one
// in-place motion bank. Node 24, Three.js and the two hash-checked inputs only.
import { readFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { Vector3, Quaternion } from "three";
import assert from "node:assert/strict";

const entry = JSON.parse(readFileSync("ASSET_MANIFEST.json")).assets.find((e) =>
  e.files?.includes("public/assets/actions.bin"),
);
const base =
  "https://raw.githubusercontent.com/J-Ponzo/gltf-universal-animation-library/e24c23cf2a1323488a3faa226ea7ea21f644b73e/";
const dir = "node_modules/.cache/motion/";
mkdirSync(dir, { recursive: true });
async function load(i) {
  const path = dir + (i ? "ual.bin" : "ual.gltf");
  const bytes = existsSync(path)
    ? readFileSync(path)
    : Buffer.from(await (await fetch(base + entry.inputs[i])).arrayBuffer());
  assert.equal(
    createHash("sha256").update(bytes).digest("hex"),
    entry.sha256[i],
    "Unexpected UAL source",
  );
  if (!existsSync(path)) writeFileSync(path, bytes);
  return bytes;
}
const file = JSON.parse(await load(0)),
  data = await load(1);
function floats(id) {
  const a = file.accessors[id],
    v = file.bufferViews[a.bufferView];
  assert.ok(a.componentType === 5126 && !a.sparse && !v.byteStride);
  return new Float32Array(
    data.buffer,
    data.byteOffset + (v.byteOffset || 0) + (a.byteOffset || 0),
    a.count * { SCALAR: 1, VEC3: 3, VEC4: 4 }[a.type],
  );
}
const map = [
  ["C_Hips", "hips"],
  ["C_Spine", "spine.001"],
  ["C_Chest", "spine.002"],
  ["C_UpperChest", "spine.003"],
  ["C_Neck", "neck"],
  ["C_Head", "head"],
];
for (const side of ["L", "R"])
  for (const [target, source] of [
    ["Shoulder", "shoulder"],
    ["UpperArm", "upper_arm"],
    ["LowerArm", "forearm"],
    ["Hand", "hand"],
    ["UpperLeg", "thigh"],
    ["LowerLeg", "shin"],
    ["Foot", "foot"],
  ])
    map.push([side + "_" + target, source + "." + side]);
const ids = map.map(([, src]) =>
  file.nodes.findIndex((n) => n.name === "DEF-" + src),
);
assert.ok(ids.every((id) => id >= 0));
const parent = [];
file.nodes.forEach((v, i) => v.children?.forEach((c) => (parent[c] = i)));
const clips = [
  "Idle_Loop",
  "Walk_Loop",
  "Jog_Fwd_Loop",
  "Sprint_Loop",
  "Hit_Head",
  "Punch_Enter",
  "Sword_Idle",
  "Roll",
  "Punch_Jab",
  "Punch_Cross",
  "Sword_Attack",
  "Spell_Simple_Enter",
  "Spell_Simple_Idle_Loop",
  "Spell_Simple_Shoot",
  "Hit_Chest",
  "Jump_Loop",
  "Jump_Land",
  "Interact",
  "PickUp_Table",
  "Push_Loop",
  "Driving_Loop",
  "Swim_Fwd_Loop",
  "Swim_Idle_Loop",
  "Sitting_Idle_Loop",
  "Idle_Talking_Loop",
  "Dance_Loop",
];
const frames = [],
  info = { joints: map.map(([dst]) => "J_Bip_" + dst), clips: {} };
const quantize = (v) => Math.round(Math.max(-1, Math.min(1, v)) * 32767);
const pose = (tracks, frame) => {
  const q = {},
    p = {};
  function world(i) {
    if (q[i]) return;
    const n = file.nodes[i],
      t = tracks[i] || {},
      r = t.rotation,
      x = t.translation;
    q[i] = r
      ? new Quaternion().fromArray(r, Math.min(frame * 4, r.length - 4))
      : new Quaternion(...(n.rotation || [0, 0, 0, 1]));
    p[i] = x
      ? new Vector3().fromArray(x, Math.min(frame * 3, x.length - 3))
      : new Vector3(...(n.translation || [0, 0, 0]));
    const j = parent[i];
    if (j != null) {
      world(j);
      p[i].applyQuaternion(q[j]).add(p[j]);
      q[i].premultiply(q[j]);
    }
    q[i].normalize();
  }
  ids.forEach(world);
  return { p, q };
};
const rest = pose({}, 0);
for (const label of clips) {
  const a = file.animations.find((v) => v.name === label),
    tracks = {};
  let count = 0,
    time = 0;
  for (const { target, sampler } of a.channels) {
    if (target.path === "scale") continue;
    const { input, output } = a.samplers[sampler];
    const clock = floats(input);
    assert.ok(
      clock.length === 2 ||
        Math.abs(clock.at(-1) * 24 + 1 - clock.length) < 0.001,
    );
    count = Math.max(count, clock.length);
    time = Math.max(time, clock.at(-1));
    (tracks[target.node] ??= {})[target.path] = floats(output);
  }
  info.clips[label] = [frames.length, count, Math.round(time * 1000) / 1000];
  for (let k = 0; k < count; k++) {
    const { p, q } = pose(tracks, k),
      world = {};
    const hip = p[ids[0]].sub(rest.p[ids[0]]);
    frames.push(...[-hip.x, hip.y, -hip.z].map(quantize));
    for (const id of ids) {
      // Cancel the rest orientation in world space before reflecting the
      // forward axis by a 180 degree Y rotation. Recover VRM local rotations.
      const delta = q[id].multiply(rest.q[id].clone().invert());
      delta.x *= -1;
      delta.z *= -1;
      world[id] = delta;
      const par = world[parent[id]];
      const local = par ? par.clone().invert().multiply(delta) : delta;
      frames.push(...local.normalize().toArray().map(quantize));
    }
  }
}
const meta = Buffer.from(JSON.stringify(info));
const header = Buffer.alloc(8 + meta.length + (meta.length % 2));
header.write("ABM1");
header.writeUInt32LE(meta.length, 4);
meta.copy(header, 8);
const body = Buffer.alloc(frames.length * 2);
frames.forEach((v, i) => body.writeInt16LE(v, i * 2));
writeFileSync(entry.files[0], Buffer.concat([header, body]));
console.log(
  clips.length,
  "clips,",
  ids.length,
  "joints,",
  body.length + header.length,
  "bytes",
);
