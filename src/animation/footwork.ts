import { Euler, MathUtils as M, Object3D, Quaternion, Vector3 } from "three";
import type { Fighter } from "../characters/fighter";

const tau = Math.PI * 2;
// Measured millimetres from each skinned sole, sampled at -0.18 (heel)
// through 1.44 radians (toe). The mechanical rig has a dedicated mixer.
const soles = [
  [9, 0, 40, 75, 103, 123, 135, 138, 132, 117],
  [9, 0, 35, 64, 87, 103, 112, 112, 104, 89],
  [6, 0, 21, 40, 53, 61, 61, 53, 38, 20],
  [6, 0, 21, 41, 55, 63, 64, 58, 44, 27],
  [],
  [14, 0, 54, 102, 143, 174, 195, 206, 206, 194],
  [9, 0, 46, 85, 117, 140, 154, 157, 150, 133],
  [10, 0, 36, 66, 90, 107, 116, 116, 109, 93],
  [6, 0, 22, 42, 56, 64, 65, 57, 42, 24],
  [6, 0, 18, 37, 51, 60, 62, 56, 44, 28],
];
function shoeLift(id: number, pitch: number) {
  const profile = soles[id],
    t = M.clamp(pitch / 0.18 + 1, 0, 9),
    i = Math.min(8, Math.floor(t));
  return 0.001 * M.lerp(profile[i], profile[i + 1], t - i);
}
const hip = new Vector3(),
  ankle = new Vector3(),
  axis = new Vector3(),
  pole = new Vector3();
const thigh = new Vector3(),
  shin = new Vector3(),
  source = new Vector3(),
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
  relaxed = 0;
  stepSide = 0;
  get cycle() {
    return this.phase;
  }
  get walk() {
    return (
      this.weight *
      (1 - this.run) *
      (1 - M.smoothstep(Math.abs(this.side), 0.22, 0.81)) *
      M.smoothstep(this.forward, 0.25, 0.83)
    );
  }
  get sway() {
    return Math.sin(tau * (this.phase - 0.025)) * this.walk * 0.034;
  }
  get settle() {
    return this.relaxed * (1 - this.weight);
  }
  private period = 1;
  private stance = 0.5;
  private run = 0;
  sprint = 0;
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
    const calm = floor && (a.npc || a.roaming) && !a.guard;
    this.relaxed = M.damp(this.relaxed, calm ? 1 : 0, calm ? 12 : 38, dt);
    if (this.relaxed < 0.001) this.relaxed = 0;
    this.run = M.smoothstep(this.speed, 2.25, 5.85);
    this.sprint = M.smoothstep(this.speed, 7.5, 16);
    const lateral = Math.abs(this.side);
    // Shorten the stride before slowing the cadence when creeping. One
    // Quaternius cycle runs from a left heel strike to the next one.
    const base = 1.08 + 0.5 * M.smoothstep(this.speed, 0.2, 1.58);
    // Keep the same contact distance as the source, and cover the extra
    // distance during flight. This keeps fast traversal below five steps/s.
    const stride = M.lerp(base, 3.82, this.run);
    const contact = stride * (1 - 0.256 * lateral);
    this.period = Math.max(contact, speed / 2.42);
    this.stance = (M.lerp(0.566, 0.241, this.run) * contact) / this.period;
    // George's mechanical rig has long reverse-jointed legs. Its original
    // walk and run contact distances differ from the humanoid clips.
    if (a.rig === 4)
      this.period = Math.max(M.lerp(2.48, 6.8, this.run), speed / 2.42);

    this.stepSide = 0;
    if (floor && real) {
      const last = this.phase;
      this.phase = (this.phase + dist / this.period) % 1;
      if (this.weight > 0.57 && this.speed > 0.37) {
        if (this.phase < last) this.stepSide = 1;
        else if (last < 0.5 && this.phase >= 0.5) this.stepSide = -1;
      }
    }
    if (a.wall) a.stride += dt * 13.4;
    else if (floor) a.stride = tau * this.phase + Math.PI * 0.5;
  }
  get crouch() {
    const load = 0.5 + 0.5 * Math.cos(tau * (this.phase * 2 - this.stance));
    const low = 0.5 + 0.5 * Math.cos(tau * 2 * (this.phase - 0.027));
    return (
      this.weight * M.lerp(0.036 + low * 0.095, 0.105 + load * 0.089, this.run)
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
        swing * (0.052 + 0.076 * this.run) +
        swing * swing * (0.079 + 0.218 * this.run + 0.15 * this.sprint) +
        0.027 * swing * Math.sin(t * tau) * (1 - this.run);
      const stance = sign * (0.085 + 0.013 * this.run + side * 0.24);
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
      // During the swing use the clip's actual ankle arc and knee flexion.
      // Bring the foot back to a deterministic target just before heel strike.
      const drive =
        M.smoothstep(this.forward, 0.25, 0.92) *
        (1 - M.smoothstep(side, 0.13, 0.64));
      const release =
        drive *
        M.smoothstep(t, 0.015, 0.26) *
        (1 - M.smoothstep(t, 0.72, 0.99));
      let flex = 0;
      if (release > 0) {
        q1.copy(pelvis.quaternion).multiply(upper.quaternion);
        q2.copy(q1).multiply(lower.quaternion);
        // Preserve the ankle moving from toe-off into dorsiflexion in swing.
        sole.copy(q2).multiply(foot.quaternion);
        flex = M.clamp(
          -Math.asin(M.clamp(2 * (sole.w * sole.x - sole.y * sole.z), -1, 1)),
          -0.36,
          1.44,
        );
        source
          .copy(lower.position)
          .applyQuaternion(q1)
          .add(hip)
          .add(rest.copy(foot.position).applyQuaternion(q2));
        ankle.z = M.lerp(ankle.z, source.z, 0.96 * release);
        ankle.x = M.lerp(ankle.x, source.x, 0.68 * release);
        const h0 = (baseAnkle - model.position.y) / model.scale.y;
        ankle.y = M.lerp(
          ankle.y,
          Math.max(h0, source.y),
          release * (0.66 + 0.18 * this.run),
        );
      }
      // Plant through the mid-stance, then rock from the heel onto the toes.
      const u = p / this.stance;
      const push = 0.39 + 0.21 * this.run,
        strike = 0.155 * (1 - this.run);
      const rock =
        t > 0
          ? M.lerp(push, -strike, M.smoothstep(t, 0.13, 0.79)) +
            0.3 * Math.sin(t * tau)
          : push * M.smoothstep(u, 0.69 + 0.135 * this.sprint, 1) -
            strike * (1 - M.smoothstep(u, 0, 0.24));
      const roll = M.lerp(
        swing * 0.55 * this.forward * Math.cos(t * 2.7),
        M.lerp(rock, flex, 0.86 * release),
        drive,
      );
      // The local forward axis of a VRM is -Z. Raise the joint by the arc
      // of the supporting end of the shoe so it cannot pitch through the floor.
      const height = shoeLift(a.rig, roll) * (scale / a.bodyScale);
      const neutral = (baseAnkle - model.position.y) / model.scale.y;
      const footScale = scale * model.scale.y;
      const clearance = height / footScale;
      ankle.y = Math.max(
        // Preserve clearance at mid-swing even with a long boot pitched down.
        neutral + clearance + (0.125 * swing * swing) / footScale,
        ankle.y + clearance * (1 - swing),
      );
      // Roll around the toe/heel touching the pavement instead of turning
      // the foot around a stationary ankle.
      const pivot =
        (roll > 0 ? 0.16 : -0.055) * (1 - Math.cos(roll)) +
        baseAnkle * scale * Math.sin(roll);
      ankle.z -=
        (drive *
          pivot *
          (1 - swing) *
          M.smoothstep(Math.abs(roll), 0.025, 0.1)) /
        (scale * model.scale.z);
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
      pole.set(-sign * (0.071 + side * 0.31) - this.side * 0.27, 0, -1);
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
      sole.setFromEuler(angles.set(-roll, sign * 0.077 + this.side * 0.19, 0));
      foot.quaternion.slerp(local.copy(q2).invert().multiply(sole), amt);
    }
  }
}
