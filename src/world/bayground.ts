import * as T from "three";
import { painted, sequence, Scenery } from "./scenery";
import { tide } from "./canal";
import type { garden } from "./garden";

// A saltwater edge, grass, stone shopfront aprons and raised promenades between towers.
export function bayground(scene: T.Scene, trees: ReturnType<typeof garden>) {
  const k = new Scenery(),
    rand = sequence(3940);
  const { material, clock } = tide(true);
  const sea = new T.Mesh(new T.PlaneGeometry(1010, 1010), material);
  sea.rotation.x = -Math.PI * 0.5;
  sea.position.y = -1.42;
  scene.add(sea);
  const turf = painted(512, 512, (c) => {
    c.fillStyle = "#77b64f";
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 600; i++) {
      const x = rand() * 512,
        y = rand() * 512,
        r = rand() * 42;
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, i % 2 ? "#bdf16558" : "#17654650");
      g.addColorStop(1, "#76ba3500");
      c.fillStyle = g;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let i = 0; i < 11600; i++) {
      const x = rand() * 512,
        y = rand() * 512;
      c.fillStyle = ["#31684b57", "#267b5478", "#ceee766b", "#b1cf7c91"][i % 4];
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 2, y);
      c.lineTo(x + rand() * 7 - 3, y - 3 - rand() * 5);
      c.fill();
    }
  });
  const paving = painted(512, 512, (c) => {
    c.fillStyle = "#788ba3";
    c.fillRect(0, 0, 512, 512);
    for (let j = 0; j < 8; j++)
      for (let i = -1; i < 8; i++) {
        const x = i * 64 + (j % 2) * 32,
          y = j * 64;
        c.fillStyle = ["#c5ceda", "#b2c4cd", "#c1cbd2", "#b0c1d9"][
          Math.floor(rand() * 4)
        ];
        c.fillRect(x + 1, y + 1, 63, 63);
        c.fillStyle = "#f1fbff89";
        c.fillRect(x + 2, y + 2, 61, 1);
        if (j % 4 === 0) {
          c.fillStyle = "#a5a9a8";
          c.fillRect(x + 7, y + 7, 5, 5);
        }
      }
  });
  turf.wrapS = turf.wrapT = paving.wrapS = paving.wrapT = T.RepeatWrapping;
  function ground(
    rectangles: number[][],
    map: T.Texture,
    h: number,
    tile: number,
  ) {
    const xyz: number[] = [],
      uv: number[] = [],
      idx: number[] = [];
    for (const [x, z, w, d] of rectangles) {
      const first = xyz.length / 3;
      for (const [dx, dz] of [
        [-1, -1],
        [-1, 1],
        [1, 1],
        [1, -1],
      ]) {
        const X = x + (dx * w) / 2,
          Z = z + (dz * d) / 2;
        xyz.push(X, h, Z);
        uv.push(X / tile, Z / tile);
      }
      idx.push(first, first + 1, first + 2, first, first + 2, first + 3);
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
    geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const mesh = new T.Mesh(geo, new T.MeshLambertMaterial({ map }));
    mesh.receiveShadow = true;
    scene.add(mesh);
  }
  ground([[0, -15, 222, 218]], turf, -0.083, 10.28);
  const promenade = [
    [0, 83.5, 220, 10],
    [-99, -15, 22, 209],
    [99, -15, 22, 209],
    [-59, -65, 26, 63],
    [59, -65, 26, 63],
    [-59, 3, 26, 49],
    [-25, -66, 17, 60],
    [25, -66, 17, 60],
    [-44, 51, 60, 18],
    [44, 51, 60, 18],
    [0, -116, 173, 16],
    [0, -30, 9, 24],
    [0, 30, 9, 24],
  ];
  ground(promenade, paving, -0.059, 7.36);
  // Beyond the road is open water, with a bright line of mooring lights.
  k.box(0x405373, [0, -1.37, -15], [222, 2.47, 218]);
  for (let i = 0; i < 43; i++) {
    const x = -107.1 + 5.1 * i;
    k.box(0x284970, [x, 0.28, 89.43], [0.38, 0.68, 0.38]);
    k.box(0xfdeca8, [x, 0.69, 89.43], [0.5, 0.21, 0.5], 0, true);
    if (i < 42)
      for (const y of [0.23, 0.59])
        k.box(0x416380, [x + 2.55, y, 89.43], [5.19, 0.079, 0.08]);
  }
  for (const x of [
    -101, -87, -70, -55, -43, -25, -12, 12, 25, 43, 55, 70, 87, 101,
  ]) {
    const z = 80.53;
    k.pipe(0x22334b, [x, 1.7, z], 0.41, 3.52);
    k.pipe(0x66f8fe, [x, 2.53, z], 0.45, 1.76, true);
    k.pipe(0x1e375c, [x, 3.48, z], 0.67, 0.22);
  }
  for (const x of [-71.58, -46.61, 46.61, 71.58]) {
    for (const z of [-85, -62, -41, 18, 42, 61]) {
      if (z === 18 && x < 0) continue;
      k.box(0x364872, [x, 0.24, z], [1.26, 0.51, 3.92]);
      k.box(0x9ed75e, [x, 0.58, z], [1.13, 0.37, 3.73]);
      k.pipe(0x675163, [x, 2.1, z], 0.4, 3.54);
      for (let i = 0; i < 6; i++)
        trees.cluster(
          x + 0.93 * Math.sin(2.4 * i),
          3.4 + rand() * 1.47,
          z + Math.cos(2.4 * i),
          3.71,
          z < 0,
          0.76 + rand() * 0.32,
        );
      k.shade(x, z, 5.51, 7.46, 0.019);
    }
  }
  k.flush(scene);
  return clock;
}
