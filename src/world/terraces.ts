import * as T from "three";
import { blocks } from "./blocks";
import { painted, sequence, type Point } from "./scenery";
import type { Market } from "./market";

import { solids } from "../physics/map";

const ink = 0x20324b,
  brass = 0xda9359,
  plaster = 0xffecd4;
const districts = [
  [0xffc48d, 0xc0daa6, 0xf5c4b8, 0xb85a43, 0x32564a],
  [0xffe6bd, 0xb8c6fa, 0xd3c2f5, 0x364473, 0x634777],
  [0xb0e4e6, 0xffcbad, 0xffeba7, 0x1f6184, 0xa54a3c],
  [0xffdca4, 0xffbbad, 0xa6dbca, 0x943858, 0x155b6a],
];

// Sixteen modular wall panels. The lower register has entrances and shop windows.
// A continuous texture gutter keeps tinted masonry out of distant windows.
function facades() {
  return painted(2048, 1024, (c) => {
    const rand = sequence(933);
    for (let n = 0; n < 16; n++) {
      c.save();
      c.translate((n % 4) * 512, Math.floor(n / 4) * 256);
      c.beginPath();
      c.rect(0, 0, 512, 256);
      c.clip();
      const ground = n < 4;
      const paint = ["#315c68", "#49426a", "#305476", "#90344b"][n % 4];
      c.fillStyle = "#fff7eb";
      c.fillRect(0, 0, 512, 256);
      for (let j = 0; j < 20; j++) {
        c.fillStyle = "#88504d18";
        c.fillRect(0, j * 15, 512, 1);
        for (let i = 0; i < 8; i++) {
          const x = i * 76 - (j % 2) * 38;
          c.fillStyle = "#78524e10";
          c.fillRect(x, j * 15, 1, 15);
          if (rand() > 0.74) c.fillRect(x, j * 15, 76, 15);
        }
      }
      c.fillStyle = "#544158";
      c.fillRect(0, 0, 512, 8);
      c.fillStyle = "#7237593a";
      c.fillRect(0, 8, 512, 20);
      c.fillStyle = "#ffffff";
      c.fillRect(0, 245, 512, 10);
      c.fillStyle = "#7e6c6d";
      c.fillRect(0, 240, 512, 6);
      if (ground) {
        c.fillStyle = paint;
        c.fillRect(0, 0, 512, 37);
        c.fillStyle = "#dba858";
        c.fillRect(0, 31, 512, 4);
        c.fillStyle = "#49435a";
        c.fillRect(0, 213, 512, 44);
        c.fillStyle = "#c6bbc1";
        c.fillRect(0, 231, 512, 7);
      }
      const count = ground || n % 3 === 0 ? 3 : 4;
      for (let j = 0; j < count; j++) {
        const door = ground && j === 1;
        const x = ((j + 0.5) * 512) / count;
        const y = ground ? 52 : 47;
        const w = door ? 92 : ground ? 130 : count === 3 ? 87 : 74;
        const h = door ? 205 : ground ? 142 : 129;
        const lit = rand() > 0.67;
        const glass = c.createLinearGradient(0, y, 0, y + h);
        glass.addColorStop(0, "#233350");
        glass.addColorStop(0.58, lit ? "#ee9760" : "#4f81a6");
        glass.addColorStop(1, lit ? "#fff2a1" : "#a2dbed");
        c.fillStyle = "#5639594a";
        c.fillRect(x - w / 2 - 9, y - 7, w + 22, h + 27);
        c.fillStyle = "#fff4e2";
        c.fillRect(x - w / 2 - 10, y - 11, w + 20, h + 18);
        c.fillStyle = "#252a49";
        c.fillRect(x - w / 2 - 4, y - 4, w + 8, h + 8);
        c.fillStyle = glass;
        c.fillRect(x - w / 2, y, w, h);
        c.fillStyle = "#e1fff93a";
        c.beginPath();
        c.moveTo(x - w / 2, y + h * 0.63);
        c.lineTo(x + w / 2, y + 7);
        c.lineTo(x + w / 2, y + 40);
        c.lineTo(x - w / 2, y + h * 0.92);
        c.fill();
        c.fillStyle = "#293249";
        c.fillRect(x - w / 2, y + 29, w, 6);
        c.fillRect(x - 2, y, 4, h);
        if (door) {
          c.fillStyle = paint;
          c.fillRect(x - w / 2, y + 125, w, 78);
          c.fillStyle = "#ffe5aa";
          c.fillRect(x + 6, y + 97, 5, 39);
          c.fillStyle = "#d2a75a";
          c.fillRect(x - w / 2 + 6, y + 132, w - 12, 3);
        } else {
          c.fillStyle = "#fff4e4";
          c.fillRect(x - w * 0.5 - 13, y + h + 3, w + 26, 6);
          c.fillStyle = paint;
          c.fillRect(x - w * 0.5 - 13, y + h + 9, w + 26, 7);
          if (!ground && n % 2) {
            for (const side of [-1, 1]) {
              const u = x + side * (w * 0.5 + 14) - 8;
              c.fillStyle = paint;
              c.fillRect(u, y - 1, 16, h + 1);
              c.fillStyle = "#ffedd340";
              for (let i = 0; i < 15; i++)
                c.fillRect(u + 2, y + i * 8 + 4, 12, 2);
            }
          }
          if (!ground && rand() > 0.46) {
            for (let i = 0; i < 36; i++) {
              c.fillStyle = ["#387354", "#80a454", "#f99277", "#497943"][i % 4];
              c.beginPath();
              c.arc(
                x + (rand() - 0.5) * w,
                y + h - 5 - rand() * 12,
                3 + 6 * rand(),
                0,
                Math.PI * 2,
              );
              c.fill();
            }
            c.fillStyle = "#994e40";
            c.fillRect(x - w / 2, y + h - 3, w, 18);
            c.fillStyle = "#d57646";
            c.fillRect(x - w / 2 - 2, y + h - 5, w + 4, 5);
          }
        }
      }
      c.restore();
    }
  });
}

export function terraces(scene: T.Scene, market: Market) {
  const k = market.kit,
    rand = sequence(18798);
  const positions: number[] = [],
    colors: number[] = [],
    indices: number[] = [],
    uv: number[] = [];
  for (const [index, b] of blocks.entries()) {
    const { x, z, w, d, levels, face, district } = b;
    const palette = districts[district];
    const color = new T.Color(palette[index % 3]);
    const accent = palette[3 + (index % 2)];
    const floor = 3.35,
      h = floor * levels;
    // Continuous corner seams, one draw for all wall panels, no hidden inner faces.
    for (let i = 0; i < 4; i++) {
      const left = [1, 0, -1, 0][i],
        front = [0, 1, 0, -1][i];
      const width = left ? w : d;
      for (let j = 0; j < levels; j++) {
        const cell =
          j === 0 && i === face ? district : 4 + Math.floor(rand() * 12);
        const first = positions.length / 3;
        for (const [u, v] of [
          [-1, 0],
          [1, 0],
          [1, 1],
          [-1, 1],
        ]) {
          positions.push(
            x + (w * front + u * width * left) / 2,
            (j + v) * floor,
            z + (d * left - u * width * front) / 2,
          );
          uv.push(
            ((cell % 4) * 512 + (u === 1 ? 510 : 2)) / 2048,
            1 - (Math.floor(cell / 4) * 256 + (v === 1 ? 2 : 254)) / 1024,
          );
          colors.push(color.r, color.g, color.b);
        }
        indices.push(first, first + 1, first + 2, first, first + 2, first + 3);
      }
    }
    const a = face * Math.PI * 0.5,
      c = Math.cos(a),
      s = Math.sin(a);
    const depth = face % 2 ? w : d,
      width = face % 2 ? d : w;
    const front = (u: number, y: number, v: number): Point => [
      x + c * u + s * (depth * 0.5 + v),
      y,
      z - s * u + c * (depth * 0.5 + v),
    ];
    k.box(ink, [x, 0.14, z], [w + 0.28, 0.28, d + 0.28]);
    k.box(plaster, [x, h - 0.1, z], [w + 0.68, 0.34, d + 0.68]);
    k.box(accent, [x, h + 0.18, z], [w + 0.86, 0.32, d + 0.86]);
    k.box(ink, [x, h + 0.36, z], [w - 0.14, 0.13, d - 0.14]);
    // Roofs have a traversable surface at the same height as their physics footprint.
    const footprint: (typeof solids)[number] = {
      x,
      z,
      w: w * 0.5,
      d: d * 0.5,
      y: h + 0.425,
    };
    solids.push(footprint);
    if (index % 3 === 0) {
      const size = Math.min(w, d) * 0.38;
      k.box(plaster, [x - w * 0.19, h + 1.01, z], [size, 1.21, size]);
      k.box(
        accent,
        [x - w * 0.19, h + 1.69, z],
        [size + 0.37, 0.19, size + 0.37],
      );
      solids.push({
        x: x - w * 0.19,
        z,
        w: size / 2,
        d: size / 2,
        base: h + 0.425,
        y: h + 1.785,
      });
      for (let i = 0; i < 4; i++)
        k.box(
          ink,
          [x - w * 0.19, h + 0.84 + i * 0.15, z + size / 2],
          [size * 0.75, 0.08, 0.11],
        );
    } else {
      for (const side of [-1, 1]) {
        k.box(
          plaster,
          [x + side * (w / 2 - 0.17), h + 0.61, z],
          [0.22, 0.43, d],
        );
        k.box(
          plaster,
          [x, h + 0.61, z + side * (d / 2 - 0.17)],
          [w, 0.43, 0.22],
        );
      }
      if (index % 3 === 1) {
        k.box(brass, [x + w * 0.29, h + 0.58, z], [1.2, 0.34, d * 0.71]);
        for (let i = -1; i <= 1; i++)
          k.part(
            "bud",
            i === 0 ? 0x578749 : 0x408073,
            [x + w * 0.29, h + 1.05, z + i * d * 0.25],
            [2, 1.26, d * 0.35],
            i,
          );
      }
    }
    for (const side of [-1, 1]) {
      k.box(
        plaster,
        front(side * (width * 0.5 - 0.12), h / 2, 0.045),
        [0.36, h, 0.29],
        a,
      );
      k.box(
        ink,
        front(side * (width * 0.5 - 0.12), 0.52, 0.045),
        [0.43, 1.04, 0.37],
        a,
      );
    }
    const shop = index % 4 === 0;
    for (let j = 1; j < levels; j += 2) {
      const y = j * floor;
      const length = width * (shop ? 0.94 : 0.58);
      k.box(plaster, front(0, y, 0.56), [length, 0.23, 1.13], a);
      for (const dy of [0.28, 0.96])
        k.box(ink, front(0, y + dy, 1.09), [length, 0.09, 0.08], a);
      for (let i = -3; i <= 3; i++)
        k.box(
          ink,
          front((i * length) / 6, y + 0.53, 1.09),
          [0.068, 0.92, 0.07],
          a,
        );
    }
    if (shop) {
      market.sign((index >> 2) % 4, front(0, 3.54, 1.22), 4.82, 0.96, a);
      const section = (width * 0.91) / 13;
      for (let i = -6; i <= 6; i++)
        k.part(
          "box",
          i % 2 ? accent : plaster,
          front(i * section, 2.88, 0.75),
          [section + 0.008, 0.12, 1.59],
          a,
          0.21,
        );
      footprint.canopy =
        face % 2
          ? { x: x + s * (w / 2 + 0.75), w: 0.8, d: d * 0.47, y: 2.91 }
          : { x, z: z + c * (d / 2 + 0.75), w: w * 0.47, d: 0.8, y: 2.91 };
    } else {
      k.box(accent, front(0, 2.94, 0.37), [width * 0.31, 0.22, 0.93], a);
      for (const side of [-1, 1]) {
        k.box(
          ink,
          front(side * width * 0.15, 2.27, 0.18),
          [0.17, 0.41, 0.26],
          a,
        );
        k.box(
          0xffdb88,
          front(side * width * 0.15, 2.27, 0.22),
          [0.14, 0.24, 0.25],
          a,
          true,
        );
      }
    }
    k.shade(x + 0.86, z - 0.82, w + 7, d + 7);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh = new T.Mesh(
    geo,
    new T.MeshLambertMaterial({ map: facades(), vertexColors: true }),
  );
  mesh.castShadow = mesh.receiveShadow = true;
  scene.add(mesh);
}
