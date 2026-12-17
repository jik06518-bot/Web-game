import test from "node:test";
import assert from "node:assert/strict";
import { beamPower, rank, attacks } from "../src/combat/rules.ts";
import { floor, blocked, move, solids } from "../src/physics/map.ts";
import { Vector3 } from "three";
test("full charge has capped cost, range, damage and radius", () => {
  const full = beamPower(1.6);
  for (const key of Object.keys(full))
    assert.ok(full[key] > beamPower(0.5)[key]);
  assert.equal(full.damage, 69);
  assert.equal(full.energy, 46);
  assert.deepEqual(beamPower(12), full);
  assert.deepEqual(beamPower(-1), beamPower(0));
});
test("all hit windows open before recovery", () => {
  for (const [, duration, wind, reach] of Object.values(attacks))
    assert.ok(wind > 0 && wind < duration && reach > 0);
});
test("rank tracks accuracy, defense, combo and time", () => {
  const best = rank(9, 11, 11, 11, 0, 2);
  assert.equal(best.rank, "SSS");
  assert.equal(rank(100, 0, 0, 0, 99, 0).rank, "D");
  for (const args of [
    [50, 11, 11, 11, 0, 2],
    [9, 1, 11, 11, 0, 2],
    [9, 11, 1, 11, 0, 2],
    [9, 11, 11, 11, 50, 2],
    [9, 11, 11, 11, 0, 0],
  ])
    assert.ok(rank(...args).score < best.score);
});
test("landing on a sky platform from above, crossing below it", () => {
  assert.equal(floor(64, -18, 0), 0);
  const a = { p: new Vector3(64, 22.01, -18), v: new Vector3(0, -1, 0) };
  move(a, 1 / 30);
  assert.equal(a.p.y, 22);
  assert.ok(a.ground);
});
test("walls stop horizontal movement, rooftops support landing", () => {
  solids.push({ x: 4, z: 0, w: 1, d: 1, y: 6 });
  const a = { p: new Vector3(2.7, 0, 0), v: new Vector3(8, 0, 0) };
  move(a, 1 / 60);
  assert.equal(a.p.x, 2.7);
  assert.ok(!blocked(new Vector3(4, 6, 0)));
  assert.equal(floor(4, 0, 6), 6);
  solids.pop();
});

import { climb, wallAt } from "../src/physics/parkour.ts";
test("parkour attaches to each facade, traverses, vaults and leaps away", () => {
  solids.push({ x: 0, z: 0, w: 4, d: 4, y: 10 });
  for (const n of [
    new Vector3(1, 0, 0),
    new Vector3(-1, 0, 0),
    new Vector3(0, 0, 1),
    new Vector3(0, 0, -1),
  ]) {
    const p = n.clone().multiplyScalar(4.6);
    const a = {
      p,
      v: new Vector3(),
      stamina: 100,
      act(k) {
        this.key = k;
      },
    };
    assert.equal(wallAt(p, n), null);
    a.wall = wallAt(p, n.clone().negate());
    assert.ok(a.wall);
    climb(a, 0.4, -1, false, 0.1);
    assert.equal(p.y, 1);
    climb(a, 0, -1, true, 0.02);
    assert.equal(a.wall, null);
    assert.ok(a.v.dot(n) > 0 && a.v.y > 0);
    a.wall = wallAt(p, n.clone().negate());
    a.p.y = 9.9;
    climb(a, 0, -1, false, 0.02);
    assert.equal(a.wall, null);
    assert.ok(a.p.y > 10 && !blocked(a.p));
    assert.equal(a.key, "vault");
  }
  solids.pop();
});

test("rotated walls support a sideways climb and a vault in local coordinates", () => {
  const yaw = Math.PI / 4;
  const normal = new Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
  const tangent = new Vector3(0, 1, 0).cross(normal);
  const center = new Vector3(35, 0, -10);
  solids.push({ x: center.x, z: center.z, w: 5.5, d: 5.5, y: 5.45, yaw });
  try {
    const p = center.clone().addScaledVector(normal, 6);
    assert.ok(!blocked(p));
    assert.equal(floor(p.x, p.z), 0);
    const wall = wallAt(p, normal.clone().negate());
    assert.ok(wall?.normal.distanceTo(normal) < 1e-6);
    const a = { p, wall, v: new Vector3(), stamina: 90, act() {} };
    climb(a, 1, -1, false, 0.1);
    assert.ok(Math.abs(p.clone().sub(center).dot(tangent) - 0.7) < 1e-6);
    assert.ok(Math.abs(p.dot(normal) - wall.plane - 0.31) < 1e-6);
    for (let i = 0; i < 5; i++) climb(a, 0, -1, false, 0.1);
    assert.equal(a.wall, null);
    assert.equal(floor(p.x, p.z), 5.45);
    assert.ok(!blocked(p));
  } finally {
    solids.pop();
  }
});
