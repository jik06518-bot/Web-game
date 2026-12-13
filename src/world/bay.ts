import { garden, pennant } from "./garden";
import { surfaces } from "./surfaces";
import { cfg } from "../save/profile";
import * as T from "three";
import { sites, solids } from "../physics/map";
const pi = Math.PI,
  tau = 2 * pi;
let seed = 418;
function rand() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
export function buildBay(scene: T.Scene) {
  const tex = new T.TextureLoader().load("./assets/sky.webp");
  tex.colorSpace = T.SRGBColorSpace;
  tex.wrapS = T.MirroredRepeatWrapping;
  tex.repeat.set(4, 1);
  const sky = new T.Mesh(
    new T.SphereGeometry(480, 64, 32, 0, tau, 0, pi * 0.55),
    new T.MeshBasicMaterial({
      map: tex,
      side: T.BackSide,
      fog: false,
      depthWrite: false,
    }),
  );
  scene.add(sky);
  scene.fog = new T.FogExp2(0xa6dbff, 0.012);
  const sun = new T.DirectionalLight(0xffedcd, 2.7);
  sun.position.set(45, 69, 32);
  const hemi = new T.HemisphereLight(0xfffbff, 0x7f95ed, 1.65);
  scene.add(sun, hemi, sun.target);
  const sunOffset = new T.Vector3(55, 74, -32);
  sun.castShadow = true;
  const radius = 15;
  Object.assign(sun.shadow.camera, {
    left: -radius,
    right: radius,
    top: radius,
    bottom: -radius,
    near: 0.5,
    far: 184,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.setScalar(
    matchMedia("(pointer:coarse)").matches ? 1024 : 2048,
  );
  sun.shadow.normalBias = 0.018;
  sun.shadow.bias = -0.0002;
  sun.shadow.radius = 1.6;
  const flowers = garden(scene),
    flag = pennant();

  const tiles = surfaces();
  const basic = new T.MeshLambertMaterial({ flatShading: true }),
    glow = new T.MeshBasicMaterial();
  const box = new T.BoxGeometry(),
    tube = new T.CylinderGeometry(1, 1, 1, 12),
    disk = new T.CylinderGeometry(1, 1, 1, 80),
    cone = new T.CylinderGeometry(1, 0.4, 1, 10),
    spire = new T.ConeGeometry(1, 1, 9),
    rock = new T.IcosahedronGeometry(1, 0),
    bush = new T.IcosahedronGeometry(1, 1),
    torus = new T.TorusGeometry(1, 0.018, 5, 64);
  type Batch = {
    g: T.BufferGeometry;
    mat: T.Material;
    poses: [T.Matrix4, number][];
  };
  let detail = false;
  const chunks = new Map<
    string,
    Batch & { x: number; z: number; mesh?: T.InstancedMesh }
  >();
  const batches = new Map<string, Batch>();
  const tmp = new T.Object3D();
  function add(
    g: T.BufferGeometry,
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    angle = 0,
    tilt = 0,
    m: T.Material = basic,
  ) {
    const key = g.uuid + m.uuid;

    tmp.position.set(x, y, z);
    tmp.rotation.set(tilt, angle, 0, "YXZ");
    tmp.scale.set(w, h, d);
    tmp.updateMatrix();
    if (detail) {
      const bx = Math.round(x / 40) * 40,
        bz = Math.round(z / 40) * 40,
        k = key + ":" + bx + ":" + bz;
      if (!chunks.has(k)) chunks.set(k, { x: bx, z: bz, g, mat: m, poses: [] });
      chunks.get(k)!.poses.push([tmp.matrix.clone(), c]);
    } else {
      if (!batches.has(key)) batches.set(key, { g, mat: m, poses: [] });
      batches.get(key)!.poses.push([tmp.matrix.clone(), c]);
    }
  }
  function flush() {
    for (const { g, mat, poses } of batches.values()) {
      const mesh = new T.InstancedMesh(g, mat, poses.length);
      poses.forEach(([mt, c], i) => {
        mesh.setMatrixAt(i, mt);
        mesh.setColorAt(i, new T.Color(c));
      });
      mesh.receiveShadow = mat === basic || mat === tiles.road;
      mesh.castShadow =
        (mat === basic &&
          (g === tube || g === box || g === cone || g === bush)) ||
        mat === tiles.glass;
      scene.add(mesh);
    }
    batches.clear();
  }
  const sea = new T.Mesh(
    new T.PlaneGeometry(900, 900),
    new T.ShaderMaterial({
      uniforms: { time: { value: 0 } },
      vertexShader: `varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader: `varying vec3 p;uniform float time;void main(){float v=sin(.59*p.x+time+sin(p.z*6.))+sin(p.z*4.-time);vec3 c=mix(vec3(.045,.65,.82),vec3(.76,1.,1.),smoothstep(1.7,1.92,v));gl_FragColor=vec4(mix(c,vec3(.65,.86,1.),smoothstep(120.,370.,distance(cameraPosition,p))),1.);}`,
    }),
  );
  sea.rotation.x = -pi / 2;
  sea.position.y = -2;
  scene.add(sea);
  add(box, 0x68bb68, 0, -2, -15, 222, 3.8, 218);
  // Horizon mountains
  for (let i = 0; i < 50; i++) {
    const a = (i / 50) * tau,
      r = 158 + rand() * 74,
      h = 14 + rand() ** 2 * 52;
    add(
      rock,
      0x417cb0,
      Math.sin(a) * r,
      -6,
      Math.cos(a) * r,
      24 + rand() * 38,
      h,
      39,
      a,
    );
  }
  const navy = 0x284470,
    white = 0xe6ecff,
    brass = 0xffbc47,
    light = 0x59fbff;
  // tiered platforms with inlaid radial brass and glass
  for (const [id, p] of sites.entries()) {
    const { x, y, z } = p;
    if (id === 1) solids.push({ x, y, z, w: 14, d: 14 });
    if (id) add(cone, navy, x, y - 6.3, z, 20, 12, 20);
    add(disk, navy, x, y - 0.66, z, 20.2, 1.13, 20.2);
    add(disk, light, x, y - 0.35, z, 20.32, 0.19, 20.32, 0, 0, glow);
    const rings = [
      [20, white],
      [19.4, navy],
      [19, brass],
      [18.91, 0x819cca],
      [17.7, navy],
      [17.57, 0xe5eaff],
      [16.4, 0xc3d0e9],
      [14.5, navy],
      [14.37, brass],
      [14.24, 0xc4d3e6],
      [8.46, 0xeefaff],
      [8.29, 0xaabbdb],
      [7.54, navy],
      [7.38, light],
      [7.23, navy],
      [6.71, brass],
      [6.62, 0x778dba],
      [4.1, 0xc1dbf7],
      [4, 0x5c82b3],
      [1.75, brass],
      [1.67, navy],
    ];
    // One surface instead of overlapping the same pixels twenty-one times.
    const positions: number[] = [],
      colors: number[] = [];
    rings.forEach(([r, c], i) => {
      const inner = rings[i + 1]?.[0] ?? 0,
        shade = new T.Color(c);
      for (let j = 0; j < 80; j++) {
        const a = (tau * j) / 80,
          b = (tau * (j + 1)) / 80;
        for (const [angle, radius] of [
          [a, inner],
          [a, r],
          [b, r],
          [a, inner],
          [b, r],
          [b, inner],
        ]) {
          positions.push(Math.sin(angle) * radius, 0, Math.cos(angle) * radius);
          colors.push(shade.r, shade.g, shade.b);
        }
      }
    });
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
    geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    const uv: number[] = [];
    for (let i = 0; i < positions.length; i += 3)
      uv.push(positions[i] / 9, positions[i + 2] / 9);
    geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    const deck = new T.Mesh(geo, tiles.plaza);
    deck.receiveShadow = true;
    deck.position.copy(p);
    scene.add(deck);
    for (let j = 0; j < 48; j++) {
      const a = (tau * j) / 48,
        s = Math.sin(a),
        c = Math.cos(a);
      const at = (
        r: number,
        h: number,
        w: number,
        l: number,
        d: number,
        color: number,
        m: T.Material = basic,
      ) => add(box, color, x + s * r, y + h, z + c * r, w, l, d, a, 0, m);
      at(18.35, -0.009, j % 4 ? 0.13 : 0.5, 0.03, 1.12, white);
      if (j % 3 === 0) {
        at(11.02, -0.013, 0.026, 0.037, 6.85, 0x8097bb);
        at(7.05, 0.001, 0.13, 0.025, 0.5, white);
      }
      if (j % 2 === 0) {
        at(7.85, 0.004, 0.046, 0.014, 0.3, brass);
        at(8.05, 0.004, 0.24, 0.016, 0.034, white);
      }
      if (j % 6 === 0) {
        at(4.44, -0.002, 0.06, 0.02, 4.4, white);
        if (j % 12 !== 0 || id === 2) {
          at(19.51, 1.18, 0.74, 2.5, 0.75, navy);
          at(19.51, 2.33, 0.84, 0.18, 0.84, brass);
          at(19.51, 1.28, 0.79, 1.6, 0.41, light, glow);
          add(
            rock,
            light,
            x + s * 19.51,
            y + 3.16,
            z + c * 19.51,
            0.44,
            0.74,
            0.44,
            a,
            0,
            glow,
          );
        }
      }
    }
    for (let j = 0; j < 4; j++)
      add(
        box,
        brass,
        x,
        y + 0.015,
        z,
        0.18,
        0.014,
        j % 2 ? 3.9 : 6,
        (j * pi) / 4,
      );
  }
  // Compass pylons frame the avenue. Fluted tiers hide the underside
  // of the second platform from the plaza, leaving the route open.
  for (const s of [-1, 1])
    for (const dir of [-1, 1]) {
      const x = s * 8,
        z = dir * 21;
      add(tube, navy, x, 3.8, z, 0.185, 7.6, 0.185);
      add(tube, brass, x, 6.85, z, 0.29, 0.45, 0.29);
      add(tube, white, x, 1.15, z, 0.48, 2.4, 0.48);
      add(tube, navy, x, 0.34, z, 0.69, 0.78, 0.69);
      add(tube, brass, x, 2.23, z, 0.51, 0.22, 0.51);
      add(rock, brass, x, 7.81, z, 0.44, 0.88, 0.44);
      add(box, brass, x - s, 6.85, z, 2.64, 0.13, 0.16);
      add(
        flag.geo,
        white,
        x - s * 1.22,
        4.71,
        z,
        1.86,
        4.32,
        1,
        s * 0.14,
        0,
        flag.material,
      );
    }
  for (const p of sites.slice(1)) {
    const { x, y, z } = p;
    for (let i = 0; i < 3; i++) {
      const r = 18.94 - i * 2.85;
      add(disk, i === 1 ? white : brass, x, y - 1.6 - i * 2.3, z, r, 0.38, r);
      add(torus, light, x, y - 2.02 - i * 2.3, z, r, r, r, 0, pi / 2, glow);
    }
    for (let j = 0; j < 28; j++) {
      const a = (j * tau) / 28,
        dx = Math.sin(a),
        dz = Math.cos(a);
      add(
        box,
        white,
        x + dx * 16.8,
        y - 3.5,
        z + dz * 16.8,
        1.3,
        1.6,
        8,
        a,
        -0.74,
      );
      add(
        box,
        brass,
        x + dx * 16.8,
        y - 3.5,
        z + dz * 16.8,
        0.34,
        1.74,
        8.5,
        a,
        -0.74,
      );
      if (j % 2 === 0)
        add(
          spire,
          navy,
          x + dx * 14.6,
          y - 6.2,
          z + dz * 14.6,
          1.06,
          5.1,
          1.06,
          a,
          pi,
        );
    }
    add(torus, brass, x, y + 5.25, z - 15, 11.46, 11.46, 10);
    add(torus, light, x, y + 5.25, z - 15, 10.96, 10.96, 9, 0, 0, glow);
    add(rock, light, x, y + 12.52, z - 15, 1.45, 3.21, 1.45, 0.5, 0, glow);
  }
  // boulevards and lane markings
  function road(x: number, z: number, len: number, angle: number) {
    const strip = (
      offset: number,
      height: number,
      width: number,
      length: number,
      c: number,
      t = 0,
    ) =>
      add(
        box,
        c,
        x + Math.cos(angle) * offset + Math.sin(angle) * t,
        height,
        z - Math.sin(angle) * offset + Math.cos(angle) * t,
        width,
        0.08,
        length,
        angle,
        0,
        c === 0x3e5270 ? tiles.road : basic,
      );
    strip(0, -0.106, 13, len, 0xabbccb);
    strip(0, -0.067, 10, len, 0x3e5270);
    for (const s of [-1, 1]) strip(4.7 * s, -0.02, 0.16, len, white);
    for (let j = 0; j < len; j += 5)
      strip(0, -0.024, 0.14, 2.8, brass, j - len / 2);
  }
  for (const x of [-38, 38, -80, 80]) road(x, -15, 215, 0);
  for (const z of [-32, -102, 34, 72]) road(0, z, 218, pi / 2);
  for (const x of [-38, 38, -80, 80])
    for (const z of [-32, 34, 72]) {
      for (const s of [-1, 1])
        for (let i = -4; i <= 4; i++) {
          add(box, white, x + i, 0.012, z + s * 7, 0.52, 0.034, 2);
          add(box, white, x + s * 7, 0.012, z + i, 2, 0.034, 0.52);
        }
    }
  // faceted glass towers
  function tower(x: number, z: number, w: number, d: number, h: number) {
    solids.push({ x, z, w: w * 0.5, d: d * 0.5, y: h });
    const hue = [0x2669a4, 0x272865, 0x0e4572, 0x2280ab][
      Math.floor(rand() * 4)
    ];
    const trim = [brass, 0x36efff, 0xff6694][Math.floor(rand() * 3)];
    add(
      box,
      new T.Color(hue).lerp(new T.Color(0xffffff), 0.25).getHex(),
      x,
      h / 2,
      z,
      w,
      h,
      d,
      0,
      0,
      tiles.glass,
    );
    for (const s of [-1, 1]) {
      add(
        box,
        white,
        x + s * w * 0.462,
        h * 0.51,
        z,
        w * 0.092,
        h * 1.03,
        d * 1.014,
      );
      add(box, trim, x + s * w * 0.34, h / 2, z, 0.17, h, d + 0.16, 0, 0, glow);
    }
    detail = true;
    for (let j = 1; j < h; j += 2.6) {
      add(box, 0x82c9f1, x, j, z, w + 0.14, 0.77, d + 0.12);
      add(box, navy, x, j + 0.45, z, w + 0.24, 0.17, d + 0.21);
    }
    detail = false;
    add(box, white, x, h - 0.14, z, w + 0.74, 0.46, d + 0.74);
    add(box, trim, x, h - 0.72, z, w + 0.36, 0.26, d + 0.31, 0, 0, glow);
    if (h > 22) {
      add(tube, white, x, h + 1, z, w * 0.31, 2, d * 0.31);
      add(spire, brass, x, h + 5, z, 0.46, 10, 0.46);
      add(
        torus,
        light,
        x,
        h + 3,
        z,
        w * 0.59,
        w * 0.59,
        w * 0.59,
        0,
        1.38,
        glow,
      );
    }
  }
  for (const x of [-96, -66, -51, -25, 25, 51, 66, 96])
    for (const z of [-89, -70, -50, 51])
      tower(
        x,
        z,
        10 + rand() * 3,
        11,
        (x === -25 && z === -50 ? 20 : 8) + rand() ** 2 * 45,
      );
  for (const x of [-95, -65, -52, 94])
    for (const z of [-14, 3, 20]) tower(x, z, 11, 12, 7 + rand() * 17);
  for (let j = 0; j < 15; j++)
    tower((j - 7) * 13, -114, 10, 9, 16 + rand() * 48);
  for (let i = 0; i < 14; i++) {
    const a = i * 2.39,
      r = 71 + rand() * 84,
      x = Math.sin(a) * r,
      z = Math.cos(a) * r,
      y = 31 + rand() * 46,
      w = 4 + rand() * 9;
    add(cone, 0x425684, x, y, z, w, w * 1.54, w);
    add(tube, 0x8cdf88, x, y + w * 0.75, z, w * 1.04, 1.1, w);
    add(torus, brass, x, y, z, w * 1.28, w * 1.28, w, 0, 1.43);
    for (let k = -1; k <= 1; k++)
      add(tube, white, x + w * 0.53 * k, y + w, z, 0.72, w * 0.85, 0.72);
  }
  function tree(x: number, z: number, s: number, pink: boolean) {
    add(tube, 0x6a4250, x, 1.65 * s, z, 0.26 * s, 3.4 * s, 0.24 * s);
    add(tube, 0x44877a, x, -0.094, z, 2.36 * s, 0.03, 1.64 * s);
    for (let j = 0; j < 4; j++) {
      const ang = j * 1.62 + x;
      add(
        tube,
        0x603854,
        x + Math.sin(ang) * 0.78 * s,
        2.58 * s,
        z + Math.cos(ang) * 0.78 * s,
        0.13 * s,
        2.55 * s,
        0.12 * s,
        ang,
        0.79,
      );
    }
    for (let i = 0; i < 7; i++) {
      const a = i * 2.39,
        r = i ? 1.5 : 0;
      const bx = x + Math.cos(a) * r * s,
        bz = z + Math.sin(a) * r * s,
        by = (i ? 3.45 + (i % 3) * 0.65 : 5.36) * s;
      flowers.cluster(bx, by, bz, 4.61 * s, pink, 0.71 + 0.14 * (i % 3));
      add(
        bush,
        pink ? 0xc43972 : 0x226648,
        bx,
        by,
        bz,
        1.32 * s,
        0.97 * s,
        1.29 * s,
        a,
      );
    }
  }
  for (let i = 0; i < 110; i++) {
    const x = rand() * 207 - 103,
      z = rand() * 208 - 118;
    if (
      sites.some((p) => Math.hypot(p.x - x, p.z - z) < 21) ||
      solids.some((o) => Math.abs(o.x - x) < 9 && Math.abs(o.z - z) < 9) ||
      [38, 80].some((k) => Math.abs(Math.abs(x) - k) < 6) ||
      [-32, -102, 34, 72].some((k) => Math.abs(z - k) < 6)
    )
      continue;
    tree(x, z, 0.71 + rand() * 0.63, i % 2 === 0);
  }
  for (let s of [-1, 1])
    for (let i = 0; i < 5; i++)
      tree(s * (11 + i * 3), -21 + i * 2, 1 + rand() * 0.35, i !== 2);
  detail = true;
  for (let i = 0; i < 750; i++) {
    const a = rand() * tau,
      r = 20.1 + rand() * 9;
    add(
      rock,
      i % 7 ? 0x99db4c : brass,
      r * Math.sin(a),
      -0.02,
      r * Math.cos(a),
      0.25,
      rand() * 0.49,
      0.22,
    );
  }
  flowers.finish();
  flush();
  const traffic = Array.from({ length: 6 }, (_, i) => {
    const car = new T.Group();
    for (const [w, h, d, y, c] of [
      [1.8, 0.73, 3.9, 0.55, i % 2 ? brass : white],
      [1.61, 0.62, 2.3, 1.14, navy],
    ]) {
      const part = new T.Mesh(box, new T.MeshLambertMaterial({ color: c }));
      part.scale.set(w, h, d);
      part.position.y = y;
      car.add(part);
    }
    car.position.z = (i % 2 ? 34 : -32) + (i % 3 ? 2 : -2);
    car.rotation.y = pi / 2;
    scene.add(car);
    return car;
  });
  return (time: number, cam: T.Camera, dusk: boolean) => {
    const range = [42, 55, 72, 95, 115, 74][cfg.quality];
    for (const chunk of chunks.values()) {
      const distance = Math.hypot(
        chunk.x - cam.position.x,
        chunk.z - cam.position.z,
      );
      if (!chunk.mesh && distance < range) {
        const m = (chunk.mesh = new T.InstancedMesh(
          chunk.g,
          chunk.mat,
          chunk.poses.length,
        ));
        chunk.poses.forEach(([mt, c], i) => {
          m.setMatrixAt(i, mt);
          m.setColorAt(i, new T.Color(c));
        });
        scene.add(m);
      } else if (chunk.mesh && distance > range + 15) {
        scene.remove(chunk.mesh);
        chunk.mesh.dispose();
        chunk.mesh = undefined;
      }
    }
    flowers.tick(time, cfg.quality);
    flag.time.value = time;
    sun.target.position.copy(cam.position);
    sun.target.position.y -= 1;
    sun.position.copy(sun.target.position).add(sunOffset);
    sky.position.copy(cam.position);
    sea.material.uniforms.time.value = time;
    sky.material.color.set(dusk ? 0xff906e : 0xffffff);
    hemi.color.set(dusk ? 0xff8aa6 : 0xe1ecff);
    sun.color.set(dusk ? 0xffac72 : 0xffedcd);
    scene.fog!.color.set(dusk ? 0xff997f : 0x9bcdff);
    traffic.forEach(
      (car, i) =>
        (car.position.x =
          (((time * 10 + i * 43) % 210) - 105) * (i % 3 ? 1 : -1)),
    );
  };
}
