import { Vector3, MathUtils as M } from "three";
import { blocked, floor, solids } from "./map.ts";
import type { Fighter } from "../characters/fighter";
export const gripDistance = 0.44;
export const mantleDuration = 0.34;
const up = new Vector3(0, 1, 0);
export type Wall = {
  normal: Vector3;
  height: number;
  side: number;
  width: number;
  plane: number;
  mantle?: { start: Vector3; end: Vector3; elapsed: number };
};
// A wall uses an outward normal, a horizontal tangent and an elevation span.
export function wallAt(p: Vector3, dir: Vector3): Wall | null {
  for (const o of solids) {
    for (const axis of ["x", "z"] as const) {
      const other = axis === "x" ? "z" : "x",
        width = axis === "x" ? o.d : o.w;
      const sign = Math.sign(p[axis] - o[axis]),
        plane = o[axis] + sign * (axis === "x" ? o.w : o.d);
      const gap = (p[axis] - plane) * sign;
      if (
        !sign ||
        gap < 0 ||
        gap > 1.2 ||
        p.y >= o.y - 0.2 ||
        Math.abs(p[other] - o[other]) >= width ||
        dir[axis] * sign > -0.35
      )
        continue;
      const normal = new Vector3();
      normal[axis] = sign;
      return { normal, height: o.y, plane, side: o[other], width };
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
  const axis = n.x ? "x" : "z",
    other = n.x ? "z" : "x";
  if (!wall.mantle && (jump || a.stamina < 1 || (a.p.y < 0.2 && y > 0))) {
    a.v.copy(n).multiplyScalar(jump ? 10 : 4);
    a.v.y = jump ? 10 : 0;
    a.wall = null;
    a.act("vault", jump ? 0.32 : 0.12);
    a.ground = false;
    return;
  }
  const old = a.p.clone();
  if (!wall.mantle) {
    // Settle into the grip, then follow the facade in its tangent plane.
    const gap = (a.p[axis] - wall.plane) * n[axis];
    a.p[axis] = wall.plane + n[axis] * M.damp(gap, gripDistance, 20, dt);
    const grip = 1 - Math.exp(-dt * 17);
    const lateral = M.lerp(a.v[other], tangent[other] * x * 6, grip);
    const vertical = M.lerp(a.v.y, -y * 9, grip);
    const edge = Math.max(0, wall.width - 0.18);
    a.p[other] = M.clamp(
      a.p[other] + lateral * dt,
      wall.side - edge,
      wall.side + edge,
    );
    a.p.y = M.clamp(a.p.y + vertical * dt, 0, wall.height);
    if (blocked(a.p)) a.p.copy(old);
    a.stamina = Math.max(0, a.stamina - 6 * dt);
    if (y < -0.1 && a.p.y >= wall.height - 0.72) {
      const end = a.p.clone().addScaledVector(n, -1.15);
      end.y = wall.height;
      if (floor(end.x, end.z, end.y) >= wall.height - 0.15 && !blocked(end)) {
        wall.mantle = { start: a.p.clone(), end, elapsed: 0 };
      } else {
        a.p.y = Math.min(a.p.y, wall.height - 0.06);
      }
    }
  } else {
    // Lift clear first. Only move over the lip once the capsule is above it.
    const m = wall.mantle;
    const t = Math.min(1, (m.elapsed += dt) / mantleDuration);
    a.p.lerpVectors(m.start, m.end, M.smoothstep(t, 0.4, 1));
    a.p.y =
      M.lerp(m.start.y, m.end.y, M.smoothstep(t, 0, 0.4)) +
      0.12 * Math.sin(Math.PI * t);
    if (blocked(a.p)) {
      a.p.copy(old);
      a.wall = null;
      a.v.copy(n).multiplyScalar(3);
      return;
    }
    if (t === 1) {
      a.wall = null;
      a.v.copy(n).multiplyScalar(-2);
      a.impact = 0.28;
      a.impactAge = 0;
      return;
    }
  }
  a.v.subVectors(a.p, old).multiplyScalar(1 / dt);
}

// A climber faces the wall even while descending or traversing sideways.
export function orient(a: Fighter, dt: number) {
  if (!a.wall) return;
  const n = a.wall.normal;
  const diff = Math.atan2(-n.x, -n.z) - a.root.rotation.y;
  a.root.rotation.y +=
    Math.atan2(Math.sin(diff), Math.cos(diff)) * (1 - Math.exp(-dt * 19));
}
