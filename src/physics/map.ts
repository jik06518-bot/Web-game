import {
  bay as bayBounds,
  clockCity,
  includes,
  type Bounds,
} from "../world/layout.ts";
import { Vector3, MathUtils } from "three";
import type { Fighter } from "../characters/fighter";
export const sites = [
  new Vector3(),
  new Vector3(0, 10, -69),
  new Vector3(64, 22, -18),
];
const frostSpawn = new Vector3(0, 2, 0);
export const arenaSite = (index: number) =>
  index === 3 ? frostSpawn : sites[index];
export const solids: {
  x: number;
  z: number;
  y: number;
  w: number;
  d: number;
  base?: number;
  yaw?: number;
  canopy?: { x: number; y: number; z?: number; w: number; d: number };
}[] = [];
let inBay = true;
let limits = bayBounds;
export function bounds() {
  return limits;
}
export function inside(p: Vector3) {
  return includes(limits, p.x, p.z);
}
export function loadMap(
  bay: boolean,
  boxes: typeof solids,
  area: Bounds = bay ? bayBounds : clockCity,
) {
  limits = area;
  inBay = bay;
  solids.splice(0, solids.length, ...boxes);
}
export function mapIsBay() {
  return inBay;
}
// Local coordinates keep rotated level pieces consistent for the enemy,
// camera, projectile sweeps and the player's Rapier capsule.
function contains(o: (typeof solids)[number], x: number, z: number, pad = 0) {
  const dx = x - o.x,
    dz = z - o.z;
  if (!o.yaw) return Math.abs(dx) < o.w + pad && Math.abs(dz) < o.d + pad;
  const c = Math.cos(o.yaw),
    s = Math.sin(o.yaw);
  return (
    Math.abs(c * dx - s * dz) < o.w + pad &&
    Math.abs(s * dx + c * dz) < o.d + pad
  );
}
export function floor(x: number, z: number, y = 999) {
  let h = 0;
  for (const o of solids)
    if (contains(o, x, z) && o.y <= y + 0.5) h = Math.max(h, o.y);
  if (inBay)
    for (const p of sites)
      if (Math.hypot(x - p.x, z - p.z) < 20 && p.y <= y + 0.5)
        h = Math.max(h, p.y);
  return h;
}
export function blocked(p: Vector3) {
  return solids.some(
    (o) =>
      contains(o, p.x, p.z, 0.24) &&
      p.y < o.y - 0.25 &&
      (o.base === undefined || p.y > o.base - 0.18),
  );
}
// Overhead shop canopies block the camera but leave the pavement walkable.
export function occluded(p: Vector3) {
  // The lens needs clearance at the top and the sides, even if a fighter could step over.
  for (const o of solids) {
    if (
      contains(o, p.x, p.z, 0.34) &&
      p.y < o.y + 0.24 &&
      (o.base === undefined || p.y > o.base - 0.24)
    )
      return true;
    const c = o.canopy;
    if (
      c &&
      Math.abs((c.z ?? o.z) - p.z) < c.d + 0.23 &&
      Math.abs(c.x - p.x) < c.w + 0.23 &&
      Math.abs(c.y - p.y) < 0.45
    )
      return true;
  }
  return false;
}
export function move(a: Fighter, dt: number) {
  const p = a.p,
    x = p.x,
    z = p.z;
  p.x = MathUtils.clamp(p.x + a.v.x * dt, limits.west, limits.east);
  if (blocked(p)) p.x = x;
  p.z = MathUtils.clamp(p.z + a.v.z * dt, limits.north, limits.south);
  if (blocked(p)) p.z = z;
  const base = floor(p.x, p.z, p.y);
  if (!a.flight) a.v.y -= 24 * dt;
  p.y = MathUtils.clamp(p.y + a.v.y * dt, base, 86);
  a.ground = p.y <= base + 0.001;
  if (a.ground) {
    if (a.v.y < -14 && !a.busy) a.act("land", 0.21);
    a.v.y = Math.max(0, a.v.y);
  }
}
