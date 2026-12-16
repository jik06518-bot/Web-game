import { Euler, MathUtils as M, Object3D, Quaternion, Vector3 } from "three";
import type { Fighter } from "../characters/fighter";

const tau = Math.PI * 2;
const hip = new Vector3(),
  ankle = new Vector3(),
  axis = new Vector3(),
  pole = new Vector3();
const thigh = new Vector3(),
  shin = new Vector3(),
  rest = new Vector3();
const q1 = new Quaternion(),
  q2 = new Quaternion(),
  local = new Quaternion(),
  sole = new Quaternion(),
  angles = new Euler();

/**
 * Locomotion in the fighter's +Z frame. Phase advances in metres, not render frames.
 * Only grounded movement drives the ankles. The attack and flight poses own them otherwise.
 */
export class Footwork {
  weight = 0;
  forward = 1;
  side = 0;
  speed = 0;
  private first = true;
  private x = 0;
  private z = 0;
  private phase = 0;
  private period = 1;
  private stance = 0.5;
  private run = 0;
  private sprint = 0;
  advance(a: Fighter, dt: number) {
    const c = Math.cos(a.root.rotation.y),
      s = Math.sin(a.root.rotation.y);
    const dx = a.p.x - this.x,
      dz = a.p.z - this.z;
    this.x = a.p.x;
    this.z = a.p.z;
    const dist = Math.hypot(dx, dz);
    // Respawns, gates, blinks and climbing transitions must not drive a huge step.
    const real = !this.first && dt > 0 && dist < Math.max(1.05, dt * 40);
    this.first = false;
    const vx = real ? dx / dt : a.v.x,
      vz = real ? dz / dt : a.v.z;
    const speed = Math.hypot(vx, vz);
    const blend = 1 - Math.exp(-dt * 21);
    if (speed > 0.08) {
      this.side = M.lerp(this.side, (vx * c - vz * s) / speed, blend);
      this.forward = M.lerp(this.forward, (vz * c + vx * s) / speed, blend);
    }
    const floor =
      a.ground &&
      !a.wall &&
      !a.flight &&
      !a.dead &&
      !a.stun &&
      !a.charge &&
      !a.action;
    this.speed = M.damp(this.speed, speed, 23, dt);
    const moving = floor ? M.smoothstep(this.speed, 0.13, 0.95) : 0;
    this.weight = M.damp(this.weight, moving, floor ? 25 : 47, dt);
    if (this.weight < 0.001) this.weight = 0;
    this.run = M.smoothstep(this.speed, 2.1, 6.35);
    this.sprint = M.smoothstep(this.speed, 8, 21);
    const lateral = Math.abs(this.side);
    this.period =
      (1.67 + 1.57 * this.run + 2.67 * this.sprint) * (1 - 0.256 * lateral);
    this.stance = 0.541 - 0.239 * this.run - 0.148 * this.sprint;
    if (floor && real) this.phase = (this.phase + dist / this.period) % 1;
    if (a.wall) a.stride += dt * 13.4;
    else if (floor) a.stride = tau * this.phase + Math.PI * 0.5;
  }
  get crouch() {
    const load = 0.5 + 0.5 * Math.cos(tau * (this.phase * 2 - this.stance));
    return (
      this.weight *
      (0.099 + this.run * 0.071 + load * (0.016 + 0.023 * this.run))
    );
  }
  /**
   * Two-bone IK in each avatar's unscaled bind space. Retargeting keeps the VRM rest
   * offsets, including non-vertical shin bones and nonuniform scales on heavy builds.
   */
  plant(
    a: Fighter,
    j: Record<string, Object3D>,
    model: Object3D,
    baseAnkle: number,
  ) {
    if (!this.weight) return;
    const pelvis = j.J_Bip_C_Hips,
      scale = a.root.scale.y;
    const amt = this.weight,
      side = Math.abs(this.side);
    for (const sign of [-1, 1]) {
      const key = sign === 1 ? "J_Bip_L_" : "J_Bip_R_";
      const upper = j[key + "UpperLeg"],
        lower = j[key + "LowerLeg"],
        foot = j[key + "Foot"];
      const p = (this.phase + (sign === 1 ? 0 : 0.5)) % 1;
      const t = M.clamp((p - this.stance) / (1 - this.stance), 0, 1);
      const swing = Math.sin(t * Math.PI);
      // The stance foot travels backwards exactly as fast as the pelvis travels forward.
      // Choose a matching release velocity at both ends of the airborne recovery.
      const sweep =
        t * t * (3 - 2 * t) -
        0.5 +
        ((1 - this.stance) / this.stance) *
          Math.exp(-(6 + 10 * this.sprint) * t * (1 - t)) *
          t *
          (1 - t) *
          (2 * t - 1);
      const along =
        this.period *
        this.stance *
        (p <= this.stance ? 0.5 - p / this.stance : sweep);
      const lift =
        swing * (0.049 + 0.079 * this.run) +
        swing * swing * (0.096 + 0.201 * this.run + 0.15 * this.sprint);
      const stance = sign * (0.152 + side * 0.213);
      const x = stance + along * this.side;
      const z = along * this.forward + sign * 0.164 * side - 0.024;
      hip
        .copy(upper.position)
        .applyQuaternion(pelvis.quaternion)
        .add(pelvis.position);
      ankle.set(
        -x / (model.scale.x * scale),
        (baseAnkle + lift / scale - model.position.y) / model.scale.y,
        -z / (model.scale.z * scale),
      );
      axis.subVectors(ankle, hip);
      const l1 = lower.position.length(),
        l2 = foot.position.length();
      const d = M.clamp(
        axis.length(),
        Math.abs(l1 - l2) + 0.001,
        l1 + l2 - 0.001,
      );
      axis.normalize();
      // Project the knee's preferred forward/out direction off the hip-to-ankle line.
      pole.set(-sign * (0.19 + side * 0.22) - this.side * 0.27, 0, -1);
      pole.addScaledVector(axis, -pole.dot(axis)).normalize();
      const reach = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
      const rise = Math.sqrt(Math.max(0, l1 * l1 - reach * reach));
      thigh.copy(axis).multiplyScalar(reach).addScaledVector(pole, rise);
      shin.copy(axis).multiplyScalar(d).sub(thigh);
      q1.setFromUnitVectors(
        rest.copy(lower.position).normalize(),
        thigh.normalize(),
      );
      q2.setFromUnitVectors(
        rest.copy(foot.position).normalize(),
        shin.normalize(),
      );
      upper.quaternion.slerp(
        local.copy(pelvis.quaternion).invert().multiply(q1),
        amt,
      );
      lower.quaternion.slerp(local.copy(q1).invert().multiply(q2), amt);
      const roll =
        swing * (0.11 + this.run * 0.44) * this.forward * Math.cos(t * 2.7);
      sole.setFromEuler(angles.set(-roll, sign * 0.109 + this.side * 0.19, 0));
      foot.quaternion.slerp(local.copy(q2).invert().multiply(sole), amt);
    }
  }
}
