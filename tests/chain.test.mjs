import test from "node:test";
import assert from "node:assert/strict";
import { GroundChain, linkTime } from "../src/combat/chain.ts";

const fighter = () => ({ gear: 0, job: 0, ground: true });
test("a ground finisher needs two hits and can only be spent once", () => {
  const a = fighter(),
    b = fighter(),
    chain = new GroundChain();
  const first = chain.start(a, b);
  assert.equal(chain.consume(a, b), undefined);
  chain.contact(a, b, first, true);
  assert.equal(chain.ready, false);
  chain.advance(a, b, linkTime - 0.01);
  chain.contact(a, b, chain.start(a, b), true);
  assert.equal(chain.ready, true);
  assert.equal(chain.remaining, linkTime);
  assert.ok(chain.consume(a, b));
  assert.equal(chain.consume(a, b), undefined);
  chain.contact(a, b, first, true);
  assert.equal(chain.hits, 0);
});
test("blocked attempts, expiry, loadout changes and airborne or interrupted actors void pending bolts", () => {
  for (const reason of [
    "block",
    "expire",
    "gear",
    "job",
    "replace",
    "death",
    "jump",
    "flight",
    "stun",
    "reset",
  ]) {
    const chain = new GroundChain(),
      a = fighter();
    let b = fighter();
    const shot = chain.start(a, b);
    chain.contact(a, b, shot, true);
    if (reason === "block") chain.contact(a, b, shot, false);
    if (reason === "gear") a.gear++;
    if (reason === "job") a.job++;
    if (reason === "replace") b = fighter();
    if (reason === "death") b.dead = true;
    if (reason === "jump") a.ground = false;
    if (reason === "flight") b.flight = true;
    if (reason === "stun") a.stun = 0.1;
    if (reason === "reset") chain.clear();
    chain.advance(a, b, reason === "expire" ? linkTime : 0);
    chain.contact(a, b, shot, true);
    assert.equal(chain.hits, 0, reason);
    assert.equal(chain.remaining, 0, reason);
  }
});
