import * as T from "three";
import { avenues, clockCity } from "./layout";
import { painted, Scenery, sequence } from "./scenery";
import { laneTraffic } from "../engine/traffic";

// Keep the brick centre and bridge decks visible. All new roads use the same tiled asphalt.
export function layStreets(scene: T.Scene, kit: Scenery) {
  const rand = sequence(1972);
  const texture = painted(512, 512, (c) => {
    c.fillStyle = "#515770";
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 12600; i++) {
      c.fillStyle = i % 2 ? "#fbeee528" : "#14193940";
      c.fillRect(rand() * 512, rand() * 512, rand() * 4 + 1, rand() * 1.7);
    }
    for (let j = 0; j < 4; j++) {
      c.strokeStyle = "#13153530";
      c.lineWidth = 1.5;
      c.beginPath();
      const x = rand() * 512,
        y = rand() * 512;
      c.moveTo(x, y);
      for (let i = 1; i < 9; i++) c.lineTo(x + i * 7, y + rand() * 12);
      c.stroke();
    }
  });
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  const vertices: number[] = [],
    uv: number[] = [],
    indices: number[] = [];
  function lane(x: number, z: number, X: number, Z: number, height: number) {
    const i = vertices.length / 3;
    for (const [a, b] of [
      [x, z],
      [x, Z],
      [X, Z],
      [X, z],
    ]) {
      vertices.push(a, height, b);
      uv.push(a / 7.2, b / 7.2);
    }
    indices.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  for (const [x, z, X, Z] of avenues) {
    const north = x === X;
    const start = north ? z : x,
      end = north ? Z : X;
    const walk = (u: number) =>
      north ? x === 0 && u < 47 : z === -9 && u < 49;
    const skip = (u: number) =>
      walk(u) ||
      (north && Math.abs(u + 32) < 5.4) ||
      avenues.some(([a, b, c, d]) =>
        north
          ? b === d && x >= a && x <= c && Math.abs(b - u) < 5.6
          : a === c && z >= b && z <= d && Math.abs(a - u) < 5.6,
      );
    const span = north ? x : z;
    const asphalt = (a: number, b: number) => {
      if (b <= a) return;
      if (north) lane(x - 4.39, a, x + 4.39, b, 0.016);
      else lane(a, z - 4.39, b, z + 4.39, 0.009);
    };
    if (walk(start)) asphalt(47, end);
    else if (north && start < -36.5 && end > -27.5) {
      asphalt(start, -36.5);
      asphalt(-27.5, end);
    } else asphalt(start, end);
    const mark = (
      u: number,
      shift: number,
      w: number,
      d: number,
      col: number,
      height = 0.031,
    ) => {
      const [a, b] = north ? [span + shift, u] : [u, span + shift];
      kit.box(col, [a, height, b], north ? [w, 0.025, d] : [d, 0.025, w]);
    };
    for (let u = start + 1.6; u < end; u += 3.8) {
      if (skip(u)) continue;
      mark(u, 0, 0.097, 1.63, 0xf6c161);
      for (const s of [-1, 1]) {
        mark(u, s * 3.94, 0.085, 3.8, 0xe5e3d6);
        mark(u, s * 4.48, 0.21, 3.76, 0xb7afbe, 0.052);
      }
    }
    if (!north) continue;
    for (const [a, b, c, d] of avenues) {
      if (b !== d || x < a || x > c || b < z || b > Z || walk(b)) continue;
      for (const side of [-1, 1]) {
        if (b + side * 6.3 < z || b + side * 6.3 > Z) continue;
        for (let i = -4; i <= 4; i++)
          mark(b + side * 6.23, i * 0.85, 0.51, 1.99, 0xe4e1d1, 0.055);
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const surface = new T.Mesh(geo, new T.MeshLambertMaterial({ map: texture }));
  surface.receiveShadow = true;
  scene.add(surface);
  const seaWall = 0x5b596e;
  for (const x of [clockCity.west - 2, clockCity.east + 2]) {
    for (const [a, b] of [
      [-109, -36.5],
      [-27.5, 119],
    ]) {
      kit.box(seaWall, [x, -1.34, (a + b) * 0.5], [4.15, 2.7, b - a]);
    }
  }
  for (const z of [clockCity.north - 2, clockCity.south + 2])
    kit.box(seaWall, [20, -1.34, z], [296, 2.7, 4.14]);
  const traffic = laneTraffic(
    scene,
    [
      [
        [-111, 51.25],
        [150, 51.25],
      ],
      [
        [150, 54.75],
        [-111, 54.75],
      ],
      [
        [90.3, -93],
        [90.3, 103],
      ],
      [
        [93.7, 103],
        [93.7, -93],
      ],
      [
        [54, -10.65],
        [148, -10.65],
      ],
      [
        [148, -7.35],
        [54, -7.35],
      ],
      [
        [-97.65, -92],
        [-97.65, 103],
      ],
      [
        [-94.35, 103],
        [-94.35, -92],
      ],
    ],
    2,
    5,
  );
  return traffic;
}
