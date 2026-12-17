import * as T from "three";
import { cfg } from "../save/profile";
import { solids } from "../physics/map";
import { painted, sequence, tau } from "./scenery";
import { summerSky } from "./sky";
import { pennant } from "./garden";

type Model = { position: number[]; normal: number[]; indices: number[] };
type Survey = {
  layout: [number, number, number, number, number][];
  models: Model[];
  ridges: number[][];
};
let pending: Promise<ArrayBuffer> | undefined;
async function loadFrost() {
  const response = await fetch("./assets/frost.bin");
  if (!response.ok || !response.body)
    throw Error("Frostwatch level unavailable");
  return new Response(
    response.body.pipeThrough(new DecompressionStream("gzip")),
  ).arrayBuffer();
}
export async function prepareFrost() {
  const bytes = await (pending ??= loadFrost().catch((error) => {
    pending = undefined;
    throw error;
  }));
  return (scene: T.Scene, image: HTMLImageElement) =>
    build(scene, image, bytes);
}

// Strada FOR1 vertex layout, adapted from src/forte.js. Render the authored
// island in one draw using the stone tints and baked occlusion of the survey.
function castle(scene: T.Scene, bytes: ArrayBuffer, start: number) {
  const view = new DataView(bytes, start);
  if (view.getUint32(0, true) !== 0x31524f46)
    throw Error("Invalid Rocca island");
  const size = view.getUint32(4, true);
  const { count, indexCounts, positionUnits } = JSON.parse(
    new TextDecoder().decode(new Uint8Array(bytes, start + 8, size)),
  );
  const at = start + 8 + size;
  const xyz = new Int16Array(bytes, at, count * 3);
  const profile = new Int8Array(bytes, at + count * 6, count * 4);
  const tint = new Uint8Array(bytes, at + count * 10, count * 4);
  const indices = new Uint16Array(bytes, at + count * 18, indexCounts[2]);
  const normals = new Float32Array(count * 3),
    rgb = new Float32Array(count * 3);
  const palette = [
    0xe4cfbb, 0x897994, 0xa87a81, 0xd78c66, 0x903455, 0x575778, 0x26818c,
    0x593246, 0x187085, 0xffbb60, 0x15213f, 0x663042, 0xfffdf4, 0x104362,
    0x145276, 0x42737b, 0xc5274d, 0x29304e, 0xffb351, 0x49598c, 0x1b518b,
    0xeaab57, 0xffe6aa, 0xffdf8e,
  ].map((c) => new T.Color(c));
  const snow = new T.Color(0xe4f6ff),
    c = new T.Color();
  for (let i = 0; i < count; i++) {
    const j = i * 4;
    for (let n = 0; n < 3; n++) normals[i * 3 + n] = profile[j + n] / 127;
    const type = profile[j + 3];
    c.copy(palette[type] ?? palette[1]);
    c.multiplyScalar(0.47 + (0.53 * (tint[j + 3] % 64)) / 63);
    c.lerp(snow, T.MathUtils.smoothstep(normals[i * 3 + 1], 0.38, 0.85) * 0.94);
    c.toArray(rgb, i * 3);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute(
    "position",
    new T.BufferAttribute(
      Float32Array.from(xyz, (v) => v / positionUnits),
      3,
    ),
  );
  geo.setAttribute("normal", new T.BufferAttribute(normals, 3));
  geo.setAttribute("color", new T.BufferAttribute(rgb, 3));
  geo.setIndex(new T.BufferAttribute(indices, 1));
  const keep = new T.Mesh(
    geo,
    new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
  );
  keep.name = "Rocca dell'Airone";
  keep.position.set(-109, 0, -20);
  keep.rotation.y = 1.18;
  keep.scale.setScalar(0.69);
  scene.add(keep);
}

// Reproject the Strada elevation cross-sections around the frozen lake.
function mountains(scene: T.Scene, ridges: number[][]) {
  const pos: number[] = [],
    colors: number[] = [],
    indices: number[] = [];
  const rng = sequence(5071);
  const color = new T.Color(),
    snow = new T.Color(0xffeffb);
  for (let row = 0; row < 3; row++) {
    const h = ridges[row],
      low = Math.min(...h),
      range = Math.max(...h) - low;
    const steps = 168,
      base = pos.length / 3;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * tau;
      const x = Math.sin(a),
        z = Math.cos(a);
      const sample = (h[(i * 4 + row * 83) % h.length] - low) / range;
      const peak = 9 + row * 17 + sample * (33 + row * 22) + rng() * 7;
      const radius = 127 + row * 70 + rng() * 11;
      const offset = rng() * 14;
      for (let j = 0; j < 4; j++) {
        const d = radius + j * 16;
        const y =
          j === 3
            ? peak
            : j === 2
              ? peak * (0.63 + rng() * 0.19)
              : j === 1
                ? peak * 0.32
                : -6;
        pos.push(x * d + offset * j * 0.25, y, z * d);
        color.set([0x263e6b, 0x445583, 0x737fb6, 0xabbad8][j]);
        color.lerp(snow, j === 3 ? 0.92 : j === 2 ? rng() * 0.87 : 0);
        color.multiplyScalar(0.76 + 0.3 * rng()).toArray(colors, colors.length);
        if (j < 3) {
          const l = base + i * 4 + j,
            r = base + ((i + 1) % steps) * 4 + j;
          indices.push(l, l + 1, r, r, l + 1, r + 1);
        }
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  const slopes = geo.toNonIndexed();
  slopes.computeVertexNormals();
  scene.add(
    new T.Mesh(
      slopes,
      new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
    ),
  );
}

// One repeated frieze for the four source shapes, in local UVs.
function frieze() {
  const texture = painted(512, 512, (c) => {
    c.fillStyle = "#fff";
    c.fillRect(0, 0, 512, 512);
    const rng = sequence(573);
    c.save();
    c.beginPath();
    c.rect(0, 70, 512, 442);
    c.clip();
    for (let i = 0; i < 38; i++) {
      const x = rng() * 930 - 128;
      c.fillStyle = i % 2 ? "#3b5f991c" : "#2e5e9910";
      c.beginPath();
      c.moveTo(x, 70);
      c.lineTo(x + rng() * 68, 70);
      c.lineTo(x - 39 - rng() * 230, 512);
      c.fill();
    }
    c.restore();
    c.fillStyle = "#324776";
    c.fillRect(0, 73, 512, 43);
    c.fillRect(0, 486, 512, 26);
    c.fillStyle = "#fff7c0";
    c.fillRect(0, 77, 512, 3);
    c.fillRect(0, 109, 512, 3);
    for (let i = 0; i < 8; i++) {
      c.save();
      c.translate(i * 64 + 32, 95);
      c.rotate(Math.PI * 0.25);
      c.fillRect(-8, -8, 16, 16);
      c.restore();
    }
  });
  texture.wrapS = T.RepeatWrapping;
  return texture;
}

function floe(model: Model, wall: boolean) {
  const geo = new T.BufferGeometry();
  const pos = new T.Float32BufferAttribute(model.position, 3);
  geo.setAttribute("position", pos);
  geo.setAttribute("normal", new T.Float32BufferAttribute(model.normal, 3));
  geo.setIndex(model.indices);
  geo.computeBoundingBox();
  const height = geo.boundingBox!.max.y;
  const colors: number[] = [],
    uvs: number[] = [];
  const c = new T.Color();
  for (let i = 0; i < pos.count; i++) {
    const k = pos.getY(i) / height,
      up = model.normal[i * 3 + 1];
    const ice = up > 0.6 || k > 0.97;
    const u = Math.abs(model.normal[i * 3]) > 0.5 ? pos.getZ(i) : pos.getX(i);
    uvs.push(u, Math.abs(up) > 0.6 ? 1 : k);
    c.set(
      ice
        ? 0xdaeeff
        : wall
          ? k > 0.77
            ? 0xe7a757
            : 0x344c73
          : k >= 0.8
            ? 0x80e5f7
            : k >= 0.4
              ? 0x4073a4
              : 0x21406d,
    );
    c.toArray(colors, colors.length);
  }
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uvs, 2));
  return geo;
}

function insignia(scene: T.Scene) {
  const map = painted(1024, 1024, (c) => {
    c.translate(512, 512);
    c.fillStyle = "#a5ceec";
    c.fillRect(-512, -512, 1024, 1024);
    c.lineWidth = 1;
    for (let i = -6; i <= 6; i++) {
      c.strokeStyle = "#729cc85c";
      c.strokeRect(i * 78, -512, 1, 1024);
      c.strokeRect(-512, i * 78, 1024, 1);
    }
    const rng = sequence(71);
    for (let i = 0; i < 14000; i++) {
      c.fillStyle = i % 2 ? "#4479a818" : "#ffffff73";
      c.fillRect(
        rng() * 1024 - 512,
        rng() * 1024 - 512,
        rng() * 2.8,
        rng() * 1.7,
      );
    }
    for (const r of [47, 55, 123, 136, 331, 341, 354, 459]) {
      c.strokeStyle = r === 136 || r === 341 ? "#fbe5ae" : "#4476a4";
      c.lineWidth = r === 331 || r === 123 ? 6 : 2;
      c.beginPath();
      c.arc(0, 0, r, 0, tau);
      c.stroke();
    }
    for (let i = 0; i < 12; i++) {
      const reach = i % 2 ? 184 : 294;
      c.rotate(tau / 12);
      for (const sign of [-1, 1]) {
        c.fillStyle = sign === 1 ? "#4476a4" : "#f6fcff";
        c.beginPath();
        c.moveTo(0, -62);
        c.lineTo(22 * sign, -122);
        c.lineTo(0, -reach);
        c.fill();
      }
      c.fillStyle = "#4773a8";
      c.beginPath();
      c.moveTo(-12, -354);
      c.lineTo(0, -383);
      c.lineTo(12, -354);
      c.lineTo(0, -329);
      c.fill();
    }
    c.strokeStyle = "#4a75a4";
    c.lineWidth = 9;
    c.strokeRect(-491, -491, 982, 982);
    c.strokeStyle = "#fce4b7";
    c.lineWidth = 3;
    c.strokeRect(-485, -485, 970, 970);
  });
  const tile = new T.Mesh(
    new T.PlaneGeometry(25.3, 25.3),
    new T.MeshStandardMaterial({ map, roughness: 0.48, metalness: 0.14 }),
  );
  tile.rotation.x = -Math.PI * 0.5;
  tile.position.y = 2.015;
  tile.receiveShadow = true;
  scene.add(tile);
}

function build(scene: T.Scene, image: HTMLImageElement, bytes: ArrayBuffer) {
  const n = new DataView(bytes).getUint32(0, true);
  const { layout, models, ridges }: Survey = JSON.parse(
    new TextDecoder().decode(new Uint8Array(bytes, 4, n)),
  );
  const dome = new T.Mesh(
    new T.SphereGeometry(425, 48, 30),
    new T.MeshBasicMaterial({
      map: summerSky(image),
      side: T.BackSide,
      fog: false,
      depthWrite: false,
    }),
  );
  scene.add(dome);
  scene.fog = new T.FogExp2(0xaccff4, 0.0048);
  const sun = new T.DirectionalLight(0xffeed9, 2.1),
    sky = new T.HemisphereLight(0xdeedff, 0xa29bea, 1.6);
  scene.add(sun, sun.target, sky);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -21,
    right: 21,
    top: 21,
    bottom: -21,
    near: 1,
    far: 175,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.setScalar(1024);
  sun.shadow.normalBias = 0.021;
  sun.shadow.bias = -0.0002;
  const offset = new T.Vector3(-39, 71, 34);
  castle(scene, bytes, 4 + Math.ceil(n / 4) * 4);
  mountains(scene, ridges);
  const lake = new T.Mesh(
    new T.PlaneGeometry(820, 820),
    new T.MeshStandardMaterial({
      color: 0x69adc9,
      roughness: 0.34,
      metalness: 0.22,
    }),
  );
  lake.rotation.x = -Math.PI * 0.5;
  lake.receiveShadow = true;
  scene.add(lake);
  const meshes = models.map((m, i) => floe(m, i > 1));
  const surface = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.66,
    map: frieze(),
  });
  for (const [kind, x, y, z, yaw] of layout) {
    const geo = meshes[kind],
      o = new T.Mesh(geo, surface),
      box = geo.boundingBox!;
    // Compress vertical intervals for the shorter action-game jumps.
    const bottom = 2 + y * 2.3 - (kind === 3 ? 0.115 : 0);
    const top = kind < 2 ? 2 + (y + 0.5) * 2.3 : bottom + box.max.y * 3;
    // Ground elevated platforms on the frozen lake. Keep the original walls
    // above their decks and preserve the source rotation and centre.
    const base = kind < 2 ? 0 : bottom;
    o.name = "Kenney · " + ["terrace", "step", "tower", "parapet"][kind];
    o.scale.set(5, (top - base) / box.max.y, 5);
    o.position.set(x * 5, base, z * 5);
    o.rotation.y = yaw;
    o.castShadow = o.receiveShadow = true;
    scene.add(o);
    solids.push({
      x: o.position.x,
      z: o.position.z,
      w: box.max.x * 5,
      d: box.max.z * 5,
      y: top,
      base,
      yaw,
    });
  }
  insignia(scene);
  const cloth = pennant();
  const pole = new T.CylinderGeometry(0.063, 0.089, 6.6, 8),
    cap = new T.OctahedronGeometry(0.27);
  const brass = new T.MeshStandardMaterial({
    color: 0xe79832,
    roughness: 0.45,
    metalness: 0.35,
  });
  for (const sign of [-1, 1])
    for (const side of [-1, 1]) {
      const x = sign * 11.83,
        z = side * 11.83;
      const mast = new T.Mesh(pole, brass);
      mast.position.set(x, 5.25, z);
      const finial = new T.Mesh(cap, brass);
      finial.position.set(x, 8.65, z);
      finial.scale.y = 1.8;
      const banner = new T.Mesh(cloth.geo, cloth.material);
      banner.position.set(x + sign * 0.99, 6.37, z);
      banner.scale.set(1.93, 3.98, 1);
      banner.rotation.y = sign * 0.23;
      scene.add(mast, finial, banner);
    }
  const rng = sequence(38942);
  const flakes = new Float32Array(1500 * 3);
  for (let i = 0; i < flakes.length; i++) flakes[i] = rng() * 48 - 24;
  const dust = new T.BufferGeometry();
  const cloud = new T.BufferAttribute(flakes, 3).setUsage(T.DynamicDrawUsage);
  dust.setAttribute("position", cloud);
  const sprite = painted(32, 32, (c) => {
    const f = c.createRadialGradient(16, 16, 0, 16, 16, 16);
    f.addColorStop(0, "#fff");
    f.addColorStop(0.4, "#f7fdffdd");
    f.addColorStop(1, "#fff0");
    c.fillStyle = f;
    c.fillRect(0, 0, 32, 32);
  });
  const snow = new T.Points(
    dust,
    new T.PointsMaterial({
      map: sprite,
      size: 0.122,
      transparent: true,
      opacity: 0.86,
      depthWrite: false,
    }),
  );
  snow.frustumCulled = false;
  scene.add(snow);
  let previous = 0;
  return (time: number, cam: T.Camera, dusk: boolean) => {
    const dt = Math.max(0, Math.min(0.1, time - previous));
    previous = time;
    const count = cfg.quality ? 1500 : 700;
    dust.setDrawRange(0, count);
    for (let i = 0; i < count; i++) {
      const j = i * 3;
      flakes[j] += dt * (0.6 + 0.5 * Math.sin(time * 0.7 + i));
      flakes[j + 1] -= dt * (1.55 + (i % 9) * 0.26);
      for (let k = 0; k < 3; k++) {
        const origin = cam.position.getComponent(k);
        const delta = flakes[j + k] - origin;
        if (Math.abs(delta) > 24)
          flakes[j + k] -= 48 * Math.floor((delta + 24) / 48);
      }
    }
    cloud.needsUpdate = true;
    sun.target.position.copy(cam.position);
    sun.position.copy(cam.position).add(offset);
    dome.position.copy(cam.position);
    cloth.time.value = time;
    sky.color.set(dusk ? 0x957fcf : 0xdeedff);
    sun.color.set(dusk ? 0xff976f : 0xffeed9);
    dome.material.color.set(dusk ? 0xff917e : 0xf6faff);
    scene.fog!.color.set(dusk ? 0xe4abca : 0xb8d5fa);
  };
}
