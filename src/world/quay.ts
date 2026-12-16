import * as T from "three";
import { Scenery, sequence, tau } from "./scenery";
import type { Point } from "./scenery";
import { tide } from "./canal";
import { solids } from "../physics/map";
import type { Market } from "./market";

const ink = 0x173b52,
  brass = 0xf3b754,
  ceramic = 0xfff0d7,
  crimson = 0xc03c39,
  sea = 0x238695;

function sailboat(
  parent: T.Group,
  x: number,
  z: number,
  scale: number,
  yaw: number,
  color: number,
) {
  const vessel = new T.Group(),
    k = new Scenery();
  vessel.position.set(x, 0, z);
  vessel.rotation.y = yaw;
  vessel.scale.setScalar(scale);
  const pts: number[] = [],
    colors: number[] = [];
  function tri(a: Point, b: Point, c: Point, hue: number) {
    const rgb = new T.Color(hue);
    pts.push(...a, ...b, ...c);
    for (let i = 0; i < 3; i++) colors.push(rgb.r, rgb.g, rgb.b);
  }
  for (const s of [-1, 1]) {
    let last: Point = [-3.54, 0.87, 0.89 * s],
      base: Point = [-3.3, -0.48, 0.61 * s];
    for (const [u, w, y] of [
      [-2.27, 1.35, 0.76],
      [0.91, 1.26, 0.78],
      [2.64, 0.81, 1.03],
      [4.32, 0.025, 1.36],
    ]) {
      const p: Point = [u, y, s * w],
        q: Point = [u * 0.82, -0.48, w * 0.59 * s];
      tri(last, p, base, color);
      tri(base, p, q, color);
      tri(last, p, [last[0], last[1], 0], 0xbc7c51);
      tri(p, [u, y, 0], [last[0], last[1], 0], 0xad714b);
      k.beam(ceramic, last, p, 0.154);
      k.beam(
        brass,
        [last[0], last[1] - 0.16, last[2]],
        [p[0], p[1] - 0.16, p[2]],
        0.071,
      );
      last = p;
      base = q;
    }
  }
  k.box(color, [-3.4, 0.21, 0], [0.26, 1.24, 1.85]);
  k.box(ceramic, [-1.55, 1.17, 0], [2.3, 0.83, 1.84]);
  k.box(ink, [-1.55, 1.44, 0], [2.36, 0.41, 1.93]);
  k.box(color, [-1.55, 1.71, 0], [2.44, 0.17, 2]);
  k.pipe(ink, [0, 4.96, 0], 0.15, 8.94);
  k.beam(ink, [-3.21, 2.1, 0], [0.12, 2.1, 0], 0.119, true);
  k.beam(ink, [0.15, 8.67, 0], [4.1, 1.52, 0], 0.048);
  k.beam(ink, [-0.11, 8.87, 0], [-3.16, 2.21, 0], 0.047);
  // A pair of bowed triangular sails with sewn colour bands.
  for (const s of [-1, 1]) {
    const mast: Point = [0.13 * s, 8.34, 0];
    const point = (u: number, v: number): Point => [
      s * (0.13 + u * (s < 0 ? 2.77 : 3.37) * v),
      8.34 - v * 6.13,
      Math.sin(u * Math.PI) * v * 0.68,
    ];
    for (let j = 0; j < 7; j++) {
      const u = j / 7,
        v = (j + 1) / 7;
      tri(mast, point(u, 0.62), point(v, 0.62), ceramic);
      for (const [a, b, tint] of [
        [0.62, 0.76, color],
        [0.76, 0.83, brass],
        [0.83, 1, ceramic],
      ]) {
        tri(point(u, a), point(u, b), point(v, b), tint);
        tri(point(u, a), point(v, b), point(v, a), tint);
      }
    }
  }
  tri([0, 8.83, 0], [0, 9.43, 0], [-1.5, 9.04, 0.21], crimson);
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  g.computeVertexNormals();
  vessel.add(
    new T.Mesh(
      g,
      new T.MeshLambertMaterial({ side: T.DoubleSide, vertexColors: true }),
    ),
  );
  k.flush(vessel);
  parent.add(vessel);
  return vessel;
}

export function harbour(scene: T.Scene, market: Market) {
  const k = market.kit;
  const { material, clock } = tide(true);
  const ocean = new T.Mesh(
    new T.PlaneGeometry(840, 800).rotateX(-Math.PI / 2),
    material,
  );
  ocean.position.set(30, -1.34, 0);
  scene.add(ocean);
  // The waterfront promenade runs north and south of the canal mouth.
  for (const [from, to] of [
    [-64, -36.57],
    [-27.43, 48],
  ]) {
    const len = to - from,
      z = (from + to) * 0.5;
    for (let j = 0; j < 34; j++) {
      k.box(
        [0x9d6054, 0xba795e, 0xb47c61, 0xaf7255][j % 4],
        [146 + j * 0.62, 0.016, z],
        [0.597, 0.052, len],
      );
    }
    for (let i = from + 1; i < to; i += 3.54) {
      k.pipe(ink, [164.57, 0.13, i], 0.61, 1.92);
      k.pipe(brass, [164.57, 1.08, i], 0.69, 0.13);
      if (i + 3.54 < to)
        k.cable([164.57, 0.86, i], [164.57, 0.86, i + 3.54], 0.31, 0.069);
      if (Math.floor(i) % 3 === 0 && Math.abs(i + 9) > 5) {
        k.pipe(ink, [145.4, 1.95, i], 0.146, 3.98);
        k.pipe(brass, [145.4, 3.8, i], 0.36, 0.29);
        k.pipe(0xfff5ac, [145.4, 4.16, i], 0.43, 0.58, true);
        k.part("crown", ink, [145.4, 4.63, i], [0.9, 0.45, 0.9]);
      }
    }
  }
  const lampX = 155.41,
    lampZ = -20.42;
  solids.push({ x: lampX, z: lampZ, y: 18.9, w: 2.29, d: 2.29 });
  k.pipe(ink, [lampX, 0.43, lampZ], 6.97, 0.83);
  for (let i = 0; i < 7; i++) {
    const width = 5.45 - 0.33 * i;
    k.pipe(i % 2 ? crimson : ceramic, [lampX, 1.8 + i * 2, lampZ], width, 2.01);
    k.pipe(ink, [lampX, 0.91 + i * 2, lampZ], width + 0.09, 0.124);
    if (i % 2 === 0)
      k.box(
        ink,
        [lampX - width * 0.485, 1.79 + i * 2, lampZ],
        [0.15, 0.95, 0.51],
      );
  }
  k.pipe(ink, [lampX, 14.95, lampZ], 6.18, 0.59);
  k.pipe(brass, [lampX, 15.25, lampZ], 6.21, 0.17);
  k.pipe(0xfff2ae, [lampX, 16.53, lampZ], 2.96, 2.5, true);
  k.pipe(ink, [lampX, 17.85, lampZ], 4.49, 0.25);
  k.part("crown", crimson, [lampX, 19.04, lampZ], [4.41, 2.31, 4.41]);
  k.pipe(brass, [lampX, 20.53, lampZ], 0.18, 1.46);
  for (let i = 0; i < 16; i++) {
    const a = (i * tau) / 16,
      pt = (r: number, y: number): Point => [
        lampX + Math.cos(a) * r,
        y,
        lampZ + Math.sin(a) * r,
      ];
    if (i % 2 === 0) k.pipe(ink, pt(1.63, 16.41), 0.18, 2.57);
    k.pipe(ink, pt(2.81, 15.83), 0.088, 1.09);
    k.beam(
      ink,
      pt(2.81, 16.38),
      [
        lampX + Math.cos(a + tau / 16) * 2.81,
        16.38,
        lampZ + Math.sin(a + tau / 16) * 2.81,
      ],
      0.11,
    );
  }
  const beacon = new T.Group();
  beacon.position.set(lampX, 16.5, lampZ);
  const lens = new T.Mesh(
    new T.CylinderGeometry(1.41, 0.7, 14, 18, 1, true).rotateZ(-Math.PI / 2),
    new T.MeshBasicMaterial({
      color: 0xffdd83,
      transparent: true,
      opacity: 0.105,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  lens.position.x = 8.4;
  beacon.add(lens);
  scene.add(beacon);
  // Warehouse arch, hand-operated dock crane and signal pennants.
  market.sign(7, [148, 5.27, -9], 7.25, 2.17, -Math.PI / 2);
  for (const z of [-13, -5]) {
    k.pipe(ink, [148, 2.89, z], 0.41, 5.88);
    k.pipe(brass, [148, 1.06, z], 0.54, 0.19);
    k.beam(
      brass,
      [148, 3.22, z],
      [148, 5.03, z + (z === -13 ? 1.64 : -1.64)],
      0.16,
    );
  }
  k.box(ink, [148, 6.45, -9], [1.08, 0.29, 9.6]);
  for (const z of [6.9, 37, -49]) {
    const x = 156;
    k.pipe(ink, [x, 0.42, z], 4.19, 0.88);
    k.pipe(brass, [x, 3.94, z], 0.95, 7.77);
    k.beam(ink, [x, 6.31, z], [x + 10.48, 10.38, z], 0.44);
    k.beam(brass, [x, 7.71, z], [x + 10.48, 10.38, z], 0.23);
    k.beam(ink, [x + 10.48, 10.38, z], [x + 10.48, 3.73, z], 0.076);
    k.box(brass, [x + 10.48, 3.78, z], [0.58, 0.65, 0.42]);
    k.box(sea, [x - 0.64, 5.73, z], [2.03, 1.98, 1.61]);
    k.box(ink, [x - 0.64, 6.02, z], [2.08, 0.78, 1.69]);
    solids.push({ x, z, w: 1.04, d: 1.03, y: 7.95 });
    for (let n = 0; n < 3; n++) {
      k.box(
        n === 1 ? crimson : ink,
        [151 + n * 1.52, 0.88, z + 2],
        [1.47, 1.72, 1.81],
      );
      k.box(brass, [151 + n * 1.52, 0.89, z + 2], [1.51, 0.19, 1.84]);
    }
  }
  for (const z of [-3.6, -14.4]) {
    market.planter(149.31, z, 0, 3.8);
    k.box(ink, [153.3, 0.57, z], [1.24, 1.04, 1.24]);
    k.box(brass, [153.3, 0.56, z], [1.27, 0.13, 1.27]);
    for (let j = 0; j < 3; j++)
      k.part(
        "ring",
        j ? ink : crimson,
        [153.45 + j * 0.24, 1.47, z],
        [1, 1, 1],
        Math.PI / 2,
      );
  }
  const boats = new T.Group();
  scene.add(boats);
  const hulls = [
    sailboat(boats, 176, -7, 1.43, 0.96, sea),
    sailboat(boats, 189, -24, 1.18, 0.51, crimson),
    sailboat(boats, 174, 17, 1.05, 1.27, 0x40508f),
  ];
  // Rocky headlands keep the skyline legible beyond the water.
  const random = sequence(123);
  for (let i = 0; i < 18; i++) {
    if (i > 6 && i < 11) continue;
    k.part(
      "bud",
      i % 2 ? 0x537a94 : 0x50758a,
      [247 + random() * 27, -5, -168 + i * 18],
      [24 + random() * 34, 10 + random() * 33, 39],
      random() * 3,
    );
  }
  return (time: number, cam: T.Camera) => {
    clock.value = time;
    beacon.rotation.y = -0.63 * time;
    boats.visible = cam.position.x > 62;
    if (boats.visible)
      hulls.forEach((boat, i) => {
        boat.position.y = -1.42 + 0.138 * Math.cos(time * 1.34 + i * 2);
        boat.rotation.x = 0.075 * Math.sin(time * 0.93 + i);
        boat.rotation.z = 0.049 * Math.cos(time * 1.3 + i);
      });
  };
}
