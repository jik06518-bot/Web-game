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
