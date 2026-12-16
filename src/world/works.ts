import * as T from "three";
import { Scenery, Panels, enamel, sequence, painted, tau } from "./scenery";
import type { Point, Tile } from "./scenery";

const glass: Tile = [0, 0, 1024, 512];
const shutter: Tile = [1024, 0, 512, 512];
const badge: Tile = [1536, 0, 512, 512];
export const workSigns: Tile[] = Array.from({ length: 8 }, (_, i) => [
  (i % 4) * 512,
  512 + Math.floor(i / 4) * 256,
  512,
  256,
]);
const coal = 0x233143,
  copper = 0xc26531,
  sun = 0xffbd50,
  brass = 0xffd182;

function windows(c: CanvasRenderingContext2D) {
  const rng = sequence(57);
  const wood = "#242339";
  c.fillStyle = wood;
  c.fillRect(0, 0, 1024, 512);
  for (let bay = 0; bay < 4; bay++) {
    c.save();
    c.translate(256 * bay + 11, 14);
    c.beginPath();
    c.arc(117, 117, 116, Math.PI, tau);
    c.lineTo(233, 474);
    c.lineTo(1, 474);
    c.closePath();
    c.lineWidth = 12;
    c.strokeStyle = "#9b6860";
    c.stroke();
    c.clip();
    const g = c.createLinearGradient(0, 0, 54, 478);
    g.addColorStop(0, "#31334f");
    g.addColorStop(0.36, "#a85548");
    g.addColorStop(0.68, "#ffab56");
    g.addColorStop(1, "#ffe994");
    c.fillStyle = g;
    c.fillRect(0, 0, 234, 480);
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 7; j++) {
        c.fillStyle = rng() < 0.51 ? "#7a31502d" : "#ffe9bc28";
        c.fillRect(i * 58, j * 70, 58, 70);
      }
    for (let i = 0; i < 9; i++) {
      c.fillStyle = "#3718327a";
      c.fillRect(rng() * 230, 345 + rng() * 120, rng() * 89, 170);
    }
    c.fillStyle = "#37273f";
    for (let i = 0; i < 5; i++)
      c.fillRect(i * 58 - 4, 0, i === 2 ? 10 : 6, 490);
    for (let j = 0; j < 7; j++)
      c.fillRect(0, j * 70 - 3, 240, j === 2 ? 12 : 6);
    for (const x of [33, 143]) {
      c.fillStyle = "#412b41";
      c.fillRect(x, 0, 3, 211);
      c.fillRect(x - 11, 207, 25, 11);
      c.fillStyle = "#fff8b1";
      c.fillRect(x - 8, 218, 18, 8);
    }
    c.restore();
  }
  c.save();
  c.translate(1024, 0);
  c.fillStyle = wood;
  c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 21; i++) {
    c.fillStyle = i % 2 ? "#435164" : "#455066";
    c.fillRect(12, 6 + i * 24, 488, 21);
    c.fillStyle = "#756777";
    c.fillRect(12, 6 + i * 24, 488, 4);
  }
  for (let i = 0; i < 5; i++) {
    c.fillStyle = wood;
    c.fillRect(28 + i * 93, 84, 81, 92);
    c.fillStyle = i % 2 ? "#d16e46" : "#ffb858";
    c.fillRect(34 + i * 93, 91, 69, 77);
  }
  c.fillStyle = "#e3a052";
  c.fillRect(12, 402, 488, 36);
  c.fillStyle = wood;
  for (let i = 0; i < 7; i++) {
    const x = 54 + i * 63;
    c.beginPath();
    c.moveTo(x, 402);
    c.lineTo(x + 29, 402);
    c.lineTo(x + 2, 438);
    c.lineTo(x - 27, 438);
    c.fill();
  }
  c.fillStyle = "#fcd991";
  c.font = "85px Anton";
  c.textAlign = "center";
  c.fillText("SOLAR", 256, 322);
  c.restore();
  c.save();
  c.translate(1792, 256);
  c.fillStyle = "#34344a";
  c.fillRect(-256, -256, 512, 512);
  for (const [r, color] of [
    [224, "#c46b3c"],
    [212, "#ffdf8a"],
    [195, wood],
  ] as const) {
    c.beginPath();
    c.arc(0, 0, r, 0, tau);
    c.fillStyle = color;
    c.fill();
  }
  c.fillStyle = "#ffc75a";
  for (let i = 0; i < 12; i++) {
    c.fillRect(-12, -181, 24, 16);
    c.rotate(tau / 12);
  }
  for (let j = 0; j < 8; j++) {
    c.beginPath();
    c.moveTo(-18, -41);
    c.lineTo(0, j % 2 ? -94 : -140);
    c.lineTo(18, -41);
    c.fill();
    c.rotate(tau / 8);
  }
  c.fillStyle = "#fff6ce";
  c.beginPath();
  c.arc(0, 0, 37, 0, tau);
  c.fill();
  c.restore();
  const signs = [
    ["ریخته‌گری", "SOLAR WORKS   •   07", "#8e3034"],
    ["ایستگاه بخار", "STEAM DEPOT", "#143d52"],
    ["کارگاه مس", "COPPER MILL", "#73303a"],
    ["نوبت شب", "NIGHT SHIFT", "#293850"],
    ["برق شهر", "POWER / 01", "#0a5c6e"],
    ["گذر آذر", "EMBER STREET", "#202439"],
    ["بارانداز", "LOADING BAY", "#5b3546"],
    ["بازارچه", "FURNACE MARKET", "#12505b"],
  ];
  signs.forEach(([fa, en, bg], i) => enamel(c, workSigns[i], fa, en, bg));
}

export function workshops() {
  return {
    panels: new Panels(windows),
    cladding: new T.MeshLambertMaterial({
      map: painted(512, 512, (c) => {
        const rng = sequence(78);
        c.fillStyle = "#bf9c8f";
        c.fillRect(0, 0, 512, 512);
        for (let y = 0; y < 512; y += 12.8)
          for (let x = (Math.round(y / 12.8) % 2) * -32; x < 512; x += 64) {
            c.fillStyle = "hsl(25 33% " + (76 + rng() * 15) + "%)";
            c.fillRect(x + 1, y + 1, 62, 11);
            c.fillStyle = "#61344046";
            c.fillRect(x, y + 10, 64, 2);
          }
        for (let i = 0; i < 90; i++) {
          c.fillStyle = "#58174513";
          c.fillRect(rng() * 512, rng() * 512, rng() * 26, 1 + rng() * 153);
        }
        const grad = c.createLinearGradient(0, 0, 0, 512);
        grad.addColorStop(0, "#26153883");
        grad.addColorStop(0.25, "#26153800");
        grad.addColorStop(0.79, "#26153800");
        grad.addColorStop(1, "#1c153787");
        c.fillStyle = grad;
        c.fillRect(0, 0, 512, 512);
      }),
    }),
  };
}

export function workshopFace(
  kit: Scenery,
  art: Panels,
  x: number,
  z: number,
  w: number,
  h: number,
  yaw: number,
  id: number,
  primary = true,
) {
  const dx = Math.cos(yaw),
    dz = Math.sin(yaw);
  const at = (u: number, y: number, depth: number): Point => [
    x + u * dx + depth * dz,
    y,
    z - u * dz + depth * dx,
  ];
  const beam = (
    col: number,
    u: number,
    y: number,
    width: number,
    height: number,
    depth: number,
    offset = 0.06,
    lit = false,
  ) => kit.box(col, at(u, y, offset), [width, height, depth], yaw, lit);
  beam(coal, 0, 0.52, w, 1.05, 0.38);
  beam(coal, 0, h - 0.28, w + 0.63, 0.5, 0.83);
  beam(copper, 0, h - 0.58, w + 0.4, 0.18, 0.6);
  beam(0x744252, 0, 4.36, w + 0.12, 0.34, 0.48);
  beam(coal, 0, 4.12, w + 0.38, 0.24, 0.6);
  for (const side of [-1, 1]) {
    const u = side * (w * 0.5 - 0.44);
    beam(coal, u, h * 0.5, 0.54, h, 0.49);
    beam(0x96727a, u, h * 0.5, 0.28, h, 0.57);
    for (const y of [0.94, 4.15, h - 0.54])
      beam(copper, u, y, 0.76, 0.38, 0.71);
  }
  art.place(
    glass,
    at(0, (h + 4.05) * 0.5, 0.078),
    w - 1.68,
    h - 5.64,
    yaw,
    [0xffdeda, 0xb7dafa, 0xffefd8, 0xd1c3f7][id % 4],
  );
  if (!primary) {
    art.place(glass, at(0, 2.42, 0.1), w - 1.68, 2.68, yaw, 0xffffff);
    return;
  }
  const door = w * 0.35;
  art.place(shutter, at(0, 1.96, 0.105), door, 3.88, yaw);
  for (const s of [-1, 1]) {
    const u = s * (door * 0.5 + 0.1);
    beam(coal, u, 2, 0.22, 4, 0.3);
    const face = s * w * 0.31;
    art.place(badge, at(face, 2.23, 0.15), w * 0.169, w * 0.169, yaw);
    beam(copper, u, 1.44, 0.29, 0.28, 0.36);
    kit.pipe(coal, at(s * (w * 0.5 - 1.1), 2.17, 0.54), 0.37, 4.34);
    for (const y of [1.06, 2.8])
      kit.pipe(copper, at(s * (w * 0.5 - 1.1), y, 0.54), 0.52, 0.27);
    beam(coal, face, 3.62, 1.44, 0.15, 0.42, 0.37);
    beam(0xffdc7e, face, 3.5, 1.21, 0.13, 0.25, 0.43, true);
  }
  beam(coal, 0, 4.61, w * 0.57, 1.38, 0.43, 0.36);
  beam(copper, 0, 4.61, w * 0.56, 1.24, 0.36, 0.55);
  art.place(workSigns[id % 8], at(0, 4.61, 0.75), w * 0.53, 1.12, yaw);
  for (const s of [-1, 1]) {
    const u = s * (w * 0.5 - 1.35);
    const cap = at(u, h * 0.5, 0.81);
    kit.pipe(copper, cap, 0.34, h - 0.6);
    for (let y = 1.35; y < h; y += 2.28)
      kit.pipe(coal, at(u, y, 0.81), 0.42, 0.13);
  }
}

export function flywheel(parent: T.Scene, at: Point) {
  const hub = new T.Group();
  hub.name = "Helios";
  hub.position.set(...at);
  const k = new Scenery();
  for (const [diameter, z, color] of [
    [11.8, 0, coal],
    [11.56, 0.21, copper],
    [10.4, 0.11, brass],
    [8.6, 0.14, coal],
    [3.2, 0.24, copper],
  ]) {
    k.part("ring", color, [0, 0, z], [diameter, diameter, diameter]);
  }
  for (let i = 0; i < 36; i++) {
    const a = (i * tau) / 36,
      s = Math.sin(a),
      c = Math.cos(a);
    k.part(
      "box",
      copper,
      [6.05 * s, 6.05 * c, 0],
      [0.61, 0.87, 0.62],
      0,
      0,
      -a,
    );
    k.part(
      "box",
      sun,
      [5.7 * s, 5.7 * c, 0.69],
      [0.25, 0.26, 0.06],
      0,
      0,
      -a,
      true,
    );
    if (i % 3 === 0) {
      k.part(
        "box",
        coal,
        [3.19 * s, 3.19 * c, 0],
        [0.55, 5.12, 0.55],
        0,
        0,
        -a,
      );
      k.part(
        "box",
        brass,
        [3.19 * s, 3.19 * c, 0.33],
        [0.26, 5.1, 0.14],
        0,
        0,
        -a,
      );
      k.part(
        "crown",
        copper,
        [2.55 * s, 2.55 * c, 0.56],
        [0.98, 3.37, 0.62],
        0,
        0,
        -a,
      );
    }
  }
  k.beam(coal, [0, 0, -0.56], [0, 0, 0.99], 2.68, true);
  k.beam(brass, [0, 0, 0.96], [0, 0, 1.21], 1.96, true);
  k.beam(0xffec99, [0, 0, 1.21], [0, 0, 1.23], 1.26, true, true);
  k.flush(hub);
  parent.add(hub);
  return hub;
}
