import { Vector3, Matrix4, Quaternion } from "three";
import { blocked, floor, solids } from "./map.ts";
import type { Fighter } from "../characters/fighter";
const up = new Vector3(0, 1, 0);
export type Wall = {
  normal: Vector3;
  height: number;
  side: number;
  width: number;
  plane: number;
};
// A wall uses an outward normal, a horizontal tangent and an elevation span.
export function wallAt(p: Vector3, dir: Vector3): Wall | null {
  for (const o of solids) {
    if (o.base || Math.min(o.w, o.d) < 0.31) continue;
    const c = o.yaw ? Math.cos(o.yaw) : 1,
      s = o.yaw ? Math.sin(o.yaw) : 0;
    for (const axis of ["x", "z"] as const) {
      const nx = axis === "x" ? c : s,
        nz = axis === "x" ? -s : c;
      const half = o[axis === "x" ? "w" : "d"],
        width = o[axis === "x" ? "d" : "w"];
      const dx = p.x - o.x,
        dz = p.z - o.z;
      const local = dx * nx + dz * nz,
        sign = Math.sign(local);
      const gap = Math.abs(local) - half;
      if (
        !sign ||
        gap < 0 ||
        gap > 1.2 ||
        p.y >= o.y - 0.2 ||
        Math.abs(dx * nz - dz * nx) >= width ||
        (dir.x * nx + dir.z * nz) * sign > -0.35
      )
        continue;
      const normal = new Vector3(nx * sign, 0, nz * sign);
      return {
        normal,
        height: o.y,
        plane: o.x * normal.x + o.z * normal.z + half,
        side: o.x * normal.z - o.z * normal.x,
        width,
      };
    }
  }
  return null;
}
export function climb(
  a: Fighter,
  x: number,
  y: number,
  jump: boolean,
  dt: number,
) {
  const wall = a.wall!;
  const n = wall.normal,
    tangent = up.clone().cross(n);
  a.p.addScaledVector(n, wall.plane + 0.31 - a.p.dot(n));
  a.v.copy(tangent).multiplyScalar(x * 7);
  a.v.y = -y * 10;
  if (jump || a.stamina < 1 || a.stun || a.dead || (a.p.y < 0.2 && y > 0)) {
    a.v.copy(n).multiplyScalar(jump ? 10 : 4);
    a.v.y = jump ? 10 : 0;
    a.wall = null;
    a.act("vault", 0.32);
    a.ground = false;
    return;
  }
  a.stamina = Math.max(0, a.stamina - 6 * dt);
  a.p.addScaledVector(a.v, dt);
  const lateral = a.p.dot(tangent);
  a.p.addScaledVector(
    tangent,
    Math.max(
      wall.side - wall.width + 0.12,
      Math.min(wall.side + wall.width - 0.12, lateral),
    ) - lateral,
  );
  if (a.p.y >= wall.height - 0.06) {
    const landing = a.p.clone().addScaledVector(n, -1.15);
    landing.y = wall.height + 0.2;
    const supported =
      floor(landing.x, landing.z, landing.y) >= wall.height - 0.15;
    if (!supported || blocked(landing)) {
      a.p.y = wall.height - 0.06;
      a.v.y = 0;
      return;
    }
    a.p.copy(landing);
    a.v.copy(n).multiplyScalar(-6);
    a.v.y = 3;
    a.wall = null;
    a.act("vault", 0.27);
  }
}
export function orient(a: Fighter, dt: number) {
  const model = a.avatar?.root;
  if (!model) return;
  const target = new Quaternion();
  if (a.wall) {
    const n = a.wall.normal,
      forward = up
        .clone()
        .multiplyScalar(a.v.y)
        .add(new Vector3(a.v.x, 0, a.v.z));
    if (forward.length() < 0.1) forward.copy(up);
    forward.normalize();
    target.setFromRotationMatrix(
      new Matrix4().makeBasis(n.clone().cross(forward), n, forward),
    );
    target.premultiply(a.root.quaternion.clone().invert());
  }
  target.multiply(new Quaternion().setFromAxisAngle(up, Math.PI));
  model.quaternion.slerp(target, 1 - Math.exp(-dt * 15));
}
