import test from "node:test";
import assert from "node:assert/strict";
import { CityRoutes, lengthOf } from "../src/world/routes.ts";
import { places, avenues, bridges } from "../src/world/layout.ts";
import { blocks } from "../src/world/blocks.ts";

const routes = new CityRoutes(
  blocks.map((o) => ({ ...o, w: o.w / 2, d: o.d / 2, y: 10 })),
);
test("all city destinations connect, stay on streets and cross the canal on bridges", () => {
  for (const [i, start] of places.entries())
    for (const [j, end] of places.entries()) {
      if (i === j) continue;
      const path = routes.route(start, j);
      assert.deepEqual(path[0], { x: start.x, z: start.z });
      assert.deepEqual(path.at(-1), { x: end.x, z: end.z });
      for (let k = 1; k < path.length; k++) {
        const a = path[k - 1],
          b = path[k];
        const n = Math.hypot(b.x - a.x, b.z - a.z);
        assert.ok(n > 0 && (b.x === a.x || b.z === a.z));
        for (let q = 1; q < n; q++) {
          const x = a.x + (q * (b.x - a.x)) / n,
            z = a.z + (q * (b.z - a.z)) / n;
          if (z === -32) assert.ok(bridges.includes(x));
          assert.ok(
            avenues.some(
              ([l, t, r, h]) => x >= l && x <= r && z >= t && z <= h,
            ),
            JSON.stringify({ i, j, x, z, path }),
          );
        }
      }
    }
  assert.equal(lengthOf(routes.route(places[0], 7)), 74);
  assert.equal(lengthOf(routes.route(places[0], 5)), 156);
  assert.deepEqual(routes.route(places[0], -1), []);
});
test("foot approach goes around ground barriers and under awnings", () => {
  const walls = [
    { x: 6, z: 28, w: 2, d: 4, y: 9 },
    { x: 2, z: 33, w: 2, d: 18, y: 5, base: 3 },
  ];
  const path = new CityRoutes(walls).route({ x: 10, z: 28 }, 0);
  assert.ok(path.some((p) => Math.abs(p.z - 28) > 4 && p.x >= 8));
  assert.ok(path.every((p) => Math.abs(p.x - 6) > 2 || Math.abs(p.z - 28) > 4));
});

import { Controls } from "../src/input/controls.ts";
test("menu shortcuts survive slow frames once while combat inputs expire", () => {
  const keys = Object.create(Controls.prototype);
  keys.queue = new Map([
    ["KeyM", performance.now() - 100],
    ["KeyJ", performance.now() - 100],
  ]);
  assert.equal(keys.menuKey("KeyM"), true);
  assert.equal(keys.menuKey("KeyM"), false);
  assert.equal(keys.tap("KeyJ"), false);
});
