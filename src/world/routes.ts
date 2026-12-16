import { avenues, clockCity, places } from "./layout.ts";

export type Location = { x: number; z: number };
type Barrier = Location & { w: number; d: number; y: number; base?: number };
const { east, west, north, south } = clockCity;
const width = east - west + 1,
  size = width * (south - north + 1);
const cell = (x: number, z: number) => (z - north) * width + x - west;
const position = (i: number) => ({
  x: west + (i % width),
  z: north + Math.floor(i / width),
});
const steps = [1, -1, width, -width];
const distance = (a: Location, b: Location) => Math.hypot(a.x - b.x, a.z - b.z);
const street = -1,
  blocked = -2,
  free = -3;

export function lengthOf(path: Location[]) {
  let total = 0;
  for (let i = 1; i < path.length; i++) total += distance(path[i - 1], path[i]);
  return total;
}

/**
 * The city has axis-aligned streets with integer endpoints. Sample at one metre,
 * so a breadth-first search is an exact shortest-path search on this network.
 * An independent flood from the streets supplies a walkable approach from alleys.
 * Compute the floods once, then following the arrows costs only the path length.
 */
export class CityRoutes {
  private access = new Int32Array(size).fill(free);
  private paths = new Map<number, Int32Array>();
  private pending = new Int32Array(size);
  constructor(footprints: readonly Barrier[]) {
    const access = this.access;
    for (const o of footprints) {
      if (o.y < 0.2 || (o.base ?? 0) > 1.94) continue;
      const x0 = Math.max(west, Math.ceil(o.x - o.w - 0.49)),
        x1 = Math.min(east, Math.floor(o.x + o.w + 0.49));
      for (
        let z = Math.max(north, Math.ceil(o.z - o.d - 0.49));
        z <= Math.min(south, o.z + o.d + 0.49);
        z++
      ) {
        if (x0 <= x1) access.fill(blocked, cell(x0, z), cell(x1, z) + 1);
      }
    }
    let count = 0;
    for (const [x, z, X, Z] of avenues)
      for (let v = z; v <= Z; v++)
        for (let u = x; u <= X; u++) {
          const i = cell(u, v);
          if (access[i] === street) continue;
          access[i] = street;
          this.pending[count++] = i;
        }
    this.flood(count, access, false);
  }
  private flood(count: number, next: Int32Array, roadsOnly: boolean) {
    for (let i = 0; i < count; i++) {
      const here = this.pending[i];
      for (const delta of steps) {
        const there = here + delta;
        if (there < 0 || there >= size || next[there] !== free) continue;
        if (
          (delta === 1 && there % width === 0) ||
          (delta === -1 && here % width === 0)
        )
          continue;
        if (roadsOnly && this.access[there] !== street) continue;
        next[there] = here;
        this.pending[count++] = there;
      }
    }
  }
  private entrance(p: Location) {
    const x = Math.min(east, Math.max(west, Math.round(p.x)));
    const z = Math.min(south, Math.max(north, Math.round(p.z)));
    const id = cell(x, z);
    if (this.access[id] >= street) return id;
    // Rounding at kerbs and standing on a roof can place the player over a footprint.
    for (let r = 1; r <= 16; r++) {
      for (let j = -r; j <= r; j++)
        for (const [a, b] of [
          [j, r],
          [j, -r],
          [r, j],
          [-r, j],
        ]) {
          if (x + a < west || x + a > east || z + b < north || z + b > south)
            continue;
          const here = cell(x + a, z + b);
          if (this.access[here] >= street) return here;
        }
    }
    return -1;
  }
  private to(goal: number) {
    const cached = this.paths.get(goal);
    if (cached) return cached;
    const dest = places[goal];
    let i = this.entrance(dest);
    while (i >= 0 && this.access[i] >= 0) i = this.access[i];
    const next = new Int32Array(size).fill(free);
    if (i >= 0) {
      this.pending[0] = i;
      next[i] = street;
      this.flood(1, next, true);
    }
    this.paths.set(goal, next);
    return next;
  }
  route(start: Location, goal: number) {
    const dest = places[goal];
    if (!dest) return [];
    const next = this.to(goal),
      points: Location[] = [{ x: start.x, z: start.z }];
    const append = (q: Location) => {
      const b = points.at(-1)!,
        a = points.at(-2);
      if (distance(b, q) < 0.001) return;
      if (
        a &&
        ((a.x === b.x && b.x === q.x && (q.z - b.z) * (b.z - a.z) > 0) ||
          (a.z === b.z && b.z === q.z && (q.x - b.x) * (b.x - a.x) > 0))
      )
        points.pop();
      points.push(q);
    };
    let here = this.entrance(start);
    while (here >= 0) {
      append(position(here));
      here = this.access[here] === street ? next[here] : this.access[here];
    }
    append({ x: dest.x, z: dest.z });
    return points;
  }
}
