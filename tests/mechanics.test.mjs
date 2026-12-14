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

import { loopTraffic } from "../src/engine/traffic.ts";
test("vehicles turn along the loop and maintain spacing", () => {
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
