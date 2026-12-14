import { gripDistance } from "../physics/parkour.ts";
import { MathUtils as M, Quaternion, Vector3 } from "three";
import type { Fighter } from "../characters/fighter";
import type { Object3D } from "three";
import type { Avatar } from "../characters/avatar";

const tau = 2 * Math.PI;
// Temporary values shared by sequential CPU rig updates. All IK is in model
// space, so camera, actor yaw, costume and stage transforms don't affect reach.
const direction = new Vector3(),
  pole = new Vector3(),
  joint = new Vector3(),
  tip = new Vector3(),
  rest = new Vector3();
const upperQ = new Quaternion(),
  lowerQ = new Quaternion(),
  local = new Quaternion(),
  parentQ = new Quaternion();

export class Gait {
  phase = 0;
  weight = 0;
  grip = 0;
  forward = 0;
  side = 0;
  bank = 0;
  pitch = 0;
  duty = 0.5;
  cycleLength = 0;
  private prevX = 0;
  private prevZ = 0;

  advance(a: Fighter, speed: number, dt: number) {
    const yaw = a.root.rotation.y,
      c = Math.cos(yaw),
      s = Math.sin(yaw);
    const dx = a.v.x - this.prevX,
      dz = a.v.z - this.prevZ;
    this.prevX = a.v.x;
    this.prevZ = a.v.z;
    const free = !a.busy && !a.charge && !a.wall;
    const ground = free && a.ground && !a.flight;
    const limit = 1 / Math.max(0.001, dt) / 85;
    this.bank = M.damp(
      this.bank,
      free
        ? M.clamp((dx * c - dz * s) * limit, -1, 1) * (a.flight ? 0.42 : 0.23)
        : 0,
      11,
      dt,
    );
    this.pitch = M.damp(
      this.pitch,
      ground ? M.clamp((dx * s + dz * c) * limit, -1, 1) * 0.19 : 0,
      12,
      dt,
    );
    this.weight = M.damp(
      this.weight,
      ground ? M.smoothstep(speed, 0.08, 1.1) : 0,
      ground ? 20 : 34,
      dt,
    );
    this.grip = M.damp(this.grip, a.wall && !a.wall.mantle ? 1 : 0, 26, dt);
    if (speed > 0.08) {
      this.side = M.damp(this.side, (a.v.x * c - a.v.z * s) / speed, 24, dt);
      this.forward = M.damp(
        this.forward,
        (a.v.x * s + a.v.z * c) / speed,
        24,
        dt,
      );
    }
    const run = M.smoothstep(speed, 2.1, 6);
    // Keep a finite recovery interval at high speed. At superhuman speeds
    // lengthen the airborne part instead of cycling the legs arbitrarily fast.
    const hz = Math.min(
      3.35,
      Math.min(speed * 1.1, 0.74 + speed * 0.25) + run * 0.12,
    );
    if (ground && hz > 0) this.cycleLength = speed / hz;
    this.duty = Math.min(
      M.lerp(0.55, 0.32, run),
      (0.9 - 0.31 * Math.abs(this.side)) / Math.max(0.01, this.cycleLength),
    );
    if (a.wall) {
      const cross = a.wall.normal.z * a.v.x - a.wall.normal.x * a.v.z;
      const travel = Math.abs(a.v.y) > Math.abs(cross) ? a.v.y : cross;
      this.phase = M.euclideanModulo(
        this.phase + dt * M.clamp(travel / 3.6, -2.5, 2.5),
        1,
      );
    } else if (ground) {
      this.phase = (this.phase + dt * hz) % 1;
    }
    a.stride = tau * this.phase;
  }

  arm(avatar: Avatar, sign: number, side: string) {
    if (this.grip < 0.001) return;
    const a = avatar.actor,
      j = avatar.joint;
    const upper = j["J_Bip_" + side + "_UpperArm"],
      forearm = j["J_Bip_" + side + "_LowerArm"],
      hand = j["J_Bip_" + side + "_Hand"];
    // Read the animated shoulder in model space without traversing the mesh.
    direction.copy(upper.position);
    parentQ.identity();
    for (let b = upper.parent; b && b !== avatar.root; b = b.parent) {
      direction.applyQuaternion(b.quaternion).add(b.position);
      parentQ.premultiply(b.quaternion);
    }
    const reach = sign * Math.sin(a.stride);
    const scale = avatar.root.scale.x;
    direction.x = (-sign * 0.24) / scale - direction.x;
    direction.y = (0.08 + 0.235 * reach) / scale;
    direction.z =
      -(gripDistance - 0.058 - 0.05 * Math.max(0, sign * Math.cos(a.stride))) /
        (scale * a.root.scale.x) -
      direction.z;
    pole.set(-sign * 0.75, -1, 0.21);
    solve(upper, forearm, hand, parentQ, this.grip);
    local.setFromAxisAngle(rest.set(0, 0, 1), -sign * 1.35);
    hand.quaternion.slerp(local.premultiply(lowerQ.invert()), this.grip);
  }

  // Solve the thigh and shin against the avatar's actual bind lengths.
  // During support the ankle moves opposite the measured local velocity.
  leg(avatar: Avatar, sign: number, side: string) {
    const weight = Math.max(this.weight, this.grip);
    if (weight < 0.001) return;
    const a = avatar.actor,
      j = avatar.joint,
      hip = j.J_Bip_C_Hips;
    const thigh = j["J_Bip_" + side + "_UpperLeg"],
      calf = j["J_Bip_" + side + "_LowerLeg"],
      foot = j["J_Bip_" + side + "_Foot"];
    const phase = (this.phase + (sign === 1 ? 0 : 0.5)) % 1;
    const swing = M.clamp((phase - this.duty) / (1 - this.duty), 0, 1);
    const arch = Math.sin(Math.PI * swing) ** 2;
    const lift = arch * (1.85 - 0.85 * arch);
    const travel =
      this.cycleLength * (this.duty * 0.5 - phase + M.smoothstep(swing, 0, 1));
    const scale = avatar.root.scale.x,
      stride = M.clamp(travel, -0.62, 0.62) / (scale * a.root.scale.x);
    const clearance = lift * (0.094 + 0.24 * M.smoothstep(a.pace, 0.25, 0.96));
    direction
      .copy(thigh.position)
      .applyQuaternion(hip.quaternion)
      .add(hip.position)
      .negate();
    const grip = this.grip;
    // The toe reaches the facade. Tuck the recovering knee out to the
    // side so it doesn't go through the wall when the foot comes up.
    const tuck = 0.5 - 0.5 * sign * Math.sin(a.stride);
    direction.x -= M.lerp(
      (sign * (a.guard ? 0.21 : 0.128)) / scale + this.side * stride,
      (sign * (0.21 + 0.07 * tuck)) / scale,
      grip,
    );
    direction.y +=
      M.lerp(avatar.baseAnkle + clearance, 0.24 + 0.46 * tuck, grip) / scale;
    direction.z -= M.lerp(
      this.forward * stride,
      (gripDistance / a.root.scale.x - 0.192 - 0.045 * tuck) / scale,
      grip,
    );
    pole.set(-sign * (0.13 + 0.98 * grip), 0, -1 + 0.57 * grip);
    solve(thigh, calf, foot, hip.quaternion, weight);
    // Orient the sole flat during stance and trail the toe on recovery.
    local.setFromAxisAngle(
      rest.set(1, 0, 0),
      M.lerp(-lift * (0.14 + 0.38 * a.pace), 0.17, grip),
    );
    foot.quaternion.slerp(local.premultiply(lowerQ.invert()), weight);
  }
}

// Analytical two-link solve. The requested offset and bend plane (direction,
// pole) are in the same model frame. Clamp the triangle, never stretch bones.
function solve(
  first: Object3D,
  second: Object3D,
  end: Object3D,
  parent: Quaternion,
  weight: number,
) {
  const upper = second.position.length(),
    lower = end.position.length();
  const distance = M.clamp(
    direction.length(),
    Math.abs(upper - lower) + 0.001,
    upper + lower - 0.001,
  );
  direction.normalize();
  pole.addScaledVector(direction, -direction.dot(pole)).normalize();
  const along =
    (upper * upper - lower * lower + distance * distance) / (2 * distance);
  joint
    .copy(direction)
    .multiplyScalar(along)
    .addScaledVector(
      pole,
      Math.sqrt(Math.max(0, upper * upper - along * along)),
    );
  tip.copy(direction).multiplyScalar(distance).sub(joint);
  upperQ.setFromUnitVectors(
    rest.copy(second.position).normalize(),
    joint.normalize(),
  );
  lowerQ.setFromUnitVectors(
    rest.copy(end.position).normalize(),
    tip.normalize(),
  );
  first.quaternion.slerp(local.copy(parent).invert().multiply(upperQ), weight);
  second.quaternion.slerp(local.copy(upperQ).invert().multiply(lowerQ), weight);
}
