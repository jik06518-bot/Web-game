import { observatory } from "./observatory";
import { fair } from "./festival";
import { teaGarden } from "./tea";
import { harbour } from "./quay";
import { layStreets } from "./avenues";
import { clockCity } from "./layout";
import { canal } from "./canal";
import { station, bellTowers } from "./station";
import { summerSky } from "./sky";
import { Market, boulevard } from "./market";
import * as T from "three";
import { garden } from "./garden";
import { solids } from "../physics/map";
import { cfg } from "../save/profile";
import { laneTraffic } from "../engine/traffic";

function paint(draw: (c: CanvasRenderingContext2D) => void) {
  const bitmap = document.createElement("canvas");
  bitmap.width = bitmap.height = 512;
  draw(bitmap.getContext("2d")!);
  const t = new T.CanvasTexture(bitmap);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
const tau = 2 * Math.PI;
function windows(c: CanvasRenderingContext2D) {
  c.fillStyle = "#f8ede8";
  c.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 16)
    for (let x = -(y % 32 ? 32 : 0); x < 512; x += 64) {
      c.strokeStyle = "#daccd0";
      c.strokeRect(x, y, 64, 16);
    }
  for (let y = 0; y <= 352; y += 176) {
    c.fillStyle = "#b39da3";
    c.fillRect(0, y, 512, 10);
    c.fillStyle = "#fff";
    c.fillRect(0, y, 512, 5);
    for (let x = 64; x < 512; x += 128) {
      c.save();
      c.translate(x, y + 21);
      const g = c.createLinearGradient(0, 0, 0, 121);
      const lit = (x + y) % 3 !== 0;
      g.addColorStop(0, "#262844");
      g.addColorStop(0.55, lit ? "#ee9767" : "#536ba3");
      g.addColorStop(1, lit ? "#fff1aa" : "#b9c9de");
      c.lineWidth = 12;
      c.strokeStyle = "#8d7e8d";
      c.beginPath();
      c.arc(0, 42, 38, Math.PI, tau);
      c.lineTo(38, 121);
      c.lineTo(-38, 121);
      c.closePath();
      c.stroke();
      c.fillStyle = g;
      c.fill();
      c.strokeStyle = "#39324a";
      c.lineWidth = 5;
      c.stroke();
      c.fillStyle = "#34344e";
      for (const i of [-13, 12]) c.fillRect(i, 10, 3, 111);
      c.fillRect(-38, 42, 76, 5);
      c.fillRect(-38, 85, 76, 3);
      c.fillStyle = "#ffedd0";
      c.fillRect(-48, 123, 96, 7);
      c.fillStyle = "#54425b";
      c.fillRect(-48, 130, 96, 4);
      if (y === 176) {
        c.fillRect(-51, 100, 102, 4);
        for (let i = -49; i <= 50; i += 9) c.fillRect(i, 100, 3, 23);
      }
      c.restore();
    }
  }
}
function clock(c: CanvasRenderingContext2D) {
  c.translate(256, 256);
  for (const [r, color] of [
    [255, "#25243e"],
    [237, "#d4984e"],
    [224, "#fff2bb"],
    [170, "#b3703b"],
    [166, "#ffde90"],
  ] as const) {
    c.beginPath();
    c.arc(0, 0, r, 0, tau);
    c.fillStyle = color;
    c.fill();
  }
  c.fillStyle = "#312642";
  c.font = "bold 36px serif";
  c.textAlign = "center";
  for (const letter of "XII I II III IV V VI VII VIII IX X XI".split(" ")) {
    c.fillText(letter, 0, -184);
    c.rotate(tau / 12);
  }
  c.rotate(-0.94);
  c.fillRect(-11, -139, 22, 166);
  c.rotate(1.48);
  c.fillRect(-6, -198, 12, 230);
}
export function buildWard(scene: T.Scene, image: HTMLImageElement) {
  let seed = 279;
  const market = new Market(),
    kit = market.kit;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const roof = 0x423764,
    ivory = 0xffedd6,
    gold = 0xf9bd65,
    dark = 0x29233e;
  const skyTex = summerSky(image);
  const sky = new T.Mesh(
    new T.SphereGeometry(430, 48, 28, 0, tau, 0, Math.PI * 0.6),
    new T.MeshBasicMaterial({
      side: T.BackSide,
      map: skyTex,
      fog: false,
      depthWrite: false,
    }),
  );
  const sun = new T.DirectionalLight(0xffdfad, 2.1),
    hemi = new T.HemisphereLight(0xffeafa, 0xb097d2, 1.9);
  Object.assign(sun.shadow.camera, {
    left: -22,
    right: 22,
    top: 22,
    bottom: -22,
    far: 170,
  });
  sun.castShadow = true;
  sun.shadow.normalBias = 0.036;
  sun.shadow.mapSize.set(1024, 1024);
  const mist = (scene.fog = new T.FogExp2(0xf6cee0, 0.011));
  scene.add(hemi, sun, sun.target, sky);
  const pavement = paint((c) => {
    c.fillStyle = "#645d79";
    c.fillRect(0, 0, 512, 512);
    for (let v = 0; v < 16; v++)
      for (let u = -1; u < 8; u++) {
        const x = u * 64 + (v % 2) * 32,
          y = v * 32;
        c.fillStyle = "hsl(251,13%," + (61 + rand() * 12) + "%)";
        c.beginPath();
        c.roundRect(x + 1, y + 1, 62, 30, 5);
        c.fill();
        c.fillStyle = "#ffefdb66";
        c.fillRect(x + 4, y + 2, 56, 2);
      }
  });
  pavement.wrapS = pavement.wrapT = T.RepeatWrapping;
  const stone = new T.MeshLambertMaterial({ map: pavement });
  const width = clockCity.east - clockCity.west + 8;
  for (const [north, south] of [
    [clockCity.north - 4, -36.5],
    [-27.5, clockCity.south + 4],
  ]) {
    const geometry = new T.PlaneGeometry(width, south - north);
    const uv = geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++)
      uv.setXY(
        i,
        (uv.getX(i) * width) / 4.8,
        (uv.getY(i) * (south - north)) / 4.8,
      );
    const ground = new T.Mesh(geometry, stone);
    ground.rotation.x = -Math.PI * 0.5;
    ground.position.set(
      (clockCity.east + clockCity.west) * 0.5,
      0,
      (south + north) * 0.5,
    );
    ground.receiveShadow = true;
    scene.add(ground);
  }
  const basic = new T.MeshLambertMaterial(),
    glow = new T.MeshBasicMaterial(),
    front = new T.MeshLambertMaterial({ map: paint(windows) });
  const box = new T.BoxGeometry(),
    cone = new T.ConeGeometry(0.5, 1, 8),
    pylon = new T.CylinderGeometry(0.5, 0.5, 1, 10);
  const batches = new Map<
    string,
    { geo: T.BufferGeometry; mat: T.Material; poses: [T.Matrix4, number][] }
  >();
  const temp = new T.Object3D();
  function put(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    col: number,
    g: T.BufferGeometry = box,
    m: T.Material = basic,
    rot = 0,
  ) {
    const key = g.uuid + m.uuid;
    if (!batches.has(key)) batches.set(key, { geo: g, mat: m, poses: [] });
    temp.position.set(x, y, z);
    temp.scale.set(w, h, d);
    temp.rotation.y = rot;
    temp.updateMatrix();
    batches.get(key)!.poses.push([temp.matrix.clone(), col]);
  }
  const solid = (x: number, z: number, w: number, d: number, y: number) =>
    solids.push({ x, z, w: w * 0.5, d: d * 0.5, y });
  const face = new T.CircleGeometry(0.5, 48),
    dial = new T.MeshBasicMaterial({ map: paint(clock) });
  const mansard = new T.CylinderGeometry(
    0.31 * Math.SQRT2,
    0.5 * Math.SQRT2,
    1,
    4,
  ).rotateY(Math.PI / 4);
  function tower(x: number, z: number, r: number, h: number, watch = false) {
    put(x, h / 2, z, r, h, r, 0xdbcfe4, box, front);
    solid(x, z, r, r, h);
    for (const i of [0.28, 0.66, 1])
      put(x, h * i, z, r + 0.6, 0.44, r + 0.6, ivory);
    put(x, h + r * 0.64, z, r * 1.45, r * 1.3, r * 1.45, roof, cone);
    put(x, h + r * 1.35, z, 0.29, 3, 0.29, gold, pylon);
    put(x, h + r * 1.35, z, 1.4, 0.15, 0.15, gold);
    if (watch)
      put(
        x,
        h - r * 0.54,
        z + r * 0.5 + 0.05,
        r * 0.87,
        r * 0.87,
        1,
        0xffffff,
        face,
        dial,
      );
  }
  function house(
    x: number,
    z: number,
    w: number,
    d: number,
    h: number,
    col: number,
    shop = 0,
  ) {
    put(x, h / 2, z, w, h, d, col, box, front);
    solid(x, z, w, d, h + 2.7);
    const footprint = solids[solids.length - 1];
    for (const y of [0.29, h * 0.31, h])
      put(x, y, z, w + 0.45, 0.29, d + 0.45, ivory);
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        put(x + a * w * 0.49, h / 2, z + b * d * 0.49, 0.48, h, 0.48, ivory);
    put(x, h + 1.36, z, w + 0.63, 2.72, d + 0.63, roof, mansard);
    put(x, h + 2.71, z, w * 0.67, 0.2, d * 0.67, dark);
    put(x + w * 0.24, h + 2.6, z - d * 0.22, 0.83, 2.4, 0.76, 0x925970);
    for (const k of [-0.3, 0, 0.3]) {
      const edge = x - Math.sign(x) * w * 0.448;
      put(edge, h + 1, z + d * k, 1.42, 1.7, 1.42, ivory);
      put(edge, h + 1.12, z + d * k, 1.49, 1.08, 0.72, 0xffd692, box, glow);
      put(edge, h + 2.25, z + d * k, 2.13, 1.43, 2.13, roof, cone);
    }
    if (shop) {
      const s = -Math.sign(x),
        edge = x + s * w * 0.5;
      footprint.canopy = { x: edge + s * 1.12, y: 2.94, w: 1.08, d: 4.8 };
      const choice = (x > 0 ? [1, 2, 0, 3] : [0, 3, 1, 2])[
        [26, 14, 2, -18].indexOf(z)
      ];
      market.storefront(edge, z, s * Math.PI * 0.5, choice);
    }
  }
  for (const s of [-1, 1]) {
    for (const [i, z] of [26, 14, 2, -18, -47, -60, 39].entries()) {
      const x = s * (i === 4 ? 25 : 16);
      house(
        x,
        z,
        11,
        11.4,
        i === 2 ? 9 : 10 + Math.floor(rand() * 6),
        [0xffe0c6, 0xcac9ee, 0xf2ced4, 0xc6ddef][i % 4],
        i < 4 ? 1 : 0,
      );
    }
    for (let j = 0; j < 7; j++) {
      const z = 37 - 16 * j;
      if (j !== 4 && j !== 3)
        house(58 * s, z, 13, 13, 11 + rand() * 9, 0xc7c8e1);
      if (j === 0 || j === 1)
        house(34 * s, z, 12, 11, 9 + rand() * 8, 0xffe7d0);
      tower(s * [9, 19, 29, 51, 60, 70, 80][j], -78, 5, 16 + rand() * 15);
    }
    house(s * 10, -66, 18, 11, 14, 0xffe2d9);
    tower(s * 18, -61, 5, 21);
    tower(s * 6, -60, 4, 18);
    for (const x of [5.75, 6.17])
      put(s * x, 0.026, -13, 0.076, 0.028, 115, 0xb4987d);
    for (let z = -65; z < 46; z += 1.43) {
      if (Math.abs(z + 32) < 5.41 || Math.abs(z + 9) < 4.2) continue;
      kit.box(0xad9d9a, [s * 5.96, 0.019, z], [0.34, 0.11, 1.4]);
      if (Math.floor(z) % 8 === 0) {
        kit.box(dark, [s * 5.23, 0.033, z], [0.51, 0.059, 0.85]);
        for (let j = -2; j <= 2; j++)
          kit.box(
            0x596180,
            [s * 5.23, 0.067, z + 0.142 * j],
            [0.45, 0.03, 0.062],
          );
      }
    }
  }
  tower(0, -62, 9, 26, true);
  const commute = layStreets(scene, kit);
  const clockwork = station(scene, kit);
  for (let i = -2; i <= 2; i++)
    for (const x of [-48, -38])
      put(x, 3, -10 + i * 7, 0.38, 6, 0.38, dark, pylon);
  put(-43, 6.6, -10, 12, 1.8, 31, 0x486085, mansard);
  put(-37, 5.36, -10, 2.3, 2.3, 1, 0xffffff, face, dial, Math.PI / 2);
  const river = canal(scene, kit);
  bellTowers(kit);
  const trees = garden(scene);
  const row = boulevard(scene, kit, trees);
  for (const s of [-1, 1]) {
    for (const [i, z] of [
      34.5, 21.43, 9.34, -3.55, -15.1, -24.3, -39.4, -52,
    ].entries()) {
      const pink = (i + (s === 1 ? 1 : 0)) % 4 !== 0;
      row.tree(6.53 * s, z, pink, 1.01 + 0.086 * Math.cos(z * 1.21));
    }
    for (const z of [10.3, -1.8, -22.8, -45]) {
      kit.pipe(0x2b344f, [s * 8.49, 4, z], 0.21, 8);
      kit.box(0x443953, [s * 8.49, 7.31, z], [0.33, 0.29, 2.16]);
      if (s === 1)
        for (let i = 0; i < 3; i++)
          kit.cable(
            [-8.49, 7.4, z - 0.86 + i * 0.73],
            [8.49, 7.4, z - 0.86 + i * 0.73],
            1.28 + 0.28 * i,
            0.034,
          );
    }
    for (const z of [5.9, 18.9, -18.66, -23.2, -39]) {
      market.planter(s * 6.67, z, Math.PI / 2, 1.84);
    }
  }
  row.finish();
  market.sign(4, [-6.06, 3.5, -0.7], 2.65, 1.01);
  kit.pipe(dark, [-7.19, 1.82, -0.7], 0.13, 3.72);
  market.sign(5, [-37.23, 4.52, -4.8], 6.23, 1.46, Math.PI / 2);
  market.sign(5, [-37.23, 4.52, -16.92], 6.23, 1.46, Math.PI / 2);
  for (const z of [-14.6, -5.4]) {
    kit.beam(0x3e3950, [-38, 5.86, z], [-48, 3.94, z], 0.16);
    kit.beam(0x3e3950, [-48, 5.86, z], [-38, 3.94, z], 0.16);
  }
  const stars = observatory(scene, market),
    festival = fair(scene, market);
  const pavilion = teaGarden(scene, market, trees);
  const docks = new T.Group();
  scene.add(docks);
  const pier = new Market(market.panels.map);
  const port = harbour(scene, pier);
  pier.finish(docks);
  market.finish(scene);
  function tree(x: number, z: number) {
    put(x, 2.3, z, 0.52, 4.6, 0.52, 0x5a4058, pylon);
    for (let j = 0; j < 7; j++)
      trees.cluster(
        x + Math.cos(j * 2.35) * 1.48,
        4.4 + j * 0.34,
        z + Math.sin(j * 2.35) * 1.48,
        4.6,
        j % 7 !== 6,
        j * 0.06 + 0.75,
      );
  }
  for (const s of [-1, 1]) {
    for (const z of [-52, -38, -25, -14, -2, 10, 22, 34]) {
      const x = s * 7.7;
      put(x, 1.84, z, 0.135, 3.68, 0.135, dark, pylon);
      put(x, 0.47, z, 0.34, 0.94, 0.34, dark, pylon);
      put(x, 3.78, z, 0.5, 0.82, 0.5, 0xffe89b, pylon, glow);
      put(x, 4.4, z, 0.96, 0.58, 0.96, dark, cone);
    }
    for (let i = 0; i < 30; i++) {
      const z = 47 - i * 4.6;
      if (
        Math.abs(z + 9) > 7 &&
        Math.abs(z + 32) > 6 &&
        Math.abs(z + 48) > 6 &&
        Math.abs(z + 89) > 6 &&
        Math.abs(z - 12) > 5 &&
        Math.abs(z - 23) > 6
      )
        tree(s * (66 + rand() * 12), z);
    }
  }
  for (let j = 0; j < 14; j++)
    tree(36 + Math.cos(j * 0.46) * 10, Math.sin(j * 0.46) * 10);
  trees.finish();
  put(36, 0.33, 0, 9, 0.65, 9, ivory, pylon);
  put(36, 0.69, 0, 8.4, 0.1, 8.4, 0x4cc4e8, pylon);
  put(36, 1.5, 0, 1.3, 3, 1.3, ivory, pylon);
  put(36, 3, 0, 4, 0.34, 4, gold, pylon);
  put(36, 4, 0, 1.3, 2, 1.3, 0x53e7ff, cone, glow);
  solid(36, 0, 3, 3, 3);
  for (const { geo, mat, poses } of batches.values()) {
    const m = new T.InstancedMesh(geo, mat, poses.length);
    poses.forEach(([matrix, col], i) => {
      m.setMatrixAt(i, matrix);
      m.setColorAt(i, new T.Color(col));
    });
    m.receiveShadow = mat !== glow;
    m.castShadow = mat === front || geo === mansard || geo === cone;
    scene.add(m);
  }
  const traffic = laneTraffic(
    scene,
    [
      [
        [-35, -10.65],
        [35, -10.65],
      ],
      [
        [35, -7.35],
        [-35, -7.35],
      ],
    ],
    2,
    3,
  );
  const drops = new T.BufferGeometry(),
    rain = new T.Points(
      drops,
      new T.PointsMaterial({
        color: 0xeff4ff,
        size: 0.056,
        transparent: true,
        opacity: 0.66,
      }),
    );
  drops.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      Array.from({ length: 1800 }, () => rand() * 32 - 16),
      3,
    ),
  );
  scene.add(rain);
  const lavender = new T.Color(0x575d87),
    plum = new T.Color(0xc1d4f8);
  return (time: number, cam: T.Camera) => {
    const day = 0.5 + 0.5 * Math.cos(time * 0.026);
    sun.target.position.copy(cam.position);
    sun.position.copy(cam.position).add(new T.Vector3(-30, 49, 26));
    sun.intensity = 0.22 + day * 2.36;
    hemi.intensity = 0.85 + day * 1.1;
    mist.color.copy(lavender).lerp(plum, day);
    sky.position.copy(cam.position);
    skyTex.offset.x = time * 0.0013;
    sky.material.color.setRGB(
      0.22 + 0.78 * day,
      0.22 + 0.77 * day,
      0.55 + 0.45 * day,
    );
    trees.tick(time, cfg.quality);
    river(time);
    stars(time, cam);
    festival(time, cam);
    pavilion(time, cam);
    docks.visible = cam.position.x > 28;
    port(time, cam);
    commute(time, cam);
    clockwork(time, cfg.caseStep >= 8 || cfg.mercy);
    traffic(time, cam);
    rain.visible = Math.sin(time * 0.057) < -0.59;
    if (rain.visible) {
      rain.position.copy(cam.position);
      const a = drops.attributes.position;
      for (let i = 0; i < a.count; i++)
        a.setY(i, 16 - ((time * 13 + 32 + i * 21.49) % 32));
      a.needsUpdate = true;
    }
  };
}
