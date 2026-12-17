import { MathUtils as M, Object3D, Quaternion, Vector3 } from "three";
import type { Fighter } from "../characters/fighter";

export type Hand = "L" | "R";
const vec = () => new Vector3();
const a = vec(),
  b = vec(),
  c = vec(),
  d = vec(),
  e = vec(),
  target = vec(),
  axis = vec(),
  pole = vec();
const q = new Quaternion(),
  rotation = new Quaternion(),
  delta = new Quaternion();

function aim(bone: Object3D, from: Vector3, to: Vector3, weight: number) {
  // Conjugate the world displacement by the parent rotation to obtain the
  // new local orientation. This preserves bind roll and finger articulation.
  bone.parent!.getWorldQuaternion(q);
  delta.setFromUnitVectors(from.normalize(), to.normalize());
  rotation
    .copy(q)
    .invert()
    .multiply(delta)
    .multiply(q)
    .multiply(bone.quaternion);
  bone.quaternion.slerp(rotation, weight);
}
// Called after normal pose/clip blending, only while both actors share a
// contact point or a hand socket is needed for an interaction.
export function reach(f: Fighter, hand: Hand, point: Vector3, weight = 1) {
  const rig = f.avatar;
  if (!rig || !("joint" in rig) || weight <= 0) return;
  const prefix = "J_Bip_" + hand + "_";
  const upper = rig.joint[prefix + "UpperArm"],
    lower = rig.joint[prefix + "LowerArm"],
    wrist = rig.joint[prefix + "Hand"];
  upper.getWorldPosition(a);
  lower.getWorldPosition(b);
  wrist.getWorldPosition(c);
  const u = b.distanceTo(a),
    v = c.distanceTo(b);
  axis.subVectors(point, a);
  const length = M.clamp(axis.length(), Math.abs(u - v) + 0.002, u + v - 0.002);
  axis.normalize();
  pole
    .set(hand === "L" ? 0.74 : -0.74, -1, -0.49)
    .applyQuaternion(f.root.quaternion);
  pole.addScaledVector(axis, -pole.dot(axis)).normalize();
  const along = (length * length + u * u - v * v) / (2 * length);
  target.copy(a).addScaledVector(axis, length);
  const bend = Math.sqrt(Math.max(0, u * u - along * along));
  d.copy(axis).multiplyScalar(along).addScaledVector(pole, bend);
  aim(upper, b.sub(a), d, weight);
  lower.getWorldPosition(b);
  wrist.getWorldPosition(c);
  aim(lower, c.sub(b), e.subVectors(target, b), weight);
  if (hand === "R") rig.kit?.update(0);
}

// Blend out before knockback separates the bodies. The shoulder and elbow
// keep their original length and the unarmed clip still drives the wind-up.
const contact = new Vector3();
export function aimPunch(attacker: Fighter, defender: Fighter) {
  const { gear, action, ground, flight, stun, dead, wind } = attacker;
  if (
    gear ||
    !ground ||
    flight ||
    stun ||
    dead ||
    !wind ||
    (action !== "left" && action !== "right" && action !== "finish") ||
    !defender.avatar ||
    !("joint" in defender.avatar)
  )
    return;
  const time = attacker.duration - attacker.timer;
  const weight =
    M.smoothstep(time / wind, 0.35, 0.97) *
    (1 - M.smoothstep(time - wind, 0.018, 0.12));
  if (!weight || attacker.p.distanceToSquared(defender.p) > 2.25) return;
  const joints = defender.avatar.joint;
  joints.J_Bip_C_UpperChest.getWorldPosition(contact);
  const rise = action === "finish";
  contact.y += rise
    ? 0.095 - 0.32 * (1 - M.smoothstep(time / wind, 0.6, 1))
    : -0.045;
  axis.subVectors(attacker.p, defender.p).setY(0).normalize();
  // The lunar rig has a shorter palm between the wrist joint and knuckles.
  const wristOffset = attacker.rig === 2 ? 0.029 : 0;
  contact.addScaledVector(
    axis,
    (defender.rig === 5 ? 0.347 : 0.24) - wristOffset,
  );
  reach(attacker, action === "left" ? "L" : "R", contact, weight);
}
