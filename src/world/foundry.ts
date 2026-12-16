import * as T from "three";
import { solids } from "../physics/map";
import { loopTraffic } from "../engine/traffic";
import { sequence, painted, Scenery, tau } from "./scenery";
import type { Point } from "./scenery";
import { workshops, workshopFace, flywheel, workSigns } from "./works";

const ink = 0x223045,
  steel = 0x55566a,
  brass = 0xe79a45,
  cream = 0xffdd99,
  rail = 0x6e3842;

function paving(scene: T.Scene, k: Scenery) {
  const rng = sequence(231);
  const stones = painted(768, 768, (c) => {
    c.fillStyle = "#5b5666";
    c.fillRect(0, 0, 768, 768);
    for (let j = 0; j < 12; j++)
      for (let i = -1; i < 6; i++) {
        const x = i * 128 + (j % 2) * 64;
        c.fillStyle = "hsl(17 10% " + (55 + rng() * 10) + "%)";
        c.fillRect(x + 1, j * 64 + 1, 126, 62);
        c.fillStyle = "#fff4bf7c";
        c.fillRect(x + 3, j * 64 + 2, 122, 2);
        c.fillStyle = "#53355655";
        c.fillRect(x + 126, j * 64 + 2, 2, 61);
      }
    for (let i = 0; i < 4100; i++) {
      c.fillStyle = i % 3 ? "#15354d23" : "#ffdca44d";
      c.fillRect(rng() * 768, rng() * 768, rng() * 6, 2);
    }
  });
  stones.wrapS = stones.wrapT = T.RepeatWrapping;
  stones.repeat.set(25, 25);
  const asphalt = painted(768, 768, (c) => {
    c.fillStyle = "#525364";
    c.fillRect(0, 0, 768, 768);
    for (let j = 0; j < 16500; j++) {
      c.fillStyle = j % 2 ? "#101f3f49" : "#dfbab236";
      c.fillRect(rng() * 768, rng() * 768, rng() * 6, 1 + rng() * 3);
    }
    for (const x of [104, 274, 512, 672])
      for (let i = 0; i < 29; i++) {
        c.fillStyle = "#14183008";
        c.fillRect(x + rng() * 48 - 19, 0, rng() * 16, 768);
      }
  });
  asphalt.wrapS = asphalt.wrapT = T.RepeatWrapping;
  const slab = (
    x: number,
    z: number,
    w: number,
    d: number,
    y: number,
    texture: T.Texture,
  ) => {
    const material = new T.MeshLambertMaterial({ map: texture });
    const geo = new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2);
    if (texture === asphalt) {
      const uv = geo.attributes.uv;
      for (let i = 0; i < uv.count; i++)
        uv.setXY(i, (uv.getX(i) * w) / 11, (uv.getY(i) * d) / 11);
    }
    const mesh = new T.Mesh(geo, material);
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    scene.add(mesh);
  };
  slab(0, -14, 204, 195, -0.057, stones);
  slab(0, -13, 11.6, 134, -0.022, asphalt);
  slab(0, -10, 140, 8.8, -0.018, asphalt);
  slab(0, -20, 19.3, 18.9, -0.01, asphalt);
  for (const sign of [-1, 1]) {
    for (let z = -65; z < 48; z += 1.8) {
      if (z < -30.5 || z > -4.25) {
        k.box(0xcabad0, [5.92 * sign, 0.016, z], [0.38, 0.15, 1.74]);
        k.box(ink, [6.17 * sign, -0.027, z], [0.15, 0.054, 1.8]);
      }
    }
    for (const [z, d] of [
      [21, 51],
      [-48, 37],
    ]) {
      k.box(0xffd886, [sign * 5.23, -0.006, z], [0.083, 0.02, d]);
      k.box(0xf7e0c2, [sign * 0.115, -0.01, z], [0.044, 0.017, d]);
    }
    for (let z = -64; z < 46; z += 5.7) {
      if (z < -30 || z > -4)
        k.box(0xe0ac79, [sign * 2.71, -0.005, z], [0.126, 0.026, 2]);
    }
    for (let i = -2; i <= 2; i++) {
      k.box(
        0xffe3bd,
        [sign * (0.62 + (i + 2) * 0.97), 0.01, -3.3],
        [0.61, 0.015, 2.2],
      );
      k.box(
        0xffe3bd,
        [sign * (0.62 + (i + 2) * 0.97), 0.01, -31.12],
        [0.61, 0.015, 2.2],
      );
    }
    for (const z of [1.5, 11.8, -33, -45, 22, 31]) {
      k.pipe(ink, [sign * 4.65, 0.007, z], 0.93, 0.02);
      k.pipe(steel, [sign * 4.65, 0.024, z], 0.76, 0.017);
      for (let i = -2; i <= 2; i++)
        k.box(ink, [sign * 4.65 + i * 0.108, 0.039, z], [0.05, 0.012, 0.51]);
    }
  }
}

export function buildFoundry(scene: T.Scene) {
  const rng = sequence(37509);
  const fog = (scene.fog = new T.FogExp2(0xfab5a2, 0.013));
  scene.background = new T.Color(0xf4bfae);
  const clouds = new T.TextureLoader().load("./assets/sky.webp");
  clouds.colorSpace = T.SRGBColorSpace;
  clouds.wrapS = T.MirroredRepeatWrapping;
  clouds.repeat.x = 3;
  const sky = new T.Mesh(
    new T.SphereGeometry(415, 56, 28, 0, tau, 0, Math.PI * 0.57),
    new T.MeshBasicMaterial({
      map: clouds,
      color: 0xffc7b5,
      side: T.BackSide,
      fog: false,
      depthWrite: false,
    }),
  );
  sky.material.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      "#include <map_fragment>",
      `
      #include <map_fragment>
      float d=clamp((vMapUv.y-.10)*3.6,0.,1.);
      vec3 day=diffuseColor.rgb;
      diffuseColor.rgb=mix(vec3(1.,.59,.32),mix(vec3(.28,.165,.30),vec3(.99,.65,.49),day.g),d);
    `,
    );
  };
  const key = new T.DirectionalLight(0xffca8a, 2.63);
  const bounce = new T.HemisphereLight(0xffeee0, 0x6462a0, 1.78);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(1024);
  Object.assign(key.shadow.camera, {
    near: 0.25,
    far: 142,
    left: -20,
    right: 20,
    top: 20,
    bottom: -20,
  });
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.normalBias = 0.031;
  key.shadow.bias = -0.0003;
  scene.add(key, key.target, bounce, sky);
  const k = new Scenery(),
    { panels, cladding } = workshops();
  paving(scene, k);
  const houses: T.Matrix4[] = [],
    paints: T.Color[] = [];
  const smoke: Point[] = [];
  const stack = (x: number, y: number, z: number, h: number, w: number) => {
    k.pipe(rail, [x, y + h * 0.5, z], w, h);
    for (let j = 0; j < 4; j++) {
      const t = 1 - j * 0.105;
      k.pipe(
        j % 2 ? 0xf2ca95 : ink,
        [x, y + h * t, z],
        w * (j === 0 ? 1.19 : 1.016),
        h * 0.08,
      );
    }
    k.pipe(ink, [x, y + h * 0.54, z], w * 1.09, 0.42);
    smoke.push([x, y + h, z]);
  };
  const shell = (
    x: number,
    z: number,
    w: number,
    d: number,
    h: number,
    color: number,
  ) => {
    solids.push({ x, z, y: h + 0.39, w: w * 0.5, d: d * 0.5 });
    houses.push(new T.Matrix4().makeScale(w, h, d).setPosition(x, h / 2, z));
    paints.push(new T.Color(color));
    k.box(ink, [x, h + 0.12, z], [w + 0.73, 0.44, d + 0.62]);
    k.box(steel, [x, h + 0.32, z], [w - 0.64, 0.14, d - 0.68]);
  };
  for (const side of [-1, 1]) {
    for (const [i, z] of [-53, -32, 6, 31].entries()) {
      const x = side * (19 + (i % 2) * 4);
      const h = (
        side > 0 ? [12.6, 16.4, 13.1, 18.3] : [17.8, 12.1, 10.1, 12.6]
      )[i];
      const w = 17,
        d = i === 2 ? 15.9 : 12;
      shell(x, z, w, d, h, [0xa24b41, 0xba6850, 0x954441, 0x7d4949][i]);
      const edge = x - side * w * 0.5;
      workshopFace(
        k,
        panels,
        edge,
        z,
        d,
        h,
        (-side * Math.PI) / 2,
        i + (side === 1 ? 0 : 4),
      );
      workshopFace(k, panels, x, z + d * 0.5, w, h, 0, i, false);
      workshopFace(k, panels, x, z - d * 0.5, w, h, Math.PI, i, false);
      for (let j = 0; j < 3; j++) {
        const top = z - d * 0.3 + j * d * 0.3;
        k.part(
          "box",
          steel,
          [x, h + 1.05, top],
          [w - 0.55, 0.3, d * 0.312],
          0,
          -0.31,
        );
        k.box(ink, [x, h + 0.84, top - d * 0.13], [w - 0.58, 1.42, 0.22]);
        k.box(
          0xf7a75b,
          [x, h + 0.88, top - d * 0.119],
          [w - 1.6, 0.72, 0.24],
          0,
          true,
        );
      }
      stack(x + side * 4, h, z - 1.6, 8 + rng() * 12, 2.5);
      stack(x + side * 4, h, z + 2.2, 5.6 + rng() * 7, 1.8);
      k.shade(edge, z, 8, d * 1.4);
      const pipeX = edge - side * 1.4;
      for (let j = 0; j < 3; j++) {
        const y = h - 1.5 + j * 0.47;
        k.beam(
          j === 1 ? ink : brass,
          [pipeX, y, z + d * 0.5 + 0.55],
          [x + side * w * 0.5, y, z + d * 0.5 + 0.55],
          0.27,
          true,
        );
      }
    }
    for (let i = 0; i < 7; i++) {
      const z = -74 + i * 18,
        x = side * (55 + rng() * 5),
        h = 12 + rng() * 14;
      shell(x, z, 16, 14, h, i % 2 ? 0x5e4e55 : 0x915052);
      workshopFace(
        k,
        panels,
        x - side * 8,
        z,
        14,
        h,
        (-side * Math.PI) / 2,
        i,
        false,
      );
      if (i % 2 === 0) stack(x, h, z, 14 + rng() * 13, 3);
    }
    for (let i = 0; i < 3; i++) {
      const x = side * (10.85 + 1.34 * i);
      k.pipe(steel, [x, 6, -20], 1.18, 12);
      for (let j = 0; j < 4; j++)
        k.pipe(brass, [x, 2.5 + j * 2.87, -20], 1.29, 0.18);
    }
    // Two rows of lamps lead to the gate and the turbine.
    for (const [i, z] of [39, 26, 16, 5, -3.8, -33, -46, -57].entries()) {
      const x = 7.31 * side;
      k.pipe(ink, [x, 2.36, z], 0.19, 4.72);
      solids.push({ x, z, w: 0.14, d: 0.14, y: 4.71 });
      k.pipe(ink, [x, 0.58, z], 0.38, 1.11);
      for (const y of [1.12, 3.96, 4.63]) k.pipe(brass, [x, y, z], 0.31, 0.16);
      k.beam(ink, [x, 4.56, z], [x - 1.24 * side, 4.56, z], 0.13);
      k.beam(ink, [x, 3.81, z], [x - 0.94 * side, 4.55, z], 0.087);
      const lamp = x - 1.14 * side;
      k.part("crown", ink, [lamp, 4.33, z], [0.9, 0.45, 0.9]);
      k.pipe(cream, [lamp, 4.01, z], 0.43, 0.41, true);
      k.pipe(rail, [lamp, 3.79, z], 0.42, 0.078);
      k.shade(x, z, 2, 1.28, 0.06);
      if (i === 3 || i === 5) {
        k.box(ink, [x + side * 0.86, 3.11, z], [1.62, 0.98, 0.18]);
        panels.place(
          workSigns[i === 3 ? 5 : 6],
          [x + side * 0.86, 3.11, z + 0.112],
          1.54,
          0.89,
        );
      }
    }
  }
  shell(0, -71, 26, 15, 15, 0xac5047);
  workshopFace(k, panels, 0, -63.5, 26, 15, 0, 0);
  for (const side of [-1, 1]) {
    const x = side * 8.9;
    const arch = -28.8;
    solids.push({ x, z: arch, w: 0.68, d: 0.68, y: 10.1 });
    solids.push({ x: side * 12.19, z: -20, w: 1.97, d: 0.65, y: 12 });
    // Inspection lamps and stacked spools outside the loading bays.
    for (const [i, z] of [2.1, 10.42, 27.2, -49.45].entries()) {
      const sx = side * (i === 2 ? 13.1 : 9.28),
        count = i % 2 === 0 ? 2 : 1;
      for (let j = 0; j < count; j++) {
        const sz = z + j * 1.38;
        k.pipe(rail, [sx, 0.68, sz], 1.04, 1.18);
        for (let r = 0; r < 8; r++)
          k.pipe(
            r % 3 ? 0xb15e3d : brass,
            [sx, 0.19 + 0.12 * r, sz],
            1.12,
            0.079,
          );
        for (const y of [0.11, 1.22]) k.pipe(ink, [sx, y, sz], 1.29, 0.135);
        k.pipe(brass, [sx, 1.27, sz], 0.41, 0.18);
        k.shade(sx, sz, 2.46, 2.19, 0.073);
        solids.push({ x: sx, z: sz, w: 0.5, d: 0.5, y: 1.33 });
      }
      const curb = 6.62 * side;
      k.pipe(ink, [curb, 0.46, z], 0.23, 0.91);
      k.pipe(brass, [curb, 0.64, z], 0.25, 0.3);
      k.pipe(cream, [curb, 0.91, z], 0.24, 0.109, true);
    }
    k.box(ink, [x, 5.02, arch], [1, 10, 1.24]);
    k.box(rail, [x, 5.02, arch + 0.6], [0.52, 10, 0.18]);
    k.box(ink, [x, 1.28, arch], [1.56, 2.6, 1.56]);
    k.box(brass, [x, 2.53, arch], [1.64, 0.38, 1.64]);
    k.beam(ink, [x, 3.5, arch], [side * 4.4, 7.2, arch], 0.6);
    k.beam(
      brass,
      [x, 4.46, arch + 0.29],
      [side * 4.4, 8.21, arch + 0.29],
      0.29,
    );
    k.beam(ink, [x, 8.23, arch], [0, 14.42, arch], 0.66);
    k.beam(steel, [x, 14, -32], [x, 5.9, arch], 0.6);
    for (const y of [6.53, 7.98]) {
      k.beam(ink, [0, y, arch], [side * 16.5, y, arch], 0.36);
      k.beam(
        brass,
        [0, y + 0.12, arch + 0.17],
        [side * 16.5, y + 0.12, arch + 0.17],
        0.086,
      );
    }
    for (let i = 0; i < 10; i++) {
      k.beam(
        rail,
        [side * i * 1.61, 6.53, arch],
        [side * (i + 1) * 1.61, 7.98, arch],
        0.25,
      );
    }
    for (let j = 0; j < 3; j++) {
      k.cable(
        [side * (9.4 + j * 0.37), 10 + j * 0.32, 10],
        [side * (9.8 + j * 0.33), 8.23 + j * 0.53, arch],
        2.8,
      );
    }
    for (const z of [-17.5, 3.4, 25]) {
      const x = side * 9.7;
      k.pipe(ink, [x, 4.38, z], 0.24, 8.76);
      k.box(ink, [x, 8.37, z], [0.4, 0.24, 2.69]);
      k.box(brass, [x, 8.64, z], [0.33, 0.39, 0.34]);
      if (side > 0)
        for (let j = -1; j <= 1; j++)
          k.cable([-x, 8.5, z + j], [x, 8.5, z + j], j * 0.24 + 1.64, 0.042);
    }
  }
  const blocks = new T.InstancedMesh(
    new T.BoxGeometry(),
    cladding,
    houses.length,
  );
  houses.forEach((m, i) => {
    blocks.setMatrixAt(i, m);
    blocks.setColorAt(i, paints[i]);
  });
  blocks.receiveShadow = blocks.castShadow = true;
  scene.add(blocks);
  // This is an overhead obstacle. Keep the lower road open for feet and wheels.
  solids.push({ x: 0, z: -27.8, base: 5.47, y: 18.14, w: 5.91, d: 0.67 });
  solids.push({ x: 0, z: -26.62, base: 4.16, y: 5.89, w: 4.18, d: 0.32 });
  solids.push({ x: 0, z: -28.8, base: 6.36, y: 8.16, w: 15.93, d: 0.21 });
  const wheel = flywheel(scene, [0, 11.8, -27.8]);
  k.box(ink, [0, 5.02, -26.62], [8.36, 1.71, 0.62]);
  panels.place(workSigns[0], [0, 5.02, -26.29], 8, 1.6);
  panels.flush(scene);
  k.flush(scene);
  const traffic = loopTraffic(scene, [
    [-7, -13],
    [7, -13],
    [7, -26],
    [-7, -26],
  ]);
  const steam = chimneys(scene, smoke);
  const sparks = cinders(scene);
  const angle = new T.Vector3(-32, 56, 31);
  return (time: number, cam: T.Camera, _dusk: boolean) => {
    key.target.position.copy(cam.position);
    key.position.copy(cam.position).add(angle);
    sky.position.copy(cam.position);
    clouds.offset.x = time * 0.00115;
    wheel.rotation.z = -time * 0.134;
    fog.density = 0.0126 + 0.00045 * Math.sin(time * 0.14);
    steam(time);
    sparks(time);
    traffic(time);
  };
}

function chimneys(scene: T.Scene, chimneys: Point[]) {
  const cloud = painted(128, 128, (c) => {
    const random = sequence(19);
    for (let i = 0; i < 17; i++) {
      const a = random() * tau,
        r = random() * 35;
      const x = 64 + Math.cos(a) * r,
        y = 64 + Math.sin(a) * r;
      const fade = c.createRadialGradient(x, y, 0, x, y, 28);
      fade.addColorStop(0, "#fff8e3b4");
      fade.addColorStop(0.7, "#fff7e592");
      fade.addColorStop(1, "#ffddbd00");
      c.fillStyle = fade;
      c.fillRect(0, 0, 128, 128);
    }
  });
  const geometry = new T.BufferGeometry(),
    positions: number[] = [];
  for (const pos of chimneys)
    for (let j = 0; j < 6; j++) positions.push(...pos);
  geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  const clock = { value: 0 };
  const material = new T.PointsMaterial({
    map: cloud,
    size: 8,
    color: 0xffc6b1,
    transparent: true,
    depthWrite: false,
    opacity: 0.54,
  });
  material.onBeforeCompile = (s) => {
    s.uniforms.clock = clock;
    s.vertexShader =
      "uniform float clock; varying float fade;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        `
      #include <begin_vertex>
      float t=fract(float(gl_VertexID%6)/6.+clock*.071+position.x*.36);
      fade=(1.-smoothstep(.35,1.,t))*smoothstep(0.,.16,t);
      transformed+=vec3(t*t*14.+sin(clock*.54+position.z+t*7.)*1.38, t*17., t*t*4.);
    `,
      );
    s.fragmentShader =
      "varying float fade;\n" +
      s.fragmentShader.replace(
        "#include <opaque_fragment>",
        "diffuseColor.a*=fade;\n#include <opaque_fragment>",
      );
  };
  const steam = new T.Points(geometry, material);
  steam.frustumCulled = false;
  scene.add(steam);
  return (t: number) => {
    clock.value = t;
  };
}

// Small updrafts are tied to the furnace doors, so they stay in place when orbiting.
function cinders(scene: T.Scene) {
  const random = sequence(711),
    pos: number[] = [];
  for (let i = 0; i < 208; i++) {
    pos.push(
      (i % 2 ? 1 : -1) * (6.5 + random() * 4.1),
      random() * 7,
      [6, -32, 31, -53][Math.floor(i / 2) % 4] + random() * 13 - 6,
    );
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  const heat = { value: 0 };
  const material = new T.PointsMaterial({
    color: 0xffb248,
    size: 0.061,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  material.onBeforeCompile = (s) => {
    s.uniforms.heat = heat;
    s.vertexShader =
      "uniform float heat;varying float glow;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        `
      #include <begin_vertex>
      float seed = float(gl_VertexID)*2.3;
      float t = fract(position.y/7.+heat*(.09+.037*sin(seed)));
      transformed.y = t*7.+.23;
      transformed.x += t*(2.3*sin(heat*.67+seed));
      transformed.z += t*1.45*cos(heat*.51+seed);
      glow=sin(t*3.141592)*(.6+.37*sin(seed+heat*4.));
    `,
      );
    s.fragmentShader =
      "varying float glow;\n" +
      s.fragmentShader.replace(
        "#include <opaque_fragment>",
        "diffuseColor.a*=glow*(1.-smoothstep(.23,.5,length(gl_PointCoord-.5)));\n#include <opaque_fragment>",
      );
  };
  scene.add(new T.Points(geometry, material));
  return (time: number) => {
    heat.value = time;
  };
}
