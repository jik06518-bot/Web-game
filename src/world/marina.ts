import * as T from "three";
import { solids } from "../physics/map";
import {
  Scenery,
  Panels,
  enamel,
  sequence,
  painted,
  type Point,
  type Tile,
} from "./scenery";
import type { garden } from "./garden";

const navy = 0x143458,
  porcelain = 0xf0f6ff,
  brass = 0xe79548;
const district = [
  ["رصد خورشید", "SUNSPIRE", "#184370", 0x206c9e, 0x6cf3fc],
  ["بلندای نئون", "NEON HEIGHTS", "#522464", 0x403974, 0xff8674],
  ["خط ساحل", "COAST LINE", "#073c53", 0x1e6d7f, 0x67f1cc],
  ["گالری موج", "WAVE GALLERY", "#902f51", 0x264e8a, 0xffc054],
] as const;
const signs: Tile[] = district.map((_, i) => [i * 512, 0, 512, 164]);
const entrance: Tile = [0, 164, 1024, 482],
  gallery: Tile = [1024, 164, 1024, 482];
const murals: Tile[] = district.map((_, i) => [i * 512, 646, 512, 378]);

function shops(c: CanvasRenderingContext2D) {
  const rand = sequence(933);
  for (const [i, [fa, en, color]] of district.entries()) {
    enamel(c, signs[i], fa, en, color, "#eafffc", "#89ffdf");
    c.save();
    c.translate(i * 512, 646);
    c.beginPath();
    c.rect(0, 0, 512, 378);
    c.clip();
    const g = c.createLinearGradient(0, 0, 512, 378);
    g.addColorStop(0, color);
    g.addColorStop(1, "#141638");
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 378);
    c.strokeStyle = "#86ece9";
    c.lineWidth = 7;
    for (let n = 0; n < 6; n++) {
      c.beginPath();
      c.moveTo(0, 236 + n * 20);
      c.bezierCurveTo(224, 340 + n * 19, 288, 42 + n * 22, 512, 83 + n * 25);
      c.stroke();
    }
    c.fillStyle = i % 2 ? "#ff7668" : "#ffcf55";
    c.beginPath();
    c.arc(411, 112, 64, 0, Math.PI * 2);
    c.fill();
    c.font = '900 158px "Barlow Condensed",sans-serif';
    c.fillStyle = "#effdff";
    c.fillText("0" + (i + 1), 32, 167);
    c.font = 'bold 34px "Barlow Condensed",sans-serif';
    c.fillText(en, 40, 208);
    c.restore();
  }
  for (const [i, [x, y, w, h]] of [entrance, gallery].entries()) {
    c.save();
    c.translate(x, y);
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#0f1937");
    g.addColorStop(0.37, "#234067");
    g.addColorStop(0.7, "#467c98");
    g.addColorStop(1, "#142c4d");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 12; j++) {
      c.fillStyle = j % 3 ? "#254455" : "#355468";
      const r = rand() * 121 + 26;
      c.fillRect(j * 97, 300 - r, rand() * 65 + 53, r);
    }
    for (let n = 0; n < 14; n++) {
      c.fillStyle = n % 2 ? "#94e7df" : "#ffdfac";
      c.fillRect(72 * n + 23, 97, 51, 7);
      c.fillStyle = "#172238";
      c.fillRect(71 * n + 4, 302, 61, 97);
      c.fillStyle = n % 2 ? "#32785e" : "#2b8a80";
      for (let j = 0; j < 4; j++) {
        c.beginPath();
        c.arc(
          71 * n + 33 + rand() * 39 - 18,
          302 - rand() * 39,
          13,
          0,
          Math.PI * 2,
        );
        c.fill();
      }
    }
    if (!i) {
      c.fillStyle = "#0e1831";
      c.fillRect(274, 94, 476, 388);
      for (const u of [291, 516]) {
        c.fillStyle = g;
        c.fillRect(u, 107, 217, 368);
        c.fillStyle = "#75fcfa";
        c.fillRect(u, 271, 217, 4);
        c.fillStyle = "#ffe5a7";
        c.fillRect(u === 291 ? 481 : 541, 248, 5, 109);
      }
    }
    for (let j = 0; j < 8; j++) {
      const n = j * 147;
      if (j === 3 || j === 4) continue;
      c.fillStyle = "#081831";
      c.fillRect(n, 0, 12, h);
      c.fillStyle = "#80b4ce";
      c.fillRect(n + 10, 9, 3, h);
    }
    c.fillStyle = "#061633";
    c.fillRect(0, 68, w, 21);
    c.fillStyle = "#87e9e9";
    c.fillRect(0, 57, w, 6);
    c.fillStyle = "#cbffff27";
    for (const n of [66, 297, 350, 757]) {
      c.beginPath();
      c.moveTo(n, 0);
      c.lineTo(n + 37, 0);
      c.lineTo(n - 191, h);
      c.lineTo(n - 228, h);
      c.fill();
    }
    c.restore();
  }
}

// A fixed-size curtain-wall module. The geometry scales the UVs with real floor height.
export function glassCurtain() {
  const grain = sequence(9601);
  const texture = painted(768, 768, (c) => {
    c.fillStyle = "#89bcea";
    c.fillRect(0, 0, 768, 768);
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 4; j++) {
        const x = 128 * i,
          y = 192 * j;
        const panel = c.createLinearGradient(0, y, 0, y + 192);
        const light = grain();
        panel.addColorStop(0, "#22355d");
        panel.addColorStop(0.26, "#53759b");
        panel.addColorStop(0.36, light > 0.89 ? "#ffd98f" : "#8ec4e9");
        panel.addColorStop(
          0.85,
          light > 0.89 ? "#fecb77" : light > 0.53 ? "#c5edfa" : "#8ab3d9",
        );
        panel.addColorStop(1, "#4d74a4");
        c.fillStyle = panel;
        c.fillRect(x, y, 128, 192);
        c.fillStyle = "#112547";
        c.fillRect(x, y, 6, 192);
        c.fillStyle = "#e0f6ffba";
        c.fillRect(x + 6, y, 2, 189);
        c.fillStyle = "#182c51";
        c.fillRect(x, y + 47, 128, 5);
        c.fillStyle = "#bce6fa";
        c.fillRect(x, y + 50, 128, 2);
        c.fillStyle = "#92cbe8";
        c.fillRect(x, y, 128, 5);
        c.fillStyle = "#142b48";
        c.fillRect(x, y + 177, 128, 12);
        if (light < 0.23) {
          c.fillStyle = "#101f3980";
          for (let l = 0; l < 9; l++) c.fillRect(x + 8, y + 59 + l * 6, 117, 3);
        }
      }
  });
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  const mat = new T.MeshLambertMaterial({ map: texture, vertexColors: true });
  mat.onBeforeCompile = (s) => {
    s.vertexShader =
      "varying vec3 panePosition;\n" +
      s.vertexShader.replace(
        "#include <project_vertex>",
        `
    panePosition = position;
    #include <project_vertex>`,
      );
    s.fragmentShader =
      "varying vec3 panePosition;\n" +
      s.fragmentShader.replace(
        "#include <color_fragment>",
        `
      #include <color_fragment>
      vec3 viewDir = normalize(cameraPosition - panePosition);
      vec3 norm = inverseTransformDirection(normalize(vNormal), viewMatrix);
      vec3 ray = reflect(-viewDir,norm);
      float rim = pow(1.0-clamp(dot(viewDir,norm),0.,1.),2.);
      float stripe=sin(dot(ray,vec3(7.,3.,5.))+panePosition.y*.035);
      float sheen = .085+.25*rim + smoothstep(.5,.53,stripe)*.139;
      float sun = smoothstep(.989,.999,dot(ray,normalize(vec3(.55,.74,-.32))));
      float sky = smoothstep(-.4,.48,ray.y);
      vec3 reflection = mix(vec3(.02,.07,.17),vec3(.36,.78,1.),sky);
      diffuseColor.rgb=mix(diffuseColor.rgb,reflection,sheen) + sun*vec3(.9,.65,.25);
    `,
      );
  };
  return mat;
}

export function marina(scene: T.Scene, trees: ReturnType<typeof garden>) {
  const k = new Scenery(),
    art = new Panels(shops);
  const xyz: number[] = [],
    uv: number[] = [],
    indices: number[] = [],
    tints: number[] = [];
  const rand = sequence(2136);
  let lot = 0;
  function tower(
    x: number,
    z: number,
    w: number,
    d: number,
    h: number,
    style: number,
    kind: number,
  ) {
    const sample = district[style],
      neon = sample[4];
    const isLesson = x === -25 && z === -50;
    const ground = 3.78,
      height = h - ground;
    const floors = Math.max(1, Math.round(height / 3.18));
    const tint = new T.Color(sample[3]).lerp(
      new T.Color(0xe4f6ff),
      0.35 + rand() * 0.28,
    );
    const W = w / 2,
      D = d / 2,
      bevel = Math.min(w, d) * 0.075;
    const footprint: (typeof solids)[number] = { x, z, w: W, d: D, y: h };
    solids.push(footprint);
    const perimeter = [
      [-W + bevel, D],
      [W - bevel, D],
      [W, D - bevel],
      [W, -D + bevel],
      [W - bevel, -D],
      [-W + bevel, -D],
      [-W, -D + bevel],
      [-W, D - bevel],
    ];
    let across = 0;
    for (let i = 0; i < 8; i++) {
      const [u, v] = perimeter[i],
        [U, V] = perimeter[(i + 1) % 8];
      const first = xyz.length / 3,
        panes = Math.max(1, Math.round(Math.hypot(u - U, v - V) / 1.92));
      for (const [bx, bz, du, y] of [
        [u, v, 0, 0],
        [U, V, 1, 0],
        [U, V, 1, 1],
        [u, v, 0, 1],
      ]) {
        xyz.push(x + bx, ground + height * y, z + bz);
        uv.push((across + du * panes) / 6, (y * floors) / 4);
        const value = 0.76 + y * 0.37;
        tints.push(tint.r * value, tint.g * value, tint.b * value);
      }
      indices.push(first, first + 1, first + 2, first, first + 2, first + 3);
      across += panes;
    }
    k.box(navy, [x, 1.9, z], [w, 3.8, d]);
    k.box(0x7286a0, [x, 0.28, z], [w + 0.42, 0.52, d + 0.42]);
    k.box(porcelain, [x, 3.82, z], [w + 0.71, 0.39, d + 0.71]);
    k.box(neon, [x, 3.51, z], [w + 0.47, 0.17, d + 0.47], 0, true);
    const face =
      Math.abs(z + 50) < 0.1 || z === -89 ? 0 : z === 51 ? 2 : x < 0 ? 1 : 3;
    for (let i = 0; i < 4; i++) {
      const angle = (Math.PI * i) / 2,
        b = Math.cos(angle),
        a = Math.sin(angle);
      const width = i % 2 ? d : w;
      const at = (u: number, y: number, v: number): Point => [
        x + a * ((i % 2 ? w : d) * 0.5 + v) + b * u,
        y,
        z + b * ((i % 2 ? w : d) * 0.5 + v) - a * u,
      ];
      const front = i === face;
      art.place(
        front ? entrance : gallery,
        at(0, 1.91, 0.013),
        width - 0.47,
        3.21,
        angle,
      );
      k.box(navy, at(0, 3.16, 0.11), [width + 0.22, 0.22, 0.33], angle);
      if (front && !isLesson) {
        k.box(porcelain, at(0, 3.22, 0.91), [width * 0.82, 0.29, 2.1], angle);
        k.box(
          neon,
          at(0, 3.19, 1.98),
          [width * 0.78, 0.148, 0.085],
          angle,
          true,
        );
        k.box(navy, at(0, 3.99, 1.49), [5.62, 1.35, 0.27], angle);
        art.place(signs[style], at(0, 4, 1.631), 5.41, 1.19, angle);
        const [cx, , cz] = at(0, 3.24, 1);
        footprint.canopy = {
          x: cx,
          z: cz,
          y: 3.24,
          w: i % 2 ? 1.14 : width * 0.42,
          d: i % 2 ? width * 0.42 : 1.14,
        };
      }
      for (const s of [-1, 1])
        k.box(
          kind === 1 ? navy : porcelain,
          at(s * (width / 2 - 0.23), 1.85, 0.038),
          [0.48, 3.69, 0.24],
          angle,
        );
      if (!front && kind === 1 && i === (face + 1) % 4 && h > 10) {
        k.box(navy, at(0, 6.51, 0.34), [width * 0.86, 4.52, 0.62], angle);
        art.place(murals[style], at(0, 6.51, 0.663), width * 0.84, 4.21, angle);
      }
    }
    for (const s of [-1, 1]) {
      const x0 = x + s * (W - 0.27);
      k.box(
        kind === 0 ? porcelain : navy,
        [x0, ground + height * 0.5, z],
        [0.73, height + 0.19, kind === 2 ? 0.32 : 1.04],
      );
      for (const b of [-1, 1]) {
        k.box(
          kind === 2 ? brass : porcelain,
          [x + s * (W - 0.42), ground + height * 0.5, z + b * (D - 0.42)],
          [0.6, height, 0.61],
          Math.PI * 0.25,
        );
        if (h > 15 && kind !== 2)
          k.box(
            neon,
            [x + s * (W - 0.54), ground + height * 0.5, z + b * (D - 0.46)],
            [0.22, height, 0.42],
            Math.PI * 0.25,
            true,
          );
      }
    }
    const step = kind === 2 ? 2 : kind === 1 ? 4 : 6;
    for (let i = step; i < floors; i += step) {
      const y = ground + (height * i) / floors;
      k.box(
        kind === 2 ? porcelain : navy,
        [x, y, z],
        [w + 0.37, 0.36, d + 0.37],
      );
      k.box(neon, [x, y - 0.16, z], [w + 0.45, 0.085, d + 0.45], 0, true);
      if (kind === 1 || h > 29) {
        k.box(porcelain, [x, y + 0.42, z], [w + 0.95, 0.53, d + 0.95]);
        k.box(navy, [x, y + 0.62, z], [w + 1.12, 0.15, d + 1.12]);
      }
    }
    k.box(navy, [x, h - 0.65, z], [w + 0.32, 0.42, d + 0.32]);
    k.box(neon, [x, h - 0.38, z], [w + 0.46, 0.17, d + 0.46], 0, true);
    k.box(porcelain, [x, h - 0.135, z], [w + 0.91, 0.27, d + 0.91]);
    k.box(0x87a9c5, [x, h + 0.01, z], [w - 0.91, 0.03, d - 0.91]);
    // Solid energy rooms on the roof leave a landing strip for wall vaults.
    if (h > 15) {
      const r = kind === 1 ? 2.45 : 1.75,
        cap = kind === 0 ? 3.5 : 1.91;
      const bx = x + 0.21 * w,
        bz = z - 0.14 * d;
      k.box(porcelain, [bx, h + cap / 2, bz], [r * 2, cap, 4.6]);
      k.box(navy, [bx, h + cap, bz], [r * 2 + 0.22, 0.31, 4.96]);
      k.box(
        neon,
        [bx, h + cap - 0.32, bz],
        [r * 2 + 0.08, 0.28, 4.71],
        0,
        true,
      );
      for (let j = 0; j < 4; j++)
        k.box(
          0x375979,
          [bx, h + 0.42 + j * 0.23, bz + 2.35],
          [r * 1.67, 0.11, 0.18],
        );
      solids.push({ x: bx, z: bz, w: r, d: 2.3, y: h + cap + 0.15, base: h });
      if (kind === 0) {
        k.pipe(navy, [bx, h + 5.52, bz], 0.26, 4.12);
        k.pipe(brass, [bx, h + 7.82, bz], 0.14, 1.9);
        k.part(
          "bud",
          neon,
          [bx, h + 8.64, bz],
          [0.69, 0.75, 0.69],
          0,
          0,
          0,
          true,
        );
        k.part(
          "ring",
          neon,
          [bx, h + 5.38, bz],
          [4.29, 4.29, 4.29],
          0,
          Math.PI / 2,
          0,
          true,
        );
      } else if (kind === 2) {
        for (const s of [-1, 1])
          k.beam(porcelain, [x + s * W, h - 0.17, z], [bx, h + 5.43, bz], 0.51);
        k.part(
          "bud",
          neon,
          [bx, h + 5.87, bz],
          [1.21, 2.44, 1.21],
          0,
          0,
          0,
          true,
        );
      }
    }
    if (!isLesson && x !== -96 && z !== -114 && lot % 2 === 0) {
      const cx = x - w * 0.27,
        bz = z - d * 0.29;
      k.box(navy, [cx, h + 0.23, bz], [3.47, 0.52, 3.54]);
      k.box(0x66935b, [cx, h + 0.53, bz], [3.27, 0.14, 3.29]);
      k.pipe(0x634351, [cx, h + 1.51, bz], 0.32, 2.35);
      for (let j = 0; j < 7; j++)
        trees.cluster(
          cx + Math.sin(j * 2.39),
          h + 2.57 + rand() * 1.28,
          bz + Math.cos(j * 2.39),
          3.37,
          lot % 4 === 0,
          0.87 + rand() * 0.26,
        );
    }
    k.shade(x - 1, z + 1, w + 7, d + 6, 0.031);
    lot++;
  }
  function finish() {
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
    geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    geo.setAttribute("color", new T.Float32BufferAttribute(tints, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const mesh = new T.Mesh(geo, glassCurtain());
    mesh.receiveShadow = mesh.castShadow = true;
    scene.add(mesh);
    k.flush(scene);
    art.flush(scene);
  }
  return { tower, finish };
}
