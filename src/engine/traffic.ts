import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// Bake the local transforms once. Each car costs one draw even with its trim.
export function coach(index: number) {
  const parts: T.BufferGeometry[] = [];
  function part(
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    tire = false,
  ) {
    const g = tire
      ? new T.CylinderGeometry(0.5, 0.5, 1, 20)
          .rotateZ(Math.PI / 2)
          .toNonIndexed()
      : Math.min(w, h, d) > 0.18
        ? new RoundedBoxGeometry(1, 1, 1, 1, 0.14)
        : new T.BoxGeometry().toNonIndexed();
    g.scale(w, h, d).translate(x, y, z);
    const rgb = new T.Color(c),
      a = new T.BufferAttribute(
        new Float32Array(g.attributes.position.count * 3),
        3,
      );
    for (let i = 0; i < a.count; i++) a.setXYZ(i, rgb.r, rgb.g, rgb.b);
    g.setAttribute("color", a);
    parts.push(g);
  }
  const paint = [0x943750, 0x195d69, 0xf5c775, 0x544498, 0x3271ad, 0xd66d37][
      index % 6
    ],
    gold = 0xffcf82,
    ink = 0x232239;
  part(paint, 0, 0.68, 0, 1.8, 0.61, 4.1);
  part(paint, 0, 1, 1.18, 1.48, 0.29, 1.68);
  part(gold, 0, 0.98, 0, 1.82, 0.05, 4);
  part(0x254764, 0, 1.36, -0.62, 1.58, 0.82, 2.4);
  part(0x8dc3cf, 0, 1.52, -0.62, 1.585, 0.12, 2.4);
  part(ink, 0, 1.82, -0.62, 1.8, 0.19, 2.57);
  part(gold, 0, 1.7, -0.62, 1.7, 0.06, 2.46);
  part(ink, 0, 0.83, 2.065, 0.81, 0.62, 0.08);
  for (let k = -3; k <= 3; k++)
    part(gold, k * 0.11, 0.83, 2.12, 0.038, 0.58, 0.04);
  for (const s of [-1, 1]) {
    part(paint, s * 0.84, 0.725, -0.59, 0.18, 0.39, 1.67);
    part(gold, s * 0.917, 0.84, -0.51, 0.06, 0.044, 0.23);
    part(ink, s * 0.94, 1.29, 0.29, 0.26, 0.15, 0.13);
    part(ink, s * 0.83, 0.445, 0, 0.21, 0.17, 4.1);
    part(gold, 0, 0.41, 2.08 * s, 1.9, 0.13, 0.14);
    part(0xffedb5, s * 0.66, 0.9, 2.08, 0.29, 0.26, 0.12);
    part(0xff4249, s * 0.65, 0.81, -2.06, 0.24, 0.14, 0.08);
    part(ink, s * 0.91, 0.38, 0, 0.27, 0.11, 2.3);
    for (const z of [-1.77, -0.7, 0.54])
      part(paint, 0.79 * s, 1.36, z, 0.1, 0.78, 0.11);
    for (const z of [-1.38, 1.4]) {
      part(ink, s * 0.89, 0.41, z, 0.31, 0.82, 0.82, true);
      part(gold, s * 1.05, 0.41, z, 0.04, 0.47, 0.47, true);
      part(paint, s * 0.93, 0.86, z, 0.33, 0.13, 1.03);
    }
  }
  const m = new T.Mesh(
    mergeGeometries(parts),
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.48 }),
  );
  m.castShadow = true;
  return m;
}
