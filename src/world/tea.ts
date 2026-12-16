import * as T from "three";
import { Market, boulevard } from "./market";
import type { garden } from "./garden";
import { sequence, tau } from "./scenery";
import type { Point } from "./scenery";
import { solids } from "../physics/map";

const ink = 0x20324b,
  vermilion = 0xa23839,
  gold = 0xf5bd64,
  dark = 0x54273a,
  paper = 0xffefc6;

export function teaGarden(
  scene: T.Scene,
  market: Market,
  trees: ReturnType<typeof garden>,
) {
  const block = new T.Group();
  scene.add(block);
  const tea = new Market(market.panels.map),
    k = tea.kit;
  const grove = boulevard(scene, k, trees),
    random = sequence(721);
  const tiles: number[] = [];
  for (let i = 0; i < 16; i++) {
    const z = -81 + i * 12.1;
    k.part(
      "bud",
      i % 2 ? 0x375667 : 0x526d7e,
      [-156 - random() * 22, -6, z],
      [36, 19 + random() * 41, 42],
      i,
    );
    k.part(
      "bud",
      i % 2 ? 0x295a53 : 0x427153,
      [-135 - random() * 8, -4, z],
      [14, 11 + random() * 17, 24],
      i,
    );
    if (i > 5 && i < 11) grove.tree(-127.2, z, true, 1.51);
  }
  for (const z of [-8, 23]) {
    k.box(0x513345, [-114, 0.54, z], [15.18, 1.1, 0.38]);
    k.box(0x243546, [-114, 1.24, z], [15.6, 0.39, 0.59]);
    for (let i = 0; i < 7; i++)
      k.box(0x74392f, [-121.2 + i * 2.39, 0.9, z], [0.28, 1.8, 0.47]);
  }
  const X = -116,
    Z = 8;
  // Each eave rises at both corners. Ribs follow the same curve as the actual roof.
  function roof(y: number, width: number, depth: number, high: number) {
    for (let i = 0; i < 4; i++) {
      const point = (u: number, t: number): Point => {
        const f = 0.28 + 0.72 * t,
          a = (i * tau) / 4;
        return [
          X + (u * Math.cos(a) + Math.sin(a)) * width * f,
          y + high * (1 - t) ** 2 + u * u * t * t * 0.89,
          Z + (-u * Math.sin(a) + Math.cos(a)) * depth * f,
        ];
      };
      for (let j = 0; j < 12; j++) {
        const a = j / 6 - 1,
          b = (j + 1) / 6 - 1;
        for (let l = 0; l < 4; l++) {
          const p = point(a, l / 4),
            q = point(b, l / 4),
            r = point(b, (l + 1) / 4),
            s = point(a, (l + 1) / 4);
          tiles.push(...p, ...q, ...r, ...p, ...r, ...s);
          if (j % 3 === 0)
            k.beam(
              j === 0 ? gold : 0x345477,
              p,
              s,
              j === 0 ? 0.178 : 0.13,
              true,
            );
        }
        k.beam(gold, point(a, 1), point(b, 1), 0.18);
        k.beam(ink, point(a, 0.87), point(b, 0.87), 0.27);
      }
    }
  }

  k.box(0x608644, [-112, 0.01, 7], [23.41, 0.039, 63.9]);
  for (let i = 0; i < 58; i++) {
    const x = -102.5 - random() * 20,
      z = -24 + random() * 61;
    if (Math.abs(z - Z) < 8.7) continue;
    k.part(
      "bud",
      [0x356155, 0x35844a, 0x77a244][i % 3],
      [x, 0.38, z],
      [1.41 + random(), 0.82 + random(), 1.42 + random() * 1.45],
      i,
    );
    if (i % 4 === 0) k.part("bud", 0xff96be, [x, 0.97, z], [1.33, 0.82, 1.08]);
  }
  for (const z of [-19.5, -11, -1, 17, 26, 34.5]) {
    for (const x of [-120.4, -105.9])
      grove.tree(
        x,
        z,
        x < -110 !== (z === 17 || z === -11),
        0.99 + random() * 0.46,
      );
  }
  grove.finish();
  for (let j = 0; j < 9; j++) {
    k.box(
      j % 2 ? 0xa69792 : 0xc9b9ae,
      [-100.3 - 0.76 * j, 0.033, Z],
      [0.72, 0.066, 5.84],
    );
    for (const s of [-1, 1])
      k.box(ink, [-100.3 - 0.76 * j, 0.061, Z + s * 2.7], [0.7, 0.04, 0.13]);
  }
  // Traversable steps with low risers and a clear landing in the tea house.
  for (let i = 0; i < 8; i++) {
    const x = -106.93 - 0.54 * i,
      y = 0.16 * (i + 1);
    k.box(i % 2 ? 0x967673 : 0xb39486, [x, y * 0.5, Z], [0.538, y, 5.82]);
    k.box(paper, [x + 0.22, y - 0.033, Z], [0.079, 0.054, 5.86]);
    solids.push({ x, z: Z, y, w: 0.27, d: 2.91 });
  }
  k.box(ink, [X, 0.57, Z], [10, 1.16, 13.2]);
  k.box(0xb1704c, [X, 1.23, Z], [10.16, 0.17, 13.2]);
  solids.push({ x: X, z: Z, y: 1.32, w: 5.06, d: 6.6 });
  for (const s of [-1, 1]) {
    k.beam(
      dark,
      [-106.7, 1.11, Z + s * 3.03],
      [-111.55, 2.25, Z + s * 3.03],
      0.156,
    );
    for (const x of [-111.8, -116, -120.18]) {
      const z = Z + s * 5.69;
      k.pipe(vermilion, [x, 3.54, z], 0.55, 5.11);
      k.pipe(gold, [x, 1.81, z], 0.67, 0.31);
      k.pipe(dark, [x, 5.49, z], 0.74, 0.36);
      k.pipe(gold, [x, 5.68, z], 0.82, 0.16);
      solids.push({ x, z, w: 0.26, d: 0.26, y: 6.03 });
    }
    for (let j = 0; j < 4; j++) {
      const z = Z + s * (1.72 + j * 1.07);
      k.box(paper, [X - 2.67, 3.48, z], [0.16, 4.24, 1.04], 0, true);
      for (const y of [2.16, 3.52, 4.76])
        k.box(dark, [X - 2.56, y, z], [0.08, 0.063, 1.04]);
      k.box(dark, [X - 2.54, 3.48, z + 0.5], [0.09, 4.3, 0.09]);
    }
    solids.push({ x: X - 2.67, z: Z + s * 3.43, w: 0.09, d: 2.28, y: 5.75 });
    k.box(vermilion, [X, 5.83, Z + s * 5.69], [10.33, 0.52, 0.65]);
    k.box(dark, [X + 4.18 * s, 5.83, Z], [0.62, 0.49, 12.39]);
    for (let j = 0; j < 4; j++) {
      const x = -102.7 - j * 2.43,
        z = Z + s * 3.53,
        y = Math.max(0, (-x - 106.62) * 0.28);
      k.pipe(ink, [x, 0.61 + y, z], 0.33, 1.27);
      k.pipe(ink, [x, 1.26 + y, z], 0.81, 0.16);
      k.pipe(0xffbf5b, [x, 1.58 + y, z], 0.53, 0.61, true);
      k.part("crown", ink, [x, 2.05 + y, z], [1.22, 0.42, 1.22]);
      k.pipe(gold, [x, 2.34 + y, z], 0.13, 0.32);
    }
    const z = Z + s * 3.42;
    k.pipe(vermilion, [-102.08, 2.53, z], 0.564, 5.28);
    k.pipe(ink, [-102.08, 0.46, z], 0.68, 0.92);
    k.pipe(gold, [-102.08, 4.47, z], 0.64, 0.21);
    solids.push({ x: -102.08, z, y: 5.3, w: 0.27, d: 0.27 });
    for (const x of [-104.4, -114.4])
      k.cable([x, 6.63, Z + 6.53], [x, 6.63, Z - 6.53], 1.2);
  }
  k.box(vermilion, [-102.08, 4.54, Z], [0.63, 0.43, 9.3]);
  k.box(ink, [-102.08, 5.47, Z], [0.91, 0.54, 10.36]);
  for (const s of [-1, 1])
    k.beam(
      ink,
      [-102.08, 5.47, Z + s * 4.88],
      [-102.08, 5.87, Z + s * 6.02],
      0.58,
    );
  tea.sign(8, [-101.65, 4.97, Z], 3.72, 1.39, Math.PI / 2);
  solids.push({ x: -102.08, z: Z, w: 0.6, d: 5.21, base: 4.29, y: 5.7 });
  roof(6.11, 6.81, 8.15, 2.31);
  k.box(vermilion, [X, 8.76, Z], [5.16, 1.58, 5.86]);
  roof(9.46, 4.97, 5.61, 2.04);
  k.box(dark, [X, 11.86, Z], [2.98, 1.32, 3.12]);
  roof(12.32, 3.61, 3.89, 1.63);
  k.pipe(gold, [X, 14.73, Z], 0.25, 2.91);
  for (let i = 0; i < 5; i++)
    k.pipe(
      i % 2 ? dark : gold,
      [X, 14.26 + i * 0.37, Z],
      1.12 - 0.18 * i,
      0.19,
    );
  solids.push({ x: X, z: Z, w: 5.71, d: 6.64, base: 5.92, y: 8.21 });
  solids.push({ x: X, z: Z, w: 3.34, d: 3.1, base: 8.21, y: 13.89 });
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(tiles, 3));
  geo.computeVertexNormals();
  const roofs = new T.Mesh(
    geo,
    new T.MeshLambertMaterial({ color: ink, side: T.DoubleSide }),
  );
  roofs.castShadow = true;
  roofs.receiveShadow = true;
  block.add(roofs);
  const lanterns = new T.InstancedMesh(
    new T.SphereGeometry(1, 10, 7),
    new T.MeshBasicMaterial(),
    16,
  );
  for (let i = 0; i < 16; i++)
    lanterns.setColorAt(i, new T.Color(i % 3 ? 0xff5945 : 0xffe6a8));
  block.add(lanterns);
  const pose = new T.Object3D();
  tea.finish(block);
  return (time: number, cam: T.Camera) => {
    block.visible = cam.position.x < -8;
    if (!block.visible) return;
    for (let i = 0; i < 16; i++) {
      const z = (i % 8) * 1.6 - 5.6,
        swing = 0.24 * Math.sin(time * 1.89 + i * 0.75);
      pose.position.set(
        (i < 8 ? -104.4 : -114.4) + swing * 0.52,
        4.88 + z * z * 0.028,
        Z + z,
      );
      pose.rotation.z = swing;
      pose.scale.set(0.32, 0.54, 0.32);
      pose.updateMatrix();
      lanterns.setMatrixAt(i, pose.matrix);
    }
    lanterns.instanceMatrix.needsUpdate = true;
  };
}
