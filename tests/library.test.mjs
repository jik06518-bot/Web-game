import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { parseMotion } from "../src/animation/library.ts";
import { attacks, timing } from "../src/combat/rules.ts";
test("retargeted Quaternius rotations are complete and normalized", async () => {
  const b = await readFile("public/assets/actions.bin");
  const data = b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
  const { keys, joints, stride, clips } = parseMotion(data);
  assert.equal(joints.length, 20);
  assert.equal(Object.keys(clips).length, 26);
  for (const [name, [start, n]] of Object.entries(clips)) {
    for (let f = 0; f < n; f++)
      for (let i = 3; i < stride; i += 4) {
        const base = start + f * stride + i;
        assert.ok(
          Math.abs(Math.hypot(...keys.subarray(base, base + 4)) / 32767 - 1) <
            0.0001,
          name,
        );
      }
  }
  assert.throws(() => parseMotion(data.slice(0, -2)));
});
test("all gear actions hit before recovery, enemies have a visible lead", () => {
  for (const a of Object.keys(attacks))
    for (let k = 0; k < 6; k++) {
      for (const hero of [true, false]) {
        const { wind, length } = timing(a, k, hero);
        assert.ok(wind > 0 && wind < length - 0.04);
        if (!hero) assert.ok(wind >= 0.2);
      }
    }
  assert.ok(timing("left", 0, true).wind < 0.09);
});
