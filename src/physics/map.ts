import { gravity, contact } from "../engine/locomotion.ts";
import { Vector3, MathUtils } from "three";
import type { Fighter } from "../characters/fighter";
export const sites = [
  new Vector3(),
  new Vector3(0, 10, -69),
  new Vector3(64, 22, -18),
];
export const solids: {
  x: number;
  z: number;
  y: number;
  w: number;
  d: number;
}[] = [];
let inBay = true;
export function loadMap(bay: boolean, boxes: typeof solids) {
  inBay = bay;
  solids.splice(0, solids.length, ...boxes);
}
export function mapIsBay() {
  return inBay;
}
export function floor(x: number, z: number, y = 999) {
  let h = 0;
  for (const o of solids)
    if (Math.abs(x - o.x) < o.w && Math.abs(z - o.z) < o.d && o.y <= y + 0.5)
      h = Math.max(h, o.y);
  if (inBay)
    for (const p of sites)
      if (Math.hypot(x - p.x, z - p.z) < 20 && p.y <= y + 0.5)
        h = Math.max(h, p.y);
  return h;
}
export function blocked(p: Vector3) {
  return solids.some(
    (o) =>
      Math.abs(p.x - o.x) < o.w + 0.24 &&
      Math.abs(p.z - o.z) < o.d + 0.24 &&
      p.y < o.y - 0.25,
  );
}
export function move(a: Fighter, dt: number) {
  const p = a.p,
    x = p.x,
    z = p.z;
  p.x = MathUtils.clamp(p.x + a.v.x * dt, -105, 105);
  if (blocked(p)) p.x = x;
  p.z = MathUtils.clamp(p.z + a.v.z * dt, -115, 85);
  if (blocked(p)) p.z = z;
  a.v.x = (p.x - x) / dt;
  a.v.z = (p.z - z) / dt;
  const base = floor(p.x, p.z, p.y);
  gravity(a, dt);
  p.y = MathUtils.clamp(p.y + a.v.y * dt, base, 86);
  contact(a, p.y <= base + 0.001, p.y >= 86);
}
