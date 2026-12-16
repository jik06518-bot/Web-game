import test from "node:test";
import assert from "node:assert/strict";
import { blocks } from "../src/world/blocks.ts";
import { avenues, clockCity, includes } from "../src/world/layout.ts";

test("the four new neighbourhoods have separated footprints and a clear street network", () => {
  assert.equal(new Set(blocks.map((o) => o.district)).size, 4);
  assert.ok(blocks.length >= 65);
  for (const [i, { x, z, w, d }] of blocks.entries()) {
    const id = x + "," + z;
    for (const s of [-1, 1])
      assert.ok(
        includes(clockCity, x + (s * w) / 2, z + (s * d) / 2, 0.5),
        id + " boundary",
      );
    assert.ok(Math.abs(z + 32) > d / 2 + 5.4, id + " canal");
    for (const [a, b, c, e] of avenues) {
      const along = Math.max(a - x, x - c) - w / 2;
      const across = Math.max(b - z, z - e) - d / 2;
      assert.ok(
        Math.max(along, across) >= 5.65,
        id + " street " + [a, b, c, e],
      );
    }
    for (const other of blocks.slice(i + 1))
      assert.ok(
        Math.abs(x - other.x) >= (w + other.w) / 2 + 1 ||
          Math.abs(z - other.z) >= (d + other.d) / 2 + 1,
        id + " overlaps " + [other.x, other.z],
      );
  }
});
