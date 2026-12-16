import test from "node:test";
import assert from "node:assert/strict";
import { Vector3, Scene } from "three";
import { Follow } from "../src/camera/follow.ts";
import { FixedClock } from "../src/engine/clock.ts";
import { districtPhysics } from "../src/engine/physics.ts";
import { solids } from "../src/physics/map.ts";
test("simulation stays at 60 Hz with bounded catch-up", () => {
  for (const rate of [30, 60, 120]) {
    const c = new FixedClock();
    let steps = 0;
    for (let f = 0; f < rate; f++) c.advance(1 / rate, () => steps++);
    assert.equal(steps, 60);
    c.advance(2, () => steps++);
    assert.equal(steps, 66);
  }
});
test("manual orbit retains lock then eases into follow", () => {
  const c = new Follow(),
    a = { p: new Vector3(), v: new Vector3() },
    b = { p: new Vector3(0, 0, -6) };
  c.update(a, b, 1);
  const original = c.yaw;
  c.steer(0.75, 0);
  c.update(a, b, 0.1);
  assert.ok(c.locked && Math.abs(original - c.yaw) > 0.2);
  for (let i = 0; i < 240; i++) c.update(a, b, 1 / 60);
  assert.ok(Math.abs(original - c.yaw) < 0.01);
});
test("Rapier capsule lands, stops at a wall, jumps and releases props", async () => {
  solids.push({ x: 0, z: -3, w: 3, d: 0.5, y: 5 });
  const scene = new Scene(),
    physics = await districtPhysics(scene);
  const p = { p: new Vector3(0, 2, 0), v: new Vector3(0, 0, -6), act() {} };
  for (let i = 0; i < 90; i++) physics.step(p, 1 / 60);
  assert.ok(p.ground);
  assert.ok(p.p.z < -2 && p.p.z > -2.5);
  p.v.y = 9;
  for (let i = 0; i < 18; i++) physics.step(p, 1 / 60);
  assert.ok(p.p.y > 1.3 && !p.ground);
  physics.dispose();
  solids.length = 0;
  assert.equal(scene.children.length, 0);
});

import { readFile } from "node:fs/promises";
import { prepareFleet, Vehicle, liveries } from "../src/engine/fleet.ts";
import { loopTraffic } from "../src/engine/traffic.ts";
async function loadVehicles() {
  const bytes = await readFile("public/assets/fleet.glb");
  await prepareFleet(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
  );
}
test("eight independently owned car meshes have four rolling wheels each", async () => {
  await loadVehicles();
  const names = new Set();
  for (const index of liveries.keys()) {
    const model = new Vehicle(index);
    assert.ok(model.geometry.boundingBox.min.y >= -0.001);
    assert.ok(model.halfLength < 2.4);
    names.add(model.name);
    const axle = model.geometry.getAttribute("_axle");
    const wheels = new Set(),
      steering = new Set();
    for (let i = 0; i < axle.count; i++) {
      if (!axle.getW(i)) continue;
      const hub = [axle.getX(i), axle.getZ(i)].join(",");
      wheels.add(hub);
      if (axle.getW(i) > 0) steering.add(hub);
    }
    assert.equal(wheels.size, 4);
    assert.equal(steering.size, 2);
    model.roll(3.4, 0.33, true);
    assert.deepEqual(model.motion.toArray(), [3.4, 0.33, 1, index]);
    model.dispose();
  }
  assert.equal(names.size, 8);
});
test("vehicles turn along the loop and maintain spacing", async () => {
  await loadVehicles();
  const scene = new Scene();
  const tick = loopTraffic(scene, [
    [-7, -13],
    [7, -13],
    [7, -26],
    [-7, -26],
  ]);
  tick(0);
  const initialAngle = scene.children[0].rotation.y;
  let turned = false;
  for (let frame = 0; frame < 360; frame++) {
    tick(frame / 30);
    const [a, b, c] = scene.children;
    turned ||= Math.abs(a.rotation.y - initialAngle) > 0.6;
    assert.ok(a.position.distanceTo(b.position) > 5);
    assert.ok(a.position.distanceTo(c.position) > 5);
    assert.ok(b.position.distanceTo(c.position) > 5);
  }
  assert.ok(turned);
});

import { blocked, occluded } from "../src/physics/map.ts";
test("a street canopy keeps a walkable gap and stops the follow camera", () => {
  solids.push({
    x: 16,
    z: 14,
    w: 5.5,
    d: 5.7,
    y: 14,
    canopy: { x: 9.56, y: 3.02, w: 1.06, d: 4.42 },
  });
  try {
    const p = new Vector3(9, 3, 14);
    assert.equal(blocked(p), false);
    assert.equal(occluded(p), true);
    p.y = 1.6;
    assert.equal(occluded(p), false);
  } finally {
    solids.pop();
  }
});

test("foundry overhead volumes let a capsule walk underneath but stop flight", async () => {
  const region = [{ x: 0, z: -4, w: 4, d: 1, base: 4, y: 11 }];
  const scene = new Scene();
  const district = await districtPhysics(scene, region, false);
  const actor = {
    p: new Vector3(),
    v: new Vector3(0, 0, -6),
    act() {},
    flight: false,
  };
  for (let i = 0; i < 80; i++) district.step(actor, 1 / 60);
  assert.ok(actor.p.z < -7);
  actor.p.set(0, 6, 0);
  actor.flight = true;
  actor.v.set(0, 0, -6);
  for (let i = 0; i < 80; i++) district.step(actor, 1 / 60);
  assert.ok(actor.p.z > -3 && actor.p.z < -2.4);
  district.dispose();
});
test("the camera looks over a market counter without rotating movement", () => {
  solids.push({ x: 8.72, z: 70.03, y: 1.48, w: 2.53, d: 1.91 });
  solids.push({ x: 8.72, z: 70.03, base: 2.8, y: 4.19, w: 2.55, d: 2.18 });
  try {
    const cam = new Follow(),
      a = { p: new Vector3(11, 0.01, 72), v: new Vector3() };
    cam.yaw = -2.62;
    cam.pitch = -0.09;
    cam.update(a, null, 1);
    assert.ok(cam.cam.position.distanceTo(cam.focus) > 1.61);
    assert.ok(!occluded(cam.cam.position));
    cam.cam.aspect = 16 / 9;
    cam.cam.updateProjectionMatrix();
    cam.cam.updateMatrixWorld();
    for (const y of [0.35, 1.35, 2.1]) {
      const body = a.p.clone();
      body.y = y;
      const ndc = body.clone().project(cam.cam);
      assert.ok(
        Math.abs(ndc.x) < 0.92 && Math.abs(ndc.y) < 1.02,
        "body in frame",
      );
      const torso = a.p.clone();
      torso.y = 1.86;
      for (let j = 1; j <= 9; j++)
        assert.ok(
          !occluded(cam.cam.position.clone().lerp(torso, j / 10)),
          "clear view of torso",
        );
    }
    assert.equal(cam.yaw, -2.62);
  } finally {
    solids.pop();
    solids.pop();
  }
});
