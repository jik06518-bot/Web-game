import * as T from "three";
import { garden } from "./garden";
import { solids } from "../physics/map";
import { cfg } from "../save/profile";
import { coach } from "../engine/traffic";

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
export function buildWard(scene: T.Scene) {
  let seed = 279;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const roof = 0x423764,
    ivory = 0xffedd6,
    gold = 0xf9bd65,
    dark = 0x29233e;
  const skyTex = new T.TextureLoader().load("./assets/sky.webp");
  skyTex.colorSpace = T.SRGBColorSpace;
  skyTex.wrapS = T.MirroredRepeatWrapping;
  skyTex.repeat.x = 4;
  const sky = new T.Mesh(
    new T.SphereGeometry(430, 48, 28),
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
  pavement.repeat.set(48, 48);
  const ground = new T.Mesh(
    new T.PlaneGeometry(230, 230),
    new T.MeshLambertMaterial({ map: pavement }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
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
      for (let k = -8; k <= 8; k++)
        put(
          edge + s * (0.94 - Math.abs(k) * 0.01),
          3.02,
          z + k * 0.52,
          2.12,
          0.39,
          0.52,
          k % 2 ? ivory : shop,
        );
      put(edge + s * 0.1, 1.41, z, 0.4, 2.78, 1.64, dark);
      put(edge + s * 0.34, 1.4, z + 0.45, 0.13, 0.13, 0.13, gold);
      for (const k of [-1, 1])
        put(edge + s * 1.75, 1.49, z + k * 4.27, 0.14, 3, 0.14, gold);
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
        i < 4 ? (i % 2 ? 0xa82d58 : 0x21777e) : 0,
      );
    }
    for (let j = 0; j < 7; j++) {
      const z = 37 - 16 * j;
      if (j !== 4) house(58 * s, z, 13, 13, 11 + rand() * 9, 0xc7c8e1);
      if (j !== 3 && j !== 4 && j !== 2)
        house(34 * s, z, 12, 11, 9 + rand() * 8, 0xffe7d0);
      tower(s * (20 + rand() * 45), -78, 5, 16 + rand() * 15);
    }
    house(s * 10, -66, 18, 11, 14, 0xffe2d9);
    tower(s * 18, -61, 5, 21);
    tower(s * 6, -60, 4, 18);
    for (const x of [6.8, 7.3]) put(s * x, 0.025, -13, 0.1, 0.036, 115, gold);
  }
  tower(0, -62, 9, 26, true);
  // Station platform and brass rail lines
  for (const x of [-47, -44]) put(x, 0.083, -12, 0.14, 0.12, 29, gold);
  for (let i = 0; i < 5; i++) {
    put(-45.5, 1.67, -22 + i * 5.7, 3.55, 3.1, 5.55, 0x4c7180);
    put(-45.5, 2, -22 + i * 5.7, 3.57, 1.41, 5, 0xffc167, box, glow);
    put(-45.5, 3.34, -22 + i * 5.7, 3.95, 0.49, 5.6, dark);
  }
  solid(-45.5, -10.6, 3.55, 28, 3.6);
  for (let i = -2; i <= 2; i++)
    for (const x of [-48, -38])
      put(x, 3, -10 + i * 7, 0.38, 6, 0.38, dark, pylon);
  put(-43, 6.6, -10, 12, 1.8, 31, 0x486085, mansard);
  put(-37, 5.36, -10, 2.3, 2.3, 1, 0xffffff, face, dial, Math.PI / 2);
  // Canal with three bridges and low parapets
  const river = new T.Mesh(
    new T.PlaneGeometry(172, 9, 100, 10),
    new T.MeshStandardMaterial({
      color: 0x52badc,
      metalness: 0.18,
      roughness: 0.27,
    }),
  );
  river.rotation.x = -Math.PI / 2;
  river.position.set(0, 0.15, -32);
  scene.add(river);
  for (const x of [0, -39, 39]) {
    put(x, 0.15, -32, 13, 0.22, 10, 0xdfbdb6);
    for (const s of [-1, 1]) {
      put(x + 6.4 * s, 1.1, -32, 0.26, 0.23, 10, gold);
      for (let z = -36; z <= -28; z += 2)
        put(x + 6.4 * s, 0.66, z, 0.3, 1, 0.3, ivory);
    }
  }
  for (const x of [-13, 0, 13]) {
    put(x, 0.3, -44, 2.4, 0.6, 2.4, dark, pylon);
    put(x, 1.55, -44, 0.35, 2.6, 0.35, gold, pylon);
    put(
      x,
      2,
      -44,
      1.62,
      1.8,
      1.62,
      x === 0 ? 0xffbe5b : x < 0 ? 0x70deff : 0xff6fa4,
      cone,
      glow,
    );
  }
  const trees = garden(scene);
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
      if (z % 4 !== 2) tree(s * 9.1, z - 1.6);
    }
    for (let i = 0; i < 30; i++) tree(s * (66 + rand() * 12), 47 - i * 4.6);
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
  const traffic = Array.from({ length: 4 }, (_, i) => {
    const car = coach(i);
    car.rotation.y = ((i % 2 ? 1 : -1) * Math.PI) / 2;
    scene.add(car);
    return car;
  });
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
  const lavender = new T.Color(0x696192),
    plum = new T.Color(0xf9ccda);
  return (time: number, cam: T.Camera) => {
    const day = 0.5 + 0.5 * Math.cos(time * 0.026);
    sun.target.position.copy(cam.position);
    sun.position.copy(cam.position).add(new T.Vector3(-28, 53, 39));
    sun.intensity = 0.22 + day * 2.36;
    hemi.intensity = 0.85 + day * 1.1;
    mist.color.copy(lavender).lerp(plum, day);
    sky.position.copy(cam.position);
    sky.material.color.setRGB(
      0.22 + 0.78 * day,
      0.22 + 0.56 * day,
      0.55 + 0.23 * day,
    );
    trees.tick(time, cfg.quality);
    river.position.y = 0.155 + 0.038 * Math.cos(time * 2);
    traffic.forEach((car, i) =>
      car.position.set(
        (((i * 33 + time * 7) % 73) - 36) * (i % 2 ? 1 : -1),
        0,
        -9 + (i % 2 ? 1.3 : -1.3),
      ),
    );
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
