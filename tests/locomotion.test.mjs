import test from "node:test";
import assert from "node:assert/strict";
import { Vector3, Scene } from "three";
import { steerVelocity, JumpWindow } from "../src/engine/locomotion.ts";
import { move, solids } from "../src/physics/map.ts";
import { districtPhysics } from "../src/engine/physics.ts";
import { climb, wallAt } from "../src/physics/parkour.ts";
const dt = 1 / 60;
test("bounded acceleration, reversal and airborne inertia", () => {
  const v = new Vector3(),
    dir = new Vector3(1, 0, 1).normalize();
  steerVelocity(v, dir, 23, true, false, dt);
  assert.ok(v.length() <= 73 * dt + 1e-6);
  for (let i = 0; i < 32; i++) steerVelocity(v, dir, 23, true, false, dt);
  assert.ok(v.length() > 22);
  steerVelocity(v, dir.negate(), 23, true, false, dt);
  assert.ok(v.dot(dir) < 0);
  const air = v.clone();
  for (let i = 0; i < 18; i++) {
    steerVelocity(v, new Vector3(), 7, true, false, dt);
    steerVelocity(air, new Vector3(), 7, false, false, dt);
  }
  assert.ok(v.length() < 0.5 && air.length() > 10);
});
test("late ledge jump preserves double jump and a third press buffers only to landing", () => {
  const j = new JumpWindow();
  j.step(true, false, dt);
  assert.equal(j.step(false, true, 0.07), 9);
  assert.equal(j.step(false, true, dt), 8.2);
  assert.equal(j.step(false, true, dt), 0);
  assert.equal(j.step(true, false, 0.08), 9);
  assert.equal(j.step(false, true, dt), 8.2);
  j.step(false, true, dt);
  assert.equal(j.step(true, false, 0.13), 0);
});
test("both motors record impact once, stop at ceilings and slide along walls", async () => {
  const box = { x: 4, z: 0, w: 1, d: 8, y: 4 };
  solids.push(box);
  const physics = await districtPhysics(new Scene(), solids, false);
  try {
    for (const step of [move, physics.step]) {
      const a = {
        p: new Vector3(0, 2, 0),
        v: new Vector3(6, 0, 1),
        flight: false,
        ground: false,
        impact: 0,
      };
      for (let i = 0; i < 60; i++) step(a, dt);
      assert.ok(a.ground && a.impact > 0 && a.impact < 1);
      assert.ok(a.p.x < 3 && Math.abs(a.v.x) < 0.05 && a.p.z > 0.9);
      a.impact = 0;
      step(a, dt);
      assert.equal(a.impact, 0);
      a.p.y = 85.99;
      a.v.y = 12;
      a.flight = true;
      step(a, dt);
      assert.equal(a.v.y, 0);
    }
  } finally {
    physics.dispose();
    solids.pop();
  }
});
test("stationary grip settles and an obstructed roof cannot pull through a taller wall", () => {
  solids.push(
    { x: 0, z: 0, w: 4, d: 4, y: 10 },
    { x: 0, z: 3, w: 1, d: 0.5, y: 18 },
  );
  try {
    const p = new Vector3(0, 9, 4.7);
    const a = {
      p,
      v: new Vector3(),
      wall: wallAt(p, new Vector3(0, 0, -1)),
      stamina: 100,
    };
    for (let i = 0; i < 40; i++) climb(a, 0, 0, false, dt);
    assert.ok(a.v.length() < 0.001);
    for (let i = 0; i < 30; i++) climb(a, 0, -1, false, dt);
    assert.ok(a.wall && !a.wall.mantle && a.p.z > 4 && a.p.y < 10);
  } finally {
    solids.splice(-2);
  }
});
