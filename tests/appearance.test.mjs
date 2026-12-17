import { test } from "node:test";
import assert from "node:assert/strict";
import { appearance, rigFor, hats } from "../src/save/appearance.ts";

test("legacy profiles keep all ten original rigs and headwear", () => {
  for (let id = 0; id < 10; id++) {
    const look = appearance(id);
    assert.equal(rigFor(id, look.body), id);
    assert.equal(look.hat, [0, 0, 0, 3, 0, 5, 6, 7, 0, 0][id]);
    assert.deepEqual(
      appearance(id, { body: "unknown", coat: 99, hair: -1, hat: 17 }),
      look,
    );
  }
  assert.equal(appearance(0, { body: "robot" }).body, "male");
  assert.deepEqual(appearance(4, null), appearance(4));
});

test("human looks are distinct supplied rigs for each role and save every accessory", () => {
  for (let id = 0; id < 10; id++) {
    assert.ok([0, 5, 6].includes(rigFor(id, "male")));
    assert.ok([1, 2, 3, 7, 8, 9].includes(rigFor(id, "female")));
    for (const hat of hats) {
      const look = { body: "female", coat: 2, hair: 5, hat };
      assert.deepEqual(appearance(id, JSON.parse(JSON.stringify(look))), look);
    }
  }
});
