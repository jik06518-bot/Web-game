import * as T from "three";
import { Scenery } from "./scenery";
import { solids } from "../physics/map";

const dark = 0x20334a,
  cream = 0xffdda2,
  copper = 0xd59655,
  red = 0x803550;
export function station(scene: T.Scene, k: Scenery) {
  // The train at the Silver platform is deliberately stationary in the story.
  for (const x of [-47, -44])
    k.box(0x926452, [x, 0.098, -11], [0.14, 0.11, 34]);
  for (let n = 0; n < 27; n++)
    k.box(0x75524b, [-45.5, 0.04, -26 + n * 1.16], [3.77, 0.082, 0.39]);
  for (let i = 0; i < 5; i++) {
    const z = -22 + i * 5.7;
    k.box(dark, [-45.5, 0.59, z], [3.29, 0.57, 5.51]);
    k.box(red, [-45.5, 1.58, z], [3.55, 1.58, 5.55]);
    k.box(cream, [-45.5, 2.52, z], [3.57, 1.51, 5.55]);
    k.box(copper, [-45.5, 1.4, z], [3.61, 0.12, 5.59]);
    k.box(dark, [-45.5, 3.28, z], [3.93, 0.31, 5.67]);
    k.box(0x3f5065, [-45.5, 3.55, z], [3.46, 0.27, 5.61]);
    for (const s of [-1, 1]) {
      const x = -45.5 + s * 1.81;
      for (const delta of [-1.77, 1.77]) {
        k.beam(
          dark,
          [x - 0.16, 0.48, z + delta],
          [x + 0.16, 0.48, z + delta],
          0.86,
          true,
        );
        k.beam(
          copper,
          [x - 0.18, 0.48, z + delta],
          [x + 0.18, 0.48, z + delta],
          0.41,
          true,
        );
      }
      for (const u of [-2.03, -0.76, 0.51]) {
        k.box(dark, [x, 2.46, z + u], [0.11, 1.18, 1.17]);
        k.box(
          i % 3 ? 0xffbe6e : 0xffe8a4,
          [x, 2.46, z + u],
          [0.128, 1.05, 1.023],
          0,
          true,
        );
        k.box(red, [x, 2.75, z + u], [0.16, 0.104, 1.14]);
        k.box(copper, [x, 1.4, z + u], [0.132, 0.12, 1.29]);
      }
      k.box(dark, [x, 1.95, z + 1.94], [0.143, 2.31, 1.39]);
      for (const edge of [-1, 1]) {
        k.box(red, [x, 1.95, z + 1.94 + 0.34 * edge], [0.157, 2.22, 0.61]);
        k.box(0x86bdc3, [x, 2.38, z + 1.94 + 0.34 * edge], [0.175, 0.86, 0.46]);
        k.box(copper, [x, 1.64, z + 1.94 + 0.15 * edge], [0.21, 0.36, 0.069]);
      }
    }
  }
  solids.push({ x: -45.5, z: -10.6, w: 1.88, d: 14.19, y: 3.71 });
  solids.push({ x: -43, z: -10, w: 6, d: 15.5, base: 5.82, y: 7.46 });
  for (let j = 0; j < 20; j++) {
    k.box(0xe9a34d, [-42.42, 0.022, -24.68 + j * 1.49], [0.51, 0.037, 1.455]);
    for (const s of [-1, 1])
      k.box(
        cream,
        [-42.42 + 0.14 * s, 0.053, -24.68 + j * 1.49],
        [0.04, 0.022, 1.431],
      );
  }
  for (const z of [-18.4, -10.4, -2.4]) {
    k.box(dark, [-42.4, 5.49, z], [7.81, 0.18, 0.46]);
    k.box(cream, [-42.4, 5.32, z], [6.71, 0.19, 0.31], 0, true);
  }
  // An enamel pendulum arm that catches on the same second until the bells are solved.
  const second = new T.Group();
  second.position.set(0, 26 - 9 * 0.54, -57.37);
  const hand = new T.Mesh(
    new T.BoxGeometry(0.091, 3.43, 0.052),
    new T.MeshBasicMaterial({ color: 0xb3324b }),
  );
  hand.position.y = 1.25;
  second.add(hand);
  scene.add(second);
  return (time: number, restored: boolean) => {
    second.rotation.z = restored
      ? (-time * Math.PI) / 30
      : 0.16 + 0.087 * Math.sin(time * 4.6);
  };
}

export function bellTowers(kit: Scenery) {
  for (const x of [-13, 0, 13]) {
    const col = x === 0 ? 0xffb534 : x < 0 ? 0x59d9ff : 0xff6694;
    kit.pipe(dark, [x, 0.25, -44], 2.42, 0.51);
    kit.pipe(copper, [x, 0.51, -44], 2.25, 0.18);
    for (const side of [-1, 1]) {
      kit.pipe(red, [x + side * 0.96, 1.92, -44], 0.2, 3.14);
      kit.pipe(copper, [x + side * 0.96, 2.97, -44], 0.34, 0.19);
    }
    kit.box(dark, [x, 3.42, -44], [2.65, 0.21, 1.03]);
    kit.box(copper, [x, 3.29, -44], [2.43, 0.09, 1.17]);
    kit.pipe(copper, [x, 2.92, -44], 0.12, 0.7);
    kit.part("bud", col, [x, 2.48, -44], [1.16, 1.19, 1.16], 0, 0, 0, true);
    kit.pipe(col, [x, 2.05, -44], 1.12, 0.93, true);
    kit.pipe(copper, [x, 1.63, -44], 1.29, 0.25);
    kit.pipe(col, [x, 1.48, -44], 1.53, 0.14, true);
    kit.part("bud", dark, [x, 1.23, -44], [0.35, 0.49, 0.35]);
    kit.shade(x, -44, 3.9, 3.21);
  }
}
