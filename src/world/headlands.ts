import * as T from "three";
import { Scenery, sequence, tau } from "./scenery";
import type { Point } from "./scenery";

/** Low coastal foothills leave a broad sightline out to the water. */
export function headlands(scene: T.Scene) {
  const rand = sequence(1794);
  const positions: number[] = [],
    colors: number[] = [];
  const terrain = (a: Point, b: Point, c: Point, color: number) => {
    const shade = new T.Color(color).multiplyScalar(0.73 + rand() * 0.36);
    positions.push(...a, ...b, ...c);
    for (let i = 0; i < 3; i++) colors.push(shade.r, shade.g, shade.b);
  };
  const n = 155;
  const ridge = (
    x: number,
    z: number,
    radius: number,
    height: number,
    aspect: number,
    coast = false,
  ) => {
    const count = coast ? n : 27;
    const rings: Point[][] = Array.from({ length: 5 }, () => []);
    for (let i = 0; i < count; i++) {
      const a = (i * tau) / count;
      const shape =
        1 + 0.096 * Math.sin(5 * a) + 0.054 * Math.sin(11 * a) + rand() * 0.05;
      const peak = coast
        ? 0.76 -
          0.21 * Math.sin(a * 7) +
          0.21 * Math.sin(a * 16) +
          rand() * 0.27
        : 1 + Math.cos(a * 3) * 0.19 + rand() * 0.07;
      for (let j = 0; j < 5; j++) {
        const d = radius * shape * (coast ? 0.93 + j * 0.09 : 1 - j * 0.24);
        const h = coast
          ? [0, 0.28, 0.59, 1.05, 0.46][j]
          : [0, 0.21, 0.65, 0.94, 1.08][j];
        const gap = coast
          ? Math.min(1, Math.max(0, 1.51 - 2 * Math.cos(a)))
          : 1;
        rings[j].push([
          x + Math.sin(a) * d,
          -2 + h * height * peak * gap,
          z + Math.cos(a) * d * aspect,
        ]);
      }
    }
    for (let i = 0; i < count; i++) {
      const next = (i + 1) % count;
      for (let j = 1; j < 5; j++) {
        const a = rings[j - 1][i],
          b = rings[j - 1][next],
          c = rings[j][next],
          d = rings[j][i];
        const shade = (
          coast
            ? [0, 0x337984, 0x397491, 0x567da9, 0xafdce4]
            : [0, 0xbfb8a3, 0x497e7f, 0x50956d, 0x7fbb64]
        )[j];
        terrain(a, b, c, shade);
        terrain(a, c, d, shade);
      }
      if (!coast)
        terrain(rings[4][i], rings[4][next], [x, height - 2, z], 0x82bd66);
    }
  };
  ridge(0, -12, 193, 44, 1.02, true);
  for (const [x, z, r, h] of [
    [-98, 144, 43, 16],
    [-68, 160, 29, 21],
    [59, 151, 35, 18],
    [101, 147, 26, 10],
    [-147, 63, 29, 17],
    [156, 18, 31, 20],
  ])
    ridge(x, z, r, h, 0.69);
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  // Same color response on each face keeps tiny facets readable through haze.
  const mesh = new T.Mesh(
    geo,
    new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }),
  );
  scene.add(mesh);
  const kit = new Scenery(),
    ivory = 0xfffaeb,
    coral = 0xee674f,
    ink = 0x203a52;
  const rotors: T.Group[] = [];
  for (const [x, z, h] of [
    [-111, 142, 24],
    [-87, 143, 31],
    [-63, 154, 26],
    [47, 147, 23],
    [75, 142, 27],
    [106, 146, 23],
  ]) {
    const y = h + 12;
    kit.pipe(ivory, [x, y * 0.5, z], 1.09, y);
    kit.pipe(coral, [x, y - 2.36, z], 1.12, 1.06);
    kit.box(ivory, [x, y, z], [2.22, 2.1, 4.21]);
    const blades = new Scenery(),
      rotor = new T.Group();
    rotor.position.set(x, y, z - 2.28);
    blades.part("bud", ink, [0, 0, 0], [2.47, 2.47, 2.96]);
    blades.part("bud", ivory, [0, 0, -0.55], [2.01, 2.01, 2.53]);
    for (let j = 0; j < 3; j++) {
      const a = (j * tau) / 3;
      blades.part(
        "crown",
        ivory,
        [Math.sin(a) * 7, Math.cos(a) * 7, 0],
        [1.44, 12.85, 0.56],
        0,
        0,
        -a,
      );
      blades.beam(
        coral,
        [Math.sin(a) * 12.27, Math.cos(a) * 12.27, 0],
        [Math.sin(a) * 13.45, Math.cos(a) * 13.45, 0],
        0.28,
      );
    }
    blades.flush(rotor);
    rotors.push(rotor);
    scene.add(rotor);
  }
  kit.flush(scene);
  const ferry = new T.Group(),
    boat = new Scenery();
  for (const [y, w, h, d, color] of [
    [0.13, 18, 1.3, 6, ink],
    [0.94, 19, 0.49, 6.37, coral],
    [1.5, 19.5, 0.92, 6.46, ivory],
    [2.41, 13.85, 1.61, 5.25, ivory],
    [3.32, 14.4, 0.28, 5.6, ink],
    [4.05, 6.12, 1.26, 4.03, ivory],
    [4.7, 6.76, 0.29, 4.4, coral],
  ])
    boat.box(color, [y > 3.5 ? 2.45 : 0, y, 0], [w, h, d]);
  for (const s of [-1, 1]) {
    for (let i = -5; i <= 5; i++)
      boat.box(ink, [i * 1.14, 2.55, 2.63 * s], [0.92, 0.88, 0.15]);
    boat.box(ink, [2.45, 4.11, 2.07 * s], [5.6, 0.68, 0.13]);
    for (let i = 0; i < 4; i++)
      boat.part(
        "ring",
        0xf58848,
        [i * 3.86 - 6, 1.61, s * 3.23],
        [0.97, 0.97, 0.97],
      );
  }
  boat.pipe(ink, [3.36, 5.5, 0], 0.17, 2.15);
  for (let i = 0; i < 4; i++) {
    const a = 1 - i * 0.11;
    boat.box(
      coral,
      [-3.72 + i * 0.29, 4 + i * 0.44, 0],
      [a * 2.35, 0.52, a * 2.15],
    );
  }
  boat.flush(ferry);
  scene.add(ferry);
  return (time: number, cam: T.Camera) => {
    rotors.forEach((g, i) => {
      g.visible = cam.position.z > -65;
      g.rotation.z = time * (0.47 + i * 0.023) + i;
    });
    ferry.position.set(
      157 * Math.sin(time * 0.029),
      -1.42 + 0.18 * Math.cos(1.47 * time),
      114 + 5 * Math.sin(0.31 * time),
    );
    ferry.rotation.set(
      0.022 * Math.sin(time),
      0.124 * Math.cos(time * 0.41),
      0.012 * Math.cos(time * 1.45),
    );
  };
}
