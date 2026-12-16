import { avenues } from "./layout";
import type { garden } from "./garden";
import type { Market } from "./market";
import { solids } from "../physics/map";
import { sequence } from "./scenery";

const bark = 0x5d3b46,
  iron = 0x22334b,
  copper = 0xc48157;

/** The road setbacks, groves, beds and streetlights all share the Clock Lane batches. */
export function greenways(market: Market, trees: ReturnType<typeof garden>) {
  const k = market.kit,
    rand = sequence(566);
  const planted: [number, number][] = [];
  function clear(x: number, z: number, r: number) {
    return (
      Math.abs(z + 32) > 6.3 &&
      !avenues.some(
        ([a, b, c, d]) => Math.max(a - x, x - c, b - z, z - d) < 4.4 + r,
      ) &&
      !solids.some(
        (o) => Math.abs(x - o.x) < o.w + r && Math.abs(z - o.z) < o.d + r,
      ) &&
      !planted.some(([a, b]) => (a - x) ** 2 + (b - z) ** 2 < 4 * r * r)
    );
  }
  function tree(x: number, z: number, pink: boolean, h: number) {
    planted.push([x, z]);
    k.beam(bark, [x, 0, z], [x + 0.19, h * 0.87, z - 0.08], 0.34, true);
    k.beam(bark, [x, h * 0.46, z], [x - 1.11, h * 0.88, z - 0.46], 0.21);
    k.beam(bark, [x + 0.07, h * 0.54, z], [x + 1.09, h * 0.89, z + 0.44], 0.24);
    k.shade(x + 0.6, z - 0.5, 8, 6, 0.083);
    for (let i = 0; i < 8; i++) {
      const a = i * 2.4,
        r = i === 7 ? 0.24 : 1.75 * rand() + 0.41;
      trees.cluster(
        x + r * Math.sin(a),
        h * (0.78 + i * 0.055) + rand() * 0.32,
        z + r * Math.cos(a),
        h * (0.76 + rand() * 0.3),
        pink,
        0.78 + i * 0.048,
      );
    }
  }
  function shrubs(x: number, z: number, w: number, d: number) {
    k.box(0xb9a498, [x, 0.07, z], [w + 0.39, 0.135, d + 0.39]);
    k.box(0x84b85f, [x, 0.14, z], [w, 0.08, d]);
    for (let i = 0; i < Math.floor(w * d * 0.068); i++) {
      const a = x + (w - 1.6) * (rand() - 0.5),
        b = z + (d - 1.6) * (rand() - 0.5);
      if (!clear(a, b, 1.3)) continue;
      if (i % 4 === 0) tree(a, b, i % 12 === 0, 4.1 + rand() * 2.2);
      else {
        k.part(
          "bud",
          [0x66a440, 0x297055, 0x308957][i % 3],
          [a, 0.61, b],
          [1.72, 0.87 + rand() * 0.68, 1.78],
          i,
        );
        if (i % 2 === 0)
          for (let j = 0; j < 3; j++)
            k.part(
              "bud",
              j === 1 ? 0xffbe66 : 0xff9aa0,
              [a + rand() - 0.5, 1.02, b + rand() - 0.5],
              [0.4, 0.32, 0.38],
            );
      }
    }
  }
  for (const [x, z, w, d] of [
    [-112, -57, 16, 6],
    [-114, 42, 18, 8],
    [-59, -9, 12, 6],
    [-68, 0, 6, 12],
    [-111, 76, 15, 8],
    [-14, 77, 12, 17],
    [-23, 78, 4, 11],
    [67, 37, 4, 16],
    [114, 5, 5, 18],
    [114, 36, 3, 16],
    [150, 18, 12, 9],
    [148, 37, 9, 16],
    [121, -58, 17, 5],
    [101, -58, 8, 6],
    [14, 62, 15, 5],
    [152, 77, 16, 7],
    [-59, 65, 6, 12],
    [81, 66, 5, 10],
    [116, 89, 4, 9],
  ])
    shrubs(x, z, w, d);
  // Distant ridges break up the ocean horizon around the residential shoreline.
  for (const side of [-1, 1])
    for (let i = 0; i < 13; i++) {
      const x = -168 + i * 31 + rand() * 18,
        z = 5 + side * (149 + rand() * 30);
      k.part(
        "bud",
        i % 2 ? 0x3f6977 : 0x426876,
        [x, -6, z],
        [67, 34 + rand() * 65, 49],
        i,
      );
      k.part(
        "bud",
        i % 2 ? 0x39716a : 0x517661,
        [x + 3, -2, z - side * 16],
        [48, 18 + rand() * 28, 30],
        i + 0.44,
      );
    }
  for (const [x, z, X, Z] of avenues) {
    const north = x === X,
      start = north ? z : x,
      end = north ? Z : X;
    if ((north && x === 0) || (!north && z === -9 && X < 45)) continue;
    for (const s of [-1, 1]) {
      for (
        let j = 0, u = start + (s === 1 ? 6.7 : 14.3);
        u < end;
        u += 10.78, j++
      ) {
        const a = north ? x + s * 5.79 : u,
          b = north ? u : z + s * 5.79;
        if (
          (Math.abs(a) < 51 && b < 47) ||
          (b > 44 && b < 61) ||
          (Math.abs(a + 96) < 10 && Math.abs(b - 8) < 6) ||
          (Math.abs(a - 92) < 7 && Math.abs(b + 74) < 6) ||
          (Math.abs(a - 137) < 14 && Math.abs(b + 9) < 5)
        )
          continue;
        if (j % 3 === 0 && clear(a, b, 0.49)) {
          const da = north ? -s : 0,
            db = north ? 0 : -s;
          k.pipe(iron, [a, 2.4, b], 0.16, 4.8);
          k.pipe(iron, [a, 0.49, b], 0.36, 0.98);
          k.pipe(copper, [a, 1.04, b], 0.24, 0.15);
          k.beam(
            iron,
            [a, 4.68, b],
            [a + da * 1.14, 5.01, b + db * 1.14],
            0.13,
          );
          k.box(
            iron,
            [a + da * 1.39, 4.99, b + db * 1.39],
            [0.78, 0.21, 0.45],
            north ? 0 : Math.PI * 0.5,
          );
          k.box(
            0xffedb5,
            [a + da * 1.39, 4.85, b + db * 1.39],
            [0.69, 0.13, 0.33],
            north ? 0 : Math.PI * 0.5,
            true,
          );
          planted.push([a, b]);
        } else if (clear(a, b, 1.23)) {
          k.pipe(0x91786e, [a, 0.14, b], 1.41, 0.27);
          k.pipe(0x789851, [a, 0.29, b], 1.21, 0.08);
          tree(a, b, rand() > 0.51, 3.54 + rand() * 1.23);
        }
      }
    }
  }
  for (const [x, z] of [
    [-105, 62],
    [-114, 89],
    [137, 17],
    [83, 73],
    [64, 71],
    [85, -67],
    [96, -55],
    [87, -17],
    [87, -1],
    [-32, 57],
    [25, 57],
    [26, 101],
    [34, 103],
    [7, 105],
    [96, 104],
  ])
    if (clear(x, z, 0.83)) tree(x, z, rand() > 0.38, 3.8 + rand() * 2);
}
