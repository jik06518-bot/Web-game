import * as T from "three";
import { Market } from "./market";
import { tau, Scenery } from "./scenery";
import type { Point } from "./scenery";
import { solids } from "../physics/map";

const ink = 0x203055,
  enamel = 0x913552,
  gold = 0xffb03f,
  silk = 0xffedcc,
  mint = 0x2aaba2;
const colors = [0xf15753, 0x84b9ee, 0x18a894, 0xffac2f, 0x9567b8];

function gondolas(parent: T.Object3D) {
  // Cabins ride the rim but remain vertical in world space. A single batch handles every cabin.
  const geometry = new T.BoxGeometry();
  const parts: [
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    tint: number,
  ][] = [
    [0, -1.47, 0, 1.76, 0.69, 1.48, 0],
    [0, -0.8, 0, 1.68, 0.74, 1.41, 0x162f52],
    [0, -0.34, 0, 1.94, 0.18, 1.58, 0],
    [0, -0.16, 0, 0.24, 0.31, 0.32, ink],
    [0, -1.15, 0, 1.82, 0.094, 1.52, silk],
    [-0.72, -0.78, 0, 0.113, 0.92, 1.49, silk],
    [0.72, -0.78, 0, 0.113, 0.92, 1.49, silk],
    [0, -0.78, 0, 0.087, 0.85, 1.49, silk],
  ];
  const cars = new T.InstancedMesh(
    geometry,
    new T.MeshLambertMaterial(),
    14 * parts.length,
  );
  const matrix = new T.Matrix4();
  for (let i = 0; i < cars.count; i++) {
    cars.setColorAt(
      i,
      new T.Color(
        parts[i % parts.length][6] || colors[Math.floor(i / parts.length) % 5],
      ),
    );
  }
  cars.boundingSphere = new T.Sphere(new T.Vector3(), 14.7);
  parent.add(cars);
  return (angle: number) => {
    for (let i = 0; i < 14; i++) {
      const a = (i * tau) / 14 + angle;
      const x = Math.cos(a) * 10.83,
        y = Math.sin(a) * 10.83;
      for (let j = 0; j < parts.length; j++) {
        const [u, v, z, w, h, d] = parts[j];
        matrix.makeScale(w, h, d).setPosition(x + u, y + v, z);
        cars.setMatrixAt(i * parts.length + j, matrix);
      }
    }
    cars.instanceMatrix.needsUpdate = true;
  };
}

export function fair(scene: T.Scene, market: Market) {
  const block = new T.Group(),
    hub = new T.Group(),
    rotor = new T.Group();
  block.name = "Festival Square";
  scene.add(block);
  block.add(hub);
  hub.add(rotor);
  const stands = new Market(market.panels.map),
    k = stands.kit;
  const wheel = new Scenery(),
    x = 23,
    y = 13.98,
    z = 83.2;
  hub.position.set(x, y, z);
  hub.rotation.y = -Math.PI * 0.5;
  for (const s of [-1, 1]) {
    for (const dir of [-1, 1]) {
      const foot: Point = [x + s * 3.4, 0.25, z + dir * 6.37];
      k.beam(ink, foot, [x + s * 1.28, y, z], 0.81);
      k.beam(
        silk,
        [foot[0] - 0.36, foot[1], foot[2]],
        [x + s * 1.28 - 0.39, y, z],
        0.27,
      );
      k.box(enamel, [foot[0], 0.49, foot[2]], [2.5, 1.08, 2.38]);
      solids.push({ x: foot[0], z: foot[2], w: 1.26, d: 1.14, y: 1.07 });
    }
    const at = (a: number, r: number): Point => [
      r * Math.cos(a),
      r * Math.sin(a),
      s * 1.13,
    ];
    for (let i = 0; i < 28; i++) {
      const a = (tau * i) / 28,
        b = a + tau / 28;
      wheel.beam(silk, at(a, 10.83), at(b, 10.83), 0.234);
      wheel.beam(ink, at(a, 9.5), at(b, 9.5), 0.26);
      wheel.beam(
        gold,
        at(a, i % 2 ? 10.83 : 9.5),
        at(b, i % 2 ? 9.5 : 10.83),
        0.13,
      );
      wheel.part(
        "bud",
        i % 2 ? 0xffbe38 : 0xffffff,
        at(a, 10.83),
        [0.39, 0.39, 0.39],
        0,
        0,
        0,
        true,
      );
      if (i % 2 === 0) {
        wheel.beam(enamel, at(a, 1.3), at(a, 10.83), 0.179);
        wheel.beam(silk, at(a, 2.36), at(a + tau / 14, 9.5), 0.086);
      }
    }
  }
  for (let i = 0; i < 14; i++) {
    const a = (i * tau) / 14,
      u = 10.83 * Math.cos(a),
      v = 10.83 * Math.sin(a);
    wheel.beam(ink, [u, v, -1.16], [u, v, 1.16], 0.21, true);
  }
  wheel.beam(gold, [0, 0, -1.43], [0, 0, 1.45], 4.7, true);
  wheel.beam(enamel, [0, 0, -1.49], [0, 0, 1.53], 3.87, true);
  wheel.beam(silk, [0, 0, -1.57], [0, 0, 1.61], 1.87, true, true);
  wheel.flush(rotor);
  const seats = gondolas(hub);
  solids.push({ x, z, base: 2.08, y: 24.9, w: 1.27, d: 10.91 });
  for (const side of [-1, 1]) {
    for (const r of [0, 1, 2, 3]) {
      const fx = side * (8.72 + r * 5.87),
        fz = side === -1 ? 91.12 : 70.03;
      const coat = colors[(r + (side > 0 ? 1 : 2)) % 5];
      k.box(ink, [fx, 0.73, fz], [4.89, 1.42, 3.8]);
      k.box(coat, [fx, 0.86, fz], [5, 1.02, 3.88]);
      k.box(silk, [fx, 1.42, fz], [5.19, 0.18, 4.1]);
      solids.push({ x: fx, z: fz, w: 2.53, d: 1.91, y: 1.48 });
      solids.push({ x: fx, z: fz, w: 2.55, d: 2.18, base: 2.8, y: 4.19 });
      for (const d of [-1, 1])
        for (const v of [-1, 1]) {
          k.pipe(ink, [fx + d * 2.35, 2.13, fz + v * 1.75], 0.102, 2.72);
          k.pipe(gold, [fx + d * 2.35, 3.12, fz + v * 1.75], 0.38, 0.17);
        }
      for (let i = -4; i <= 4; i++) {
        const bx = fx + i * 0.56;
        k.part(
          "box",
          i % 2 ? coat : silk,
          [bx, 3.61, fz + 1.05],
          [0.57, 0.14, 2.34],
          0,
          0.43,
        );
        k.part(
          "box",
          i % 2 ? coat : silk,
          [bx, 3.61, fz - 1.05],
          [0.57, 0.14, 2.34],
          0,
          -0.43,
        );
        k.box(i % 2 ? coat : silk, [bx, 3.03, fz + 2.06], [0.56, 0.29, 0.12]);
        k.box(i % 2 ? coat : silk, [bx, 3.03, fz - 2.06], [0.56, 0.29, 0.12]);
        for (const v of [-1, 1])
          k.part(
            "bud",
            colors[(i + r + 5) % 5],
            [bx, 1.73, fz + 1.38 * v],
            [0.49, 0.62, 0.49],
          );
      }
    }
  }
  // Strings of bulbs draw the eye from the high street to the fair.
  for (const a of [-7.61, 8.08]) {
    const fz = 83 + a;
    for (const x of [-14, 12]) k.pipe(ink, [x, 3.12, fz], 0.17, 6.37);
    k.cable([-14, 6.19, fz], [12, 6.19, fz], 1.26, 0.051);
    for (let i = 0; i < 19; i++) {
      const t = (i + 1) / 20;
      k.part(
        "bud",
        i % 2 ? 0xffd871 : 0xff7b68,
        [-14 + 26 * t, 6.03 - 1.26 * 4 * t * (1 - t), fz],
        [0.36, 0.41, 0.36],
        0,
        0,
        0,
        true,
      );
    }
  }
  for (const side of [-1, 1]) {
    const fz = z + side * 5;
    k.pipe(mint, [10, 2.61, fz], 0.42, 5.29);
    k.pipe(ink, [10, 0.53, fz], 0.82, 1.06);
    k.pipe(silk, [10, 4.21, fz], 0.52, 0.23);
    stands.planter(9.71, fz + side * 1.49, Math.PI / 2, 1.66);
  }
  k.box(enamel, [10, 5.38, z], [0.6, 0.41, 10.91]);
  stands.sign(9, [9.56, 5.31, z], 6.42, 1.97, -Math.PI / 2);
  k.shade(x, z, 24, 17, 0.084);
  stands.finish(block);
  return (time: number, cam: T.Camera) => {
    block.visible = cam.position.z > -32 && Math.abs(cam.position.x - x) < 112;
    if (!block.visible) return;
    const a = time * 0.111;
    rotor.rotation.z = a;
    seats(a);
  };
}
