import * as T from "three";
import { Market } from "./market";
import { Scenery, tau } from "./scenery";
import type { Point } from "./scenery";
import { solids } from "../physics/map";

const ink = 0x1d2549,
  cobalt = 0x294986,
  jade = 0x27cece,
  gold = 0xefac50,
  stone = 0xead8b2;

/** The telescope is mounted through the open slot of a ribbed hemispherical dome. */
export function observatory(scene: T.Scene, market: Market) {
  const block = new T.Group(),
    pub = new Market(market.panels.map),
    k = pub.kit;
  scene.add(block);
  const x = 116,
    z = -73.9;
  for (const [color, y, w, h] of [
    [ink, 0.35, 22, 0.75],
    [stone, 1.05, 21.5, 0.75],
    [cobalt, 4.52, 20.44, 6.53],
    [ink, 7.53, 21.55, 0.62],
    [gold, 7.86, 21.8, 0.24],
    [stone, 8.52, 21.22, 1.22],
    [ink, 9.33, 21.33, 0.63],
    [gold, 9.76, 20.5, 0.34],
  ])
    k.pipe(color, [x, y, z], w, h);
  solids.push({ x, z, y: 9.78, w: 9.56, d: 9.56 });
  solids.push({ x, z, y: 17.2, base: 9.78, w: 6.72, d: 6.72 });
  k.shade(x, z, 27, 29);
  for (let i = 0; i < 24; i++) {
    const a = (i * tau) / 24;
    const at = (r: number, y: number): Point => [
      x + Math.sin(a) * r,
      y,
      z + Math.cos(a) * r,
    ];
    k.pipe(stone, at(10.21, 4.19), 0.51, 6.55);
    k.pipe(gold, at(10.21, 1.41), 0.76, 0.46);
    k.pipe(gold, at(10.21, 7.11), 0.75, 0.31);
    k.box(ink, at(10.46, 5.08), [1.46, 3.54, 0.21], a);
    k.box(
      i % 3 === 0 ? 0xffbe64 : 0x60b7d7,
      at(10.61, 5.1),
      [1.19, 3.22, 0.13],
      a,
      true,
    );
    k.box(ink, at(10.72, 5.1), [0.11, 3.26, 0.11], a);
    k.box(ink, at(10.72, 5.62), [1.34, 0.14, 0.12], a);
    k.pipe(ink, at(10.62, 8.55), 0.122, 1.34);
    const b = a + tau / 24;
    k.beam(
      ink,
      at(10.62, 9.24),
      [x + Math.sin(b) * 10.62, 9.24, z + Math.cos(b) * 10.62],
      0.114,
    );
  }
  const r = 9.91;
  const dome = new T.Mesh(
    new T.SphereGeometry(r, 36, 16, 0.39, tau - 0.78, 0, Math.PI * 0.5),
    new T.MeshStandardMaterial({
      color: 0x26508d,
      side: T.DoubleSide,
      roughness: 0.36,
      metalness: 0.27,
    }),
  );
  dome.position.set(x, 9.88, z);
  dome.castShadow = dome.receiveShadow = true;
  block.add(dome);
  const surface = (a: number, b: number): Point => [
    x - r * Math.cos(a) * Math.sin(b),
    9.88 + r * Math.cos(b),
    z + r * Math.sin(a) * Math.sin(b),
  ];
  for (let j = 0; j <= 12; j++) {
    const a = 0.39 + (j * (tau - 0.78)) / 12;
    for (let i = 0; i < 10; i++) {
      const b = (i * tau) / 40;
      k.beam(
        j % 12 ? 0x869bba : gold,
        surface(a, b),
        surface(a, b + tau / 40),
        j % 12 ? 0.155 : 0.36,
      );
    }
  }
  k.pipe(gold, [x, 19.8, z], 2.08, 0.57);
  k.pipe(ink, [x, 20.84, z], 0.41, 2.1);
  k.part("bud", jade, [x, 22.26, z], [1.12, 2.1, 1.12], 0, 0, 0, true);
  // Shallow entrance portico, with a clear path along the west promenade.
  k.box(ink, [104.53, 2.57, z], [1.88, 5.26, 6.93]);
  k.box(stone, [104.33, 5.28, z], [2.43, 0.44, 7.65]);
  for (const side of [-1, 1]) {
    const b = z + side * 2.88;
    k.pipe(stone, [103.31, 2.69, b], 0.7, 5.44);
    k.pipe(gold, [103.31, 0.53, b], 0.88, 1.08);
    k.box(cobalt, [103.5, 2.19, z + side * 0.96], [0.29, 4.28, 1.87]);
    k.box(0x75eeef, [103.33, 2.7, z + side * 0.96], [0.11, 1.98, 1.5], 0, true);
    k.box(gold, [103.23, 1.51, z + side * 0.21], [0.09, 0.86, 0.12]);
    pub.planter(101.9, z + side * 4.86, Math.PI / 2, 2.7);
  }
  solids.push({ x: 104.43, z, w: 1.04, d: 3.37, y: 5.52 });
  pub.sign(6, [102.94, 4.95, z], 6.03, 1.57, -Math.PI / 2);
  // Satellite instruments, calibrated circles and radial paving.
  const orbit = new T.Group();
  orbit.position.set(99.75, 2.68, z + 7.86);
  const mechanism = new Scenery();
  for (let i = 0; i < 3; i++)
    mechanism.part(
      "ring",
      i === 1 ? jade : gold,
      [0, 0, 0],
      [3.6 - i * 0.61, 3.6 - i * 0.61, 2.54],
      i * 1.03,
      i * 0.8,
    );
  mechanism.part("bud", 0xffd966, [0, 0, 0], [1.26, 1.26, 1.26], 0, 0, 0, true);
  mechanism.flush(orbit);
  block.add(orbit);
  k.pipe(ink, [99.75, 0.53, z + 7.86], 2.69, 1.05);
  k.pipe(gold, [99.75, 1, z + 7.86], 2.85, 0.13);
  for (let j = 0; j < 2; j++) {
    const bx = j === 0 ? 128.34 : 119.65,
      bz = j === 0 ? -79.5 : z + 12.79;
    k.pipe(stone, [bx, 3.6, bz], 5.14, 7.18);
    k.pipe(ink, [bx, 7.29, bz], 5.78, 0.41);
    for (const y of [0.51, 3.54, 6.76]) k.pipe(gold, [bx, y, bz], 5.36, 0.18);
    for (let i = 0; i < 10; i++) {
      const a = (i * tau) / 10;
      k.box(
        ink,
        [bx + Math.sin(a) * 2.51, 5.21, bz + Math.cos(a) * 2.51],
        [0.92, 1.99, 0.23],
        a,
      );
      k.box(
        0xffdf98,
        [bx + Math.sin(a) * 2.62, 5.21, bz + Math.cos(a) * 2.62],
        [0.74, 1.82, 0.14],
        a,
        true,
      );
    }
    k.part("crown", cobalt, [bx, 9.25, bz], [6.22, 4.11, 6.22]);
    k.pipe(gold, [bx, 11.38, bz], 0.15, 1.39);
    solids.push({ x: bx, z: bz, w: 2.41, d: 2.41, y: 7.45 });
  }
  for (const side of [-1, 1]) {
    for (let j = 0; j < 7; j++) {
      const bx = 96.9 + j * 1.2,
        bz = z + side * 3.4;
      k.box(gold, [bx, 0.029, bz], [1.16, 0.037, 0.19]);
      k.box(ink, [bx, 0.021, bz + side * 0.23], [1.16, 0.032, 0.18]);
      if (j % 3 === 0) {
        k.pipe(ink, [bx, 1.13, bz], 0.19, 2.26);
        k.pipe(gold, [bx, 2.26, bz], 0.4, 0.15);
        k.part(
          "bud",
          0xb7ffff,
          [bx, 2.78, bz],
          [0.69, 1.07, 0.69],
          0,
          0,
          0,
          true,
        );
      }
    }
  }
  const scope = new T.Group(),
    tube = new Scenery();
  scope.position.set(x, 10.02, z);
  for (const [from, to, width, color] of [
    [-3, 3, 2.01, ink],
    [3, 12.81, 2.8, stone],
    [5.3, 5.98, 3.31, gold],
    [7.3, 7.71, 3.15, cobalt],
    [9.25, 9.63, 3.34, gold],
    [11.74, 15.46, 3.65, cobalt],
    [14.67, 15.83, 4.04, gold],
    [15.82, 15.99, 3.62, ink],
    [15.98, 16.05, 2.96, 0x55fffc],
  ])
    tube.beam(
      color,
      [-from, 0, 0],
      [-to, 0, 0],
      width,
      true,
      color === 0x55fffc,
    );
  for (const s of [-1, 1])
    tube.beam(ink, [-3, 0.66, s * 1.51], [-13.49, 0.66, s * 1.51], 0.17, true);
  tube.flush(scope);
  block.add(scope);
  pub.finish(block);
  return (time: number, cam: T.Camera) => {
    block.visible = cam.position.distanceToSquared(dome.position) < 146 * 146;
    if (!block.visible) return;
    scope.rotation.z = -0.48 - Math.cos(time * 0.21) * 0.17;
    scope.rotation.y = 0.108 * Math.sin(time * 0.15);
    orbit.rotation.y = time * 0.48;
    orbit.rotation.x = 0.36 * Math.cos(time * 0.62);
  };
}
