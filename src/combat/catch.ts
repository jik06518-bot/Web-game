import { Vector3, MathUtils as M } from "three";
import type { Fighter } from "../characters/fighter";
import { reach, type Hand } from "../animation/hands";
import { blocked, inside } from "../physics/map";

export class Catch {
  t = 0;
  private forward: Vector3;
  private side: Vector3;
  private point = new Vector3();
  private hand: Hand;
  private other: Hand;
  constructor(
    public defender: Fighter,
    public attacker: Fighter,
    left: boolean,
  ) {
    defender.face(attacker.p);
    attacker.face(defender.p);
    this.forward = attacker.p.clone().sub(defender.p).setY(0).normalize();
    this.side = new Vector3(this.forward.z, 0, -this.forward.x).multiplyScalar(
      left ? -1 : 1,
    );
    // Keep the release directed into open space when beside a wall.
    const dest = attacker.p.clone().addScaledVector(this.side, 1.35);
    if (!inside(dest) || blocked(dest)) this.side.negate();
    this.hand = left ? "R" : "L";
    this.other = left ? "L" : "R";
    attacker.v.setScalar(0);
    defender.v.setScalar(0);
    defender.act("deflect", 0.283);
    attacker.act("caught", 0.31);
    attacker.stun = 0.69;
    defender.inv = 0.23;
    defender.guard = false;
  }
  advance(dt: number) {
    this.t += dt;
    const a = this.attacker;
    if (a.dead || this.defender.dead) return true;
    if (this.t < 0.178) return false;
    a.v.copy(this.side).multiplyScalar(8.7).addScaledVector(this.forward, 2.4);
    a.impactSide = this.hand === "R" ? 1 : -1;
    a.impactRise = 0;
    a.recoil = 0.32;
    return true;
  }
  align() {
    const a = this.attacker,
      b = this.defender;
    const sweep = M.smoothstep(this.t, 0.062, 0.183);
    if (a.avatar && "joint" in a.avatar && b.avatar && "joint" in b.avatar) {
      const from = a.avatar.joint[
        "J_Bip_" + this.other + "_UpperArm"
      ].getWorldPosition(new Vector3());
      b.avatar.joint["J_Bip_" + this.hand + "_UpperArm"].getWorldPosition(
        this.point,
      );
      this.point
        .lerp(from, 0.5)
        .addScaledVector(this.side, 0.034 + sweep * 0.163);
      this.point.y -= 0.03 + sweep * 0.113;
    } else {
      this.point
        .copy(b.p)
        .lerp(a.p, 0.5)
        .addScaledVector(this.side, 0.226 + sweep * 0.134);
      this.point.y += 1.46 - 0.13 * sweep;
    }
    // At full reach the palms meet. Blend out before the simulation
    // separates the roots, so neither arm stretches after release.
    const weight = 1 - M.smoothstep(this.t, 0.137, 0.183);
    reach(a, this.other, this.point, weight);
    reach(b, this.hand, this.point, weight);
  }
}
