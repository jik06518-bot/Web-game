import * as T from "three";
import { Panels, enamel, Scenery, sequence, tau, painted } from "./scenery";
import type { Point, Tile } from "./scenery";
import type { garden } from "./garden";

const signs: Tile[] = Array.from({ length: 8 }, (_, i) => [
  (i % 4) * 512,
  Math.floor(i / 4) * 160,
  512,
  160,
]);
const windows: Tile[] = Array.from({ length: 3 }, (_, i) => [
  512 * i,
  320,
  512,
  420,
]);
const door: Tile = [1536, 320, 262, 420];
const machine: Tile = [1798, 320, 250, 420];
const posters: Tile[] = [
  [0, 740, 512, 284],
  [512, 740, 512, 284],
  [1024, 740, 512, 284],
  [1536, 740, 512, 284],
];
const ink = 0x173249,
  wood = 0x874336,
  copper = 0xea994b,
  cream = 0xffe9bd;
const awnings = [
  0xb43251, 0x09757e, 0x355687, 0xc14e37, 0x176387, 0x254969, 0x705483,
  0x165860,
];
signs.push(posters[0], posters[2]);
const names = [
  ["کافه ماه", "MOON CAFÉ", "#94223d"],
  ["گل‌فروشی", "IRIS   /   FLOWERS", "#07585d"],
  ["کتاب‌فروشی", "SILVER BOOKS", "#263d6e"],
  ["نان داغ", "OVEN   •   06:00", "#963829"],
  ["گذر ساعت", "CLOCK LANE", "#154576"],
  ["ایستگاه", "SILVER STATION", "#1c3048"],
  ["رصدخانه", "OBSERVATORY", "#442960"],
  ["بندر لاجورد", "AZURE QUAY", "#086789"],
];

function displays(c: CanvasRenderingContext2D) {
  const random = sequence(1984);
  names.forEach(([fa, en, bg], i) =>
    enamel(c, signs[i], fa, en, bg, "#fff7e8", "#ffda89"),
  );
  const palette = [
    "#fb985f",
    "#5695a2",
    "#fcdf91",
    "#ad456c",
    "#ed7033",
    "#98c663",
    "#fff1c9",
  ];
  const pick = () => palette[Math.floor(random() * palette.length)];
  windows.forEach(([x, y, w, h], i) => {
    c.save();
    c.translate(x, y);
    c.beginPath();
    c.rect(0, 0, w, h);
    c.clip();
    const g = c.createLinearGradient(0, 0, 0, 420);
    g.addColorStop(0, "#16263d");
    g.addColorStop(0.33, ["#945350", "#27525d", "#5b4254"][i]);
    g.addColorStop(0.88, ["#ffbd5f", "#cbd799", "#fab98a"][i]);
    g.addColorStop(1, "#5f302d");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 5; j++) {
      c.fillStyle = "#1b293b83";
      c.fillRect(26 + j * 110, 38, 82, 260);
      c.fillStyle = "#ffedbe66";
      c.fillRect(28 + j * 110, 42, 78, 144);
    }
    for (const j of [0, 1, 2]) {
      const level = 214 + j * 77;
      c.fillStyle = "#34263d";
      c.fillRect(0, level, w, 19);
      c.fillStyle = "#e68450";
      c.fillRect(0, level, w, 4);
      for (let u = 13; u < w; u += i === 2 ? 17 : 45) {
        c.fillStyle = pick();
        if (i === 0) {
          c.fillRect(u + 3, level - 34, 23, 30);
          c.fillRect(u + 10, level - 44, 9, 17);
          c.fillStyle = "#fff2c4";
          c.fillRect(u + 6, level - 23, 17, 11);
        } else if (i === 1) {
          c.fillRect(u, level - 31, 33, 28);
          c.fillStyle = "#c9f491";
          c.fillRect(u + 15, level - 61, 2, 30);
          for (let a = 0; a < 11; a++) {
            c.fillStyle = a % 2 ? "#2a775e" : pick();
            c.beginPath();
            c.arc(
              u + random() * 34,
              level - 53 + random() * 21,
              6 + random() * 5,
              0,
              tau,
            );
            c.fill();
          }
        } else {
          const high = 29 + random() * 27;
          c.fillRect(u, level - high - 3, 15, high);
          c.fillStyle = "#fbe5c8";
          c.fillRect(u, level - high + 6, 15, 4);
        }
      }
    }
    for (const u of [82, 260, 434]) {
      c.fillStyle = "#16213a";
      c.fillRect(u, 0, 5, 84);
      c.beginPath();
      c.arc(u, 84, 37, Math.PI, tau);
      c.fill();
      c.fillStyle = "#ffe392";
      c.fillRect(u - 31, 84, 62, 8);
      const light = c.createRadialGradient(u, 94, 4, u, 94, 107);
      light.addColorStop(0, "#fffcc3ed");
      light.addColorStop(1, "#ffb33800");
      c.fillStyle = light;
      c.fillRect(u - 107, 0, 214, 202);
    }
    c.fillStyle = "#bdedff26";
    for (let a = -1; a < 4; a++) {
      c.beginPath();
      c.moveTo(139 * a, 0);
      c.lineTo(139 * a + 41, 0);
      c.lineTo(139 * a - 104, h);
      c.lineTo(139 * a - 145, h);
      c.fill();
    }
    c.fillStyle = "#173044";
    for (let j = 1; j < 3; j++) c.fillRect((j * w) / 3 - 6, 0, 12, h);
    c.fillRect(0, 107, w, 11);
    c.restore();
  });
  c.save();
  c.translate(door[0], door[1]);
  c.fillStyle = "#183548";
  c.fillRect(0, 0, 262, 420);
  c.fillStyle = "#376271";
  c.fillRect(17, 17, 228, 386);
  c.fillStyle = "#f6d599";
  c.fillRect(27, 31, 208, 218);
  c.fillStyle = "#27516a";
  for (let i = 1; i < 4; i++) c.fillRect(27 + 52 * i - 4, 31, 8, 218);
  c.fillRect(27, 83, 208, 9);
  c.fillStyle = "#1c344a";
  c.fillRect(28, 278, 206, 106);
  c.fillRect(62, 127, 137, 65);
  c.textAlign = "center";
  c.font = '700 42px "Vazirmatn Variable",sans-serif';
  c.fillStyle = "#fff1bd";
  c.fillText("باز است", 130, 174);
  c.restore();
  c.save();
  c.translate(machine[0], machine[1]);
  c.fillStyle = "#bc293c";
  c.fillRect(0, 0, 250, 420);
  c.fillStyle = "#ffe7ba";
  c.fillRect(12, 12, 226, 179);
  for (let j = 0; j < 3; j++) {
    for (let i = 0; i < 7; i++) {
      const u = 20 + i * 30,
        v = 23 + j * 55;
      c.fillStyle = pick();
      c.fillRect(u, v, 23, 37);
      c.fillStyle = "#fff9f1";
      c.fillRect(u + 1, v + 10, 21, 10);
      c.fillStyle = "#434769";
      c.fillRect(u + 4, v + 39, 15, 7);
    }
    c.fillStyle = "#212638";
    c.fillRect(13, 71 + j * 55, 221, 5);
  }
  c.fillStyle = "#fff2c7";
  c.font = '700 43px "Barlow Condensed", sans-serif';
  c.fillText("SODA", 20, 260);
  c.fillStyle = "#1e3142";
  c.fillRect(147, 209, 85, 95);
  c.fillStyle = "#98ecdf";
  c.fillRect(158, 218, 64, 31);
  c.fillStyle = "#efc072";
  c.fillRect(176, 263, 29, 13);
  c.fillStyle = "#291632";
  c.fillRect(26, 326, 197, 58);
  c.fillStyle = "#70304b";
  c.fillRect(33, 331, 181, 35);
  c.restore();
  for (const [i, tile] of posters.entries()) {
    const [x, y, w, h] = tile;
    c.save();
    c.translate(x, y);
    c.beginPath();
    c.rect(0, 0, w, h);
    c.clip();
    c.fillStyle = ["#ffb75b", "#70cecc", "#6b89c2", "#ea7784"][i];
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#fff5bf";
    c.beginPath();
    c.arc(394, 90, 69, 0, tau);
    c.fill();
    for (let j = 0; j < 3; j++) {
      c.fillStyle = ["#ae5171", "#5e4464", "#253555"][j];
      c.beginPath();
      c.moveTo(0, h);
      for (let u = 0; u <= 550; u += 50)
        c.lineTo(u, 92 + 47 * j + random() * 58);
      c.lineTo(w, h);
      c.fill();
    }
    c.fillStyle = "#fff7d5";
    c.font = "54px Anton,sans-serif";
    c.fillText(["MOON / 01", "IRIS / 02", "BOOK / 03", "BAY / 04"][i], 32, 86);
    c.font = '700 40px "Barlow Condensed",sans-serif';
    c.fillText("ASTRAL   •   SUMMER", 31, 256);
    c.restore();
  }
  enamel(c, signs[8], "باغ چای", "TEA GARDEN", "#41233a");
  enamel(c, signs[9], "میدان جشن", "FESTIVAL SQUARE", "#9d324c");
}

/** All streets share a kit of original local shops. Geometry is placed relative to the door. */
export class Market {
  kit = new Scenery();
  panels: Panels;
  constructor(atlas?: T.CanvasTexture) {
    this.panels = new Panels(atlas ?? displays);
  }
  private random = sequence(21667);

  sign(id: number, [x, y, z]: Point, w: number, h: number, yaw = 0) {
    this.kit.box(ink, [x, y, z], [w + 0.13, h + 0.13, 0.16], yaw);
    this.panels.place(
      signs[id],
      [x + Math.sin(yaw) * 0.092, y, z + Math.cos(yaw) * 0.092],
      w,
      h,
      yaw,
    );
  }

  planter(x: number, z: number, yaw = 0, w = 1.66) {
    const k = this.kit;
    k.box(ink, [x, 0.29, z], [w, 0.51, 0.62], yaw);
    k.box(wood, [x, 0.33, z], [w + 0.01, 0.29, 0.63], yaw);
    k.box(copper, [x, 0.54, z], [w + 0.04, 0.062, 0.66], yaw);
    k.shade(x, z, w + 1.23, 1.5, 0.076, yaw);
    const c = Math.cos(yaw),
      s = Math.sin(yaw);
    for (let j = 0; j < 9; j++) {
      const u = w * (j - 4) * 0.094,
        v = 0.28 * (this.random() - 0.5);
      const bx = x + c * u + s * v,
        bz = z - s * u + c * v,
        h = 0.53 + 0.24 * this.random();
      k.part(
        "bud",
        [0x186052, 0x388556, 0x789c40][j % 3],
        [bx, h, bz],
        [0.49, 0.34 + this.random() * 0.4, 0.46],
        j,
      );
      k.part(
        "bud",
        [0xfc6685, 0xffc852, 0xfff3cf][j % 3],
        [bx, h + 0.19, bz],
        [0.16, 0.16, 0.16],
        j,
      );
    }
  }

  storefront(x: number, z: number, yaw: number, shop: number) {
    const k = this.kit,
      art = this.panels,
      rim = awnings[shop];
    const c = Math.cos(yaw),
      s = Math.sin(yaw);
    const at = (u: number, y: number, d: number): Point => [
      x + c * u + s * d,
      y,
      z - s * u + c * d,
    ];
    const block = (
      color: number,
      u: number,
      y: number,
      d: number,
      w: number,
      h: number,
      depth: number,
      glow = false,
    ) => k.box(color, at(u, y, d), [w, h, depth], yaw, glow);

    block(ink, 0, 1.61, 0.082, 10.42, 3.21, 0.2);
    block(wood, 0, 0.36, 0.19, 10.44, 0.64, 0.2);
    block(copper, 0, 0.65, 0.26, 10.41, 0.08, 0.13);
    block(ink, 0, 3.56, 0.2, 10.53, 1.03, 0.42);
    block(cream, 0, 4.15, 0.22, 10.81, 0.15, 0.58);
    block(copper, 0, 4.03, 0.26, 10.86, 0.11, 0.54);
    for (const sign of [-1, 1]) {
      art.place(
        windows[shop % 3],
        at(sign * 3.02, 1.69, 0.197),
        3.56,
        2.09,
        yaw,
      );
      block(ink, sign * 3.01, 0.65, 0.29, 3.75, 0.18, 0.47);
      block(cream, sign * 3.04, 2.65, 0.24, 3.71, 0.064, 0.13, true);
      for (const u of [1.06, 4.99]) {
        block(rim, sign * u, 1.48, 0.25, 0.3, 2.95, 0.28);
        block(copper, sign * u, 0.38, 0.28, 0.35, 0.074, 0.36);
      }
      k.beam(
        ink,
        at(4.56 * sign, 2.03, 0.31),
        at(4.56 * sign, 2.79, 1.76),
        0.064,
      );
      for (let j = -2; j <= 2; j++) {
        block(copper, sign * (3.97 + j * 0.34), 3.64, 0.43, 0.19, 0.056, 0.17);
      }
    }
    art.place(door, at(0, 1.41, 0.28), 1.78, 2.81, yaw);
    block(copper, 0.62, 1.24, 0.36, 0.066, 0.54, 0.12);
    block(ink, 0, 0.067, 0.46, 2.04, 0.127, 0.97);
    this.sign(shop, at(0, 3.58, 0.47), 5.32, 0.92, yaw);
    // Projecting canopy with a folded valance and a narrow brass lip.
    for (let j = 0; j < 17; j++) {
      const u = (j - 8) * 0.556,
        col = j % 2 ? cream : rim;
      k.part("box", col, at(u, 3, 1.09), [0.558, 0.102, 2.01], yaw, 0.21);
      block(col, u, 2.71, 2.05, 0.56, 0.25, 0.12);
    }
    block(ink, 0, 2.81, 2.14, 9.57, 0.064, 0.094);
    const signU = 4.87;
    block(ink, signU, 4.33, 1.59, 0.13, 0.11, 3.14);
    for (const v of [1.13, 2.78])
      block(copper, signU, 4.12, v, 0.067, 0.47, 0.069);
    const hanging = at(signU, 3.58, 2.1);
    this.sign(shop, hanging, 2.48, 1.03, yaw + Math.PI * 0.5);
    art.place(
      signs[shop],
      at(signU - 0.1, 3.58, 2.1),
      2.48,
      1.03,
      yaw - Math.PI * 0.5,
    );
    const [px, , pz] = at(3.27, 0, 0.83);
    this.planter(px, pz, yaw, 2.5);
    if (shop % 2 === 0) {
      block(0xac273b, -3.87, 1, 0.7, 1.12, 2, 0.79);
      block(ink, -3.87, 2.04, 0.7, 1.21, 0.14, 0.86);
      art.place(machine, at(-3.87, 1.01, 1.11), 1.08, 1.92, yaw);
      block(cream, -3.87, 1.88, 1.13, 1.08, 0.09, 0.08, true);
    } else {
      block(wood, -3.41, 1.14, 0.72, 1.41, 1.13, 0.16);
      art.place(posters[shop % 4], at(-3.41, 1.14, 0.818), 1.29, 0.99, yaw);
      for (const d of [-0.54, 0.54])
        block(ink, -3.41 + d, 0.4, 0.72, 0.085, 0.78, 0.1);
    }
    const [ax, , az] = at(0, 0, 1.28);
    k.shade(ax, az, 14.3, 4.4, 0.055, yaw);
  }

  finish(scene: T.Object3D) {
    this.kit.flush(scene);
    this.panels.flush(scene);
  }
}

export function boulevard(
  scene: T.Scene,
  kit: Scenery,
  trees: ReturnType<typeof garden>,
) {
  const random = sequence(771);
  const shades: T.Matrix4[] = [];
  const leafShadow = painted(384, 384, (c) => {
    for (let j = 0; j < 535; j++) {
      const a = random() * tau,
        r = Math.sqrt(random()) * 171,
        x = 192 + Math.sin(a) * r,
        y = 192 + Math.cos(a) * r;
      const grad = c.createRadialGradient(x, y, 0, x, y, 12 + random() * 22);
      grad.addColorStop(0, "#ffffffd8");
      grad.addColorStop(1, "#ffffff00");
      c.fillStyle = grad;
      c.globalAlpha = Math.min(1, (175 - r) * 0.022);
      c.fillRect(x - 34, y - 34, 68, 68);
    }
  });
  function tree(x: number, z: number, pink: boolean, size = 1) {
    const side = Math.sign(x) || 1;
    const root: Point = [x, 0.07, z],
      fork: Point = [x - 0.31 * side * size, 2.58 * size, z + 0.12];
    kit.beam(0x463948, root, fork, 0.61 * size, true);
    kit.beam(
      0x463948,
      fork,
      [x - 0.9 * side * size, 5.1 * size, z],
      0.41 * size,
      true,
    );
    kit.pipe(ink, [x, 0.29, z], 1.05, 0.48);
    kit.pipe(copper, [x, 0.49, z], 1.15, 0.14);
    for (let j = 0; j < 5; j++) {
      const a = j * 2.37 + z * 0.04,
        reach = (j % 2 ? 2.71 : 1.98) * size;
      const end: Point = [
        x - side * (0.98 * size) + Math.cos(a) * reach,
        (4.21 + random() * 1.93) * size,
        z + Math.sin(a) * reach,
      ];
      const elbow: Point = [
        (end[0] + x) * 0.5,
        size * (3.12 + j * 0.29),
        (z + end[2]) * 0.5,
      ];
      kit.beam(0x48374a, fork, elbow, 0.29 * size, true);
      kit.beam(0x503646, elbow, end, 0.17 * size, true);
      for (let i = 0; i < 3; i++) {
        const dx = (random() - 0.5) * 1.68 * size,
          dy = (random() - 0.24) * 1.74 * size;
        trees.cluster(
          end[0] + dx,
          end[1] + dy,
          end[2] + dx * 0.83,
          (3.5 + random() * 1.7) * size,
          pink,
          0.75 + dy * 0.17 + 0.12 * random(),
        );
      }
    }
    shades.push(
      new T.Matrix4()
        .makeScale(12.8 * size, 1, 9.56 * size)
        .setPosition(x - side * 1.5, 0.079, z - 2.1),
    );
    kit.shade(x, z, 3.96, 2.96, 0.087);
  }
  function finish() {
    const m = new T.InstancedMesh(
      new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
      new T.MeshBasicMaterial({
        map: leafShadow,
        color: 0x142045,
        opacity: 0.43,
        transparent: true,
        depthWrite: false,
      }),
      shades.length,
    );
    shades.forEach((v, i) => m.setMatrixAt(i, v));
    scene.add(m);
  }
  return { tree, finish };
}
