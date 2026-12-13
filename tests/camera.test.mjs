import test from "node:test";
import assert from "node:assert/strict";
import { Vector3 } from "three";
import { Follow } from "../src/camera/follow.ts";
import { cfg } from "../src/save/profile.ts";

test("framing keeps the full hero and rival visible at typical ranges", () => {
  for (const aspect of [16 / 9, 9 / 16]) {
    const follow = new Follow(),
      cam = follow.cam;
    cam.aspect = aspect;
    const player = { p: new Vector3(), v: new Vector3() };
    for (const range of [0, 2, 7, 12, 30]) {
      follow.update(player, range ? { p: new Vector3(0, 0, -range) } : null, 1);
      cam.updateMatrixWorld();
      const foot = player.p.clone().project(cam);
      const head = new Vector3(0, 2.13, 0).project(cam);
      const opponent = new Vector3(0, 1, -range).project(cam);
      assert.ok(
        Math.max(
          Math.abs(opponent.x),
          Math.abs(head.x),
          Math.abs(foot.y),
          Math.abs(head.y),
        ) < 1,
      );
      assert.ok((head.y - foot.y) / 2 > (range ? 0.38 : 0.47));
    }
  }
});
test("camera distance is adjustable and boost doesn't lose the hero", () => {
  const follow = new Follow(),
    a = { p: new Vector3(), v: new Vector3(0, 0, -31) };
  follow.cam.aspect = 16 / 9;
  follow.update(a, null, 1);
  a.p.z -= 2;
  follow.update(a, null, 1 / 16);
  const close = follow.cam.position.distanceTo(a.p);
  assert.ok(close < 5.2);
  cfg.distance = 150;
  follow.update(a, null, 1);
  assert.ok(follow.cam.position.distanceTo(a.p) > close + 1.5);
  cfg.distance = 100;
});

import { extension } from "../src/animation/pose.ts";
import { attacks } from "../src/combat/rules.ts";
test("movement peaks at the hit window and settles before the next action", () => {
  for (const [, duration, wind] of Object.values(attacks)) {
    assert.equal(extension(0, wind, duration), 0);
    assert.ok(extension(wind, wind, duration) > 0.99);
    assert.ok(Math.abs(extension(duration, wind, duration)) < 0.001);
  }
});
