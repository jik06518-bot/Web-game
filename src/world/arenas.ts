import * as T from "three";
import { painted, Scenery, type Point, sequence, tau } from "./scenery";
import { sites, solids } from "../physics/map";
import type { garden } from "./garden";
import { cfg } from "../save/profile";

const ink = 0x1b3556,
  ivory = 0xfff0d7,
  gold = 0xffb03f,
  aqua = 0x68fff4;
const jade = 0x0d827c,
  schist = 0x114151,
  magenta = 0xff518d,
  night = 0x24214c;

// Palette by stage. Keep the centre uncluttered for combat silhouettes.
export const arenas = [
  {
    line: ink,
    metal: gold,
    slab: 0xe9f1fb,
    inner: 0x9cbbe1,
    dark: 0x49668c,
    power: aqua,
  },
  {
    line: night,
    metal: 0xc25896,
    slab: 0x66639b,
    inner: 0x484370,
    dark: 0x352c59,
    power: 0xff83be,
  },
  {
    line: schist,
    metal: 0xd9a652,
    slab: 0xf5ebca,
    inner: 0x9fc3b7,
    dark: 0x397c7b,
    power: 0x93f1ba,
  },
];
function ring(
  k: Scenery,
  at: Point,
  r: number,
  width: number,
  color: number,
  lit = false,
) {
  // Axial rings have constant thickness regardless of their radius.
  for (let j = 0; j < 52; j++) {
    const a = (j * tau) / 52,
      b = ((j + 1) * tau) / 52;
    const point = (u: number): Point => [
      at[0] + r * Math.sin(u),
      at[1] + r * Math.cos(u),
      at[2],
    ];
    k.beam(color, point(a), point(b), width, false, lit);
  }
}
function sunGate(scene: T.Scene) {
  const gate = new T.Group(),
    trim = new Scenery(),
    rotor = new T.Group(),
    rays = new Scenery();
  scene.add(gate);
  gate.position.set(0, 0, -23.3);
  gate.add(rotor);
  rotor.position.set(0, 8.48, 0);
  for (const s of [-1, 1]) {
    const x = 6.9 * s;
    for (const [h, y, w, color] of [
      [0.59, 0.32, 3.2, ink],
      [0.27, 0.68, 2.93, gold],
      [3.82, 2.73, 2.24, ivory],
      [0.37, 4.52, 2.36, gold],
      [2.76, 6.03, 1.92, ink],
    ]) {
      trim.pipe(color, [x, y, 0], w, h);
    }
    solids.push({ x, z: -23.3, w: 1.04, d: 1.04, y: 7.41 });
    trim.part("crown", gold, [x, 8.22, 0], [2.12, 2.12, 2.12]);
    trim.box(ink, [x, 2.58, 1.09], [0.57, 2.84, 0.13]);
    trim.box(aqua, [x, 2.58, 1.18], [0.16, 2.47, 0.07], 0, true);
    trim.beam(ink, [x, 1.88, 0], [s * 3.1, 5.1, 0], 0.92);
    trim.beam(gold, [x, 3.18, 0.39], [s * 3.1, 5.33, 0.39], 0.21);
    for (let i = 0; i < 5; i++) {
      const v = 6.38 - i * 0.66,
        reach = 14.44 - i * 1.07,
        rise = 10.14 - i * 1.39;
      const a: Point = [s * 7.42, v, 0],
        b: Point = [s * reach, rise, 0];
      trim.beam(ink, a, b, 0.79);
      trim.beam(
        i === 0 ? gold : ivory,
        [a[0], v + 0.1, 0.26],
        [b[0], rise + 0.1, 0.26],
        0.56,
      );
      trim.beam(
        i % 2 ? aqua : gold,
        [a[0], v - 0.14, 0.54],
        [b[0], rise - 0.14, 0.54],
        0.091,
        false,
        true,
      );
      trim.part("bud", gold, b, [1.15, 1.34, 0.86]);
    }
    trim.shade(x, 0, 6.76, 4.23, 0.044);
  }
  ring(trim, [0, 8.48, -0.22], 4.78, 0.41, ink);
  ring(trim, [0, 8.48, 0.06], 4.37, 0.22, gold);
  ring(trim, [0, 8.48, 0.23], 4.11, 0.073, aqua, true);
  ring(rays, [0, 0, 0.25], 5.03, 0.095, 0xffd766, true);
  for (let j = 0; j < 24; j++) {
    const angle = (j * tau) / 24;
    const tip: Point = [5.04 * Math.sin(angle), 5.04 * Math.cos(angle), 0.35];
    rays.part(
      "bud",
      j % 3 === 0 ? 0xffef98 : gold,
      tip,
      [j % 3 ? 0.62 : 1.02, j % 3 ? 1.31 : 2.72, 0.47],
      0,
      0,
      -angle,
      true,
    );
    rays.part(
      "bud",
      ink,
      [tip[0], tip[1], 0.58],
      [0.28, 0.61, 0.17],
      0,
      0,
      -angle,
    );
  }
  trim.flush(gate);
  rays.flush(rotor);
  return (time: number) => {
    rotor.rotation.z = 0.096 * time;
  };
}

function neonDeck(scene: T.Scene) {
  const stage = new T.Group(),
    k = new Scenery();
  stage.position.copy(sites[1]);
  scene.add(stage);
  // A cut vinyl sun and a skyline of light bars. The holes reveal the real towers behind.
  const disc = new T.Mesh(
    new T.CircleGeometry(7.54, 64),
    new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: T.UniformsUtils.clone(T.UniformsLib.fog),
      fog: true,
      vertexShader: `varying vec2 coord;
      #include <fog_pars_vertex>
      void main(){coord=uv;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
      }`,
      fragmentShader: `varying vec2 coord;
      #include <fog_pars_fragment>
      void main(){
      float y=coord.y;
      if(y<.56&&fract(y*15.)<(.56-y)*1.24+.03) discard;
      vec3 col=mix(vec3(.92,.03,.35),vec3(1.,.34,.08),smoothstep(.2,.82,y));
      gl_FragColor=vec4(mix(col,vec3(1.,.86,.26),smoothstep(.65,1.,y)),1.);
      #include <colorspace_fragment>
      #include <fog_fragment>
    }`,
    }),
  );
  disc.position.set(0, 7.63, -19.05);
  stage.add(disc);
  const scope = new T.Group(),
    spokes = new Scenery();
  stage.add(scope);
  scope.position.copy(disc.position);
  ring(k, [0, 7.63, -18.95], 8.06, 0.43, night);
  ring(k, [0, 7.63, -18.66], 8.12, 0.071, magenta, true);
  for (let j = 0; j < 40; j++) {
    const a = (j * tau) / 40;
    spokes.part(
      "box",
      j % 5 === 0 ? aqua : ivory,
      [Math.sin(a) * 8.56, Math.cos(a) * 8.56, 0],
      [j % 5 ? 0.092 : 0.19, j % 5 ? 0.38 : 1.13, 0.16],
      0,
      0,
      -a,
      true,
    );
  }
  spokes.flush(scope);
  const bars = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.MeshBasicMaterial(),
    43,
  );
  bars.frustumCulled = false;
  stage.add(bars);
  for (let i = 0; i < bars.count; i++)
    bars.setColorAt(
      i,
      new T.Color(i % 7 === 0 ? aqua : i % 3 === 0 ? 0xffbf55 : magenta),
    );
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const x = s * (10 + i * 1.56),
        h = 10.55 - i * 1.89,
        z = -16.6 + i * 1.37;
      const angle = -s * 0.66;
      const at = (u: number, y: number, d: number): Point => [
        x + Math.cos(angle) * u + Math.sin(angle) * d,
        y,
        z - Math.sin(angle) * u + Math.cos(angle) * d,
      ];
      const color = i % 2 ? magenta : aqua;
      k.box(night, [x, h * 0.5, z], [1.56, h, 2.1], angle);
      for (const side of [-1, 1]) {
        k.box(0x6974ac, at(side * 0.69, h * 0.5, 1.09), [0.14, h, 0.2], angle);
        k.box(
          color,
          at(side * 0.51, h * 0.5, 1.09),
          [0.08, h * 0.93, 0.12],
          angle,
          true,
        );
      }
      k.box(0x7584b8, [x, h + 0.03, z], [1.67, 0.22, 2.19], angle);
      for (let j = 0; j < h - 0.61; j += 0.62) {
        k.box(
          j > h * 0.64 ? 0xffcb76 : color,
          at(0, 0.41 + j, 1.1),
          [0.76, 0.34, 0.1],
          angle,
          true,
        );
        k.box(ink, at(0, 0.61 + j, 1.11), [0.88, 0.08, 0.19], angle);
      }
    }
    for (let j = 0; j < 6; j++) {
      const a = s * (1.09 + j * 0.44);
      const x = Math.sin(a) * 19.25,
        z = -Math.cos(a) * 19.25;
      k.box(night, [x, 0.21, z], [0.9, 0.45, 4.21], -a);
      k.box(j % 2 ? aqua : magenta, [x, 0.47, z], [0.43, 0.11, 3.29], -a, true);
    }
  }
  k.box(night, [0, 0.36, -17.35], [20.56, 1.09, 1.28]);
  k.box(aqua, [0, 0.86, -16.68], [20.26, 0.076, 0.108], 0, true);
  k.flush(stage);
  const matrix = new T.Matrix4();
  return (time: number, cam: T.Camera) => {
    stage.visible =
      cam.position.distanceToSquared(stage.position) <
      (cfg.quality ? 156 ** 2 : 96 ** 2);
    if (!stage.visible) return;
    scope.rotation.z = -time * 0.093;
    for (let i = 0; i < bars.count; i++) {
      const h =
        0.14 +
        1.87 *
          Math.pow(
            0.55 +
              0.29 * Math.sin(time * 5 + i * 0.74) +
              0.16 * Math.sin(time * 3.1 - i * 1.11),
            2,
          );
      bars.setMatrixAt(
        i,
        matrix
          .makeScale(0.32, h, 0.31)
          .setPosition((i - 21) * 0.44, 0.86 + h * 0.5, -16.97),
      );
    }
    bars.instanceMatrix.needsUpdate = true;
  };
}
function sanctuary(scene: T.Scene, trees: ReturnType<typeof garden>) {
  const shrine = new T.Group(),
    k = new Scenery(),
    rand = sequence(413);
  shrine.position.copy(sites[2]);
  scene.add(shrine);
  const x0 = sites[2].x,
    y0 = sites[2].y,
    z0 = sites[2].z;
  // Tapered ivory cloister standing just beyond the arena's stone inlay.
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const a = s * (0.38 + i * 0.36);
      const x = Math.sin(a) * 19.38,
        z = -Math.cos(a) * 19.38;
      const h = i ? 6.21 : 9.86;
      for (const [color, y, w, l] of [
        [schist, 0.39, 2.52, 0.83],
        [gold, 0.84, 2.16, 0.19],
        [ivory, 1.26, 1.91, 0.73],
        [ivory, h * 0.5 + 0.32, 1.26, h - 1.42],
        [gold, h - 1.17, 1.47, 0.26],
        [jade, h - 0.77, 1.79, 0.65],
        [ivory, h - 0.25, 2.21, 0.57],
      ]) {
        k.pipe(color, [x, y, z], w, l);
      }
      k.pipe(gold, [x, 1.69, z], 1.46, 0.21);
      for (let j = 0; j < 5; j++) {
        const angle = (j * tau) / 5;
        k.pipe(
          jade,
          [
            x + 0.61 * Math.sin(angle),
            h * 0.5 + 0.23,
            z + 0.61 * Math.cos(angle),
          ],
          0.14,
          h - 3.1,
        );
      }
      if (i) {
        const prev = a - s * 0.36,
          px = Math.sin(prev) * 19.38,
          pz = -Math.cos(prev) * 19.38;
        const mx = (px + x) * 0.5,
          mz = (pz + z) * 0.5;
        for (const [u, v] of [
          [px, pz],
          [x, z],
        ]) {
          k.beam(ivory, [u, 5, v], [mx, 7.44, mz], 0.55);
          k.beam(gold, [u, 5.51, v], [mx, 7.82, mz], 0.23);
          k.beam(jade, [u, 6.17, v], [mx, 8.21, mz], 0.94);
        }
        k.part("bud", aqua, [mx, 6.49, mz], [0.6, 1.42, 0.61], 0, 0, 0, true);
        k.pipe(gold, [mx, 7.43, mz], 0.063, 1.32);
        const bx = mx * 1.12,
          bz = mz * 1.12;
        k.part("bud", schist, [bx, -1.7, bz], [6.76, 6.15, 5.88]);
        k.part("bud", 0x479f68, [bx, 0.17, bz], [5.49, 2.34, 6.91]);
        for (let l = 0; l < 9; l++) {
          const vx = bx + rand() * 4.1 - 2.05,
            vz = bz + rand() * 4.1 - 2.05;
          trees.cluster(
            x0 + vx,
            y0 + 0.73 + rand() * 1.89,
            z0 + vz,
            3.8,
            i === 2,
            0.81 + rand() * 0.31,
          );
          const length = 3 + rand() * 5;
          k.beam(
            0x2d8462,
            [vx, 0.66, vz],
            [vx + rand() - 0.5, -length, vz],
            0.19,
          );
          k.part("bud", 0x47966c, [vx, -length + 0.56, vz], [0.89, 2.31, 0.86]);
        }
      }
    }
  }
  const ridge = (x: number, layer: number) =>
    9.57 + layer * 0.78 + 0.027 * x * x + 0.14 * Math.cos(0.53 * x);
  for (let i = -20; i < 20; i++) {
    const x = i * 0.57,
      X = x + 0.57,
      a = (x + X) / 2;
    for (const s of [-1, 1]) {
      const y = ridge(a, 0);
      k.part(
        "box",
        i % 2 ? jade : 0x1e6e75,
        [a, y + 0.62, -18.04 + s * 1.25],
        [0.64, 0.42, 3.32],
        0,
        s * 0.47,
        0.055 * x,
      );
      k.beam(
        gold,
        [x, ridge(x, 0) - 0.12, -18.04 + s * 2.71],
        [X, ridge(X, 0) - 0.12, -18.04 + s * 2.71],
        0.29,
      );
      if (i % 2 === 0)
        k.beam(
          schist,
          [x, y + 1.57, -18.04],
          [x, y + 0.16, -18.04 + s * 2.77],
          0.17,
          true,
        );
    }
    k.beam(gold, [x, ridge(x, 2), -18.04], [X, ridge(X, 2), -18.04], 0.37);
  }
  k.box(schist, [0, 9.18, -18], [17.71, 0.89, 2.48]);
  k.box(gold, [0, 8.76, -18], [17.79, 0.16, 2.51]);
  for (let j = 0; j < 2; j++)
    ring(
      k,
      [0, 7.54, -16.31 + j * 0.21],
      j ? 2.54 : 2.99,
      j ? 0.14 : 0.24,
      j ? aqua : gold,
      !!j,
    );
  const bud = new T.Group(),
    lotus = new Scenery();
  for (let i = 0; i < 8; i++) {
    const angle = (i * tau) / 8;
    lotus.part(
      "bud",
      i % 2 ? ivory : gold,
      [Math.sin(angle) * 1.32, Math.cos(angle) * 1.32, 0],
      [0.82, 1.9, 0.53],
      0,
      0,
      -angle,
    );
  }
  lotus.part("bud", aqua, [0, 0, 0], [1.81, 1.81, 1.07], 0, 0, 0, true);
  lotus.flush(bud);
  shrine.add(bud);
  const hangers = new T.InstancedMesh(
    new T.ConeGeometry(0.38, 0.93, 6),
    new T.MeshLambertMaterial({ color: gold }),
    12,
  );
  for (let i = 0; i < 12; i++) {
    const x = (i - 5.5) * 1.74;
    k.beam(
      gold,
      [x, ridge(x, 0), -15.31],
      [x, ridge(x, 0) - 1.21, -15.31],
      0.051,
    );
  }
  shrine.add(hangers);
  k.flush(shrine);
  const temp = new T.Object3D();
  return (time: number, cam: T.Camera) => {
    shrine.visible =
      cam.position.distanceToSquared(shrine.position) <
      (cfg.quality ? 150 ** 2 : 103 ** 2);
    if (!shrine.visible) return;
    bud.position.set(0, 7.54 + 0.17 * Math.sin(time * 1.23), -15.94);
    bud.rotation.z = time * 0.16;
    for (let i = 0; i < 12; i++) {
      const x = (i - 5.5) * 1.74,
        angle = 0.26 * Math.sin(time * 1.66 + i * 0.73);
      temp.position.set(x + Math.sin(angle) * 0.49, ridge(x, 0) - 1.61, -15.31);
      temp.rotation.z = angle;
      temp.updateMatrix();
      hangers.setMatrixAt(i, temp.matrix);
    }
    hangers.instanceMatrix.needsUpdate = true;
    if (!hangers.boundingSphere) hangers.computeBoundingSphere();
  };
}

function inlays(scene: T.Scene) {
  const k = new Scenery();
  for (const [id, p] of sites.entries()) {
    const color = arenas[id];
    for (let i = 0; i < 24; i++) {
      const a = (i * tau) / 24;
      const at = (r: number, h: number, b = a): Point => [
        p.x + Math.sin(b) * r,
        p.y + h,
        p.z + Math.cos(b) * r,
      ];
      if (id === 1) {
        for (let l = 0; l < 3; l++)
          k.box(
            l === 0 ? color.power : 0x9fe5fa,
            at(16.02 - l * 0.39, 0.018),
            [1.37 - l * 0.37, 0.026, 0.13],
            a,
            true,
          );
      } else {
        const reach = i % (id === 0 ? 3 : 2) === 0 ? 14.11 : 11.35;
        for (const s of [-1, 1]) {
          k.beam(
            color.metal,
            at(8.44, 0.034, a + s * 0.076),
            at(reach, 0.034),
            0.047,
          );
          k.beam(
            color.line,
            at(8.44, 0.03, a + s * 0.079),
            at(7.7, 0.03),
            0.039,
          );
        }
        if (reach > 12) {
          k.box(
            id === 0 ? 0xffbc47 : aqua,
            at(13, 0.039),
            [0.25, 0.04, 0.25],
            a + 0.785,
            true,
          );
          k.box(color.line, at(13, 0.019), [0.41, 0.039, 0.41], a + 0.785);
        }
      }
    }
  }
  k.flush(scene);
  const texture = painted(128, 128, (c) => {
    const radial = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    radial.addColorStop(0, "#ffffff");
    radial.addColorStop(0.38, "#ffffff68");
    radial.addColorStop(1, "#ffffff00");
    c.fillStyle = radial;
    c.fillRect(0, 0, 128, 128);
  });
  const halos = new T.InstancedMesh(
    new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({
      transparent: true,
      blending: T.AdditiveBlending,
      opacity: 0.43,
      depthWrite: false,
      map: texture,
      fog: false,
    }),
    10,
  );
  let i = 0;
  for (const s of [-1, 1])
    for (const [x, y, z, w, d, color] of [
      [7, 0, -21, 6, 9, 0xffcf4b],
      [12, 10, -81, 9, 14, magenta],
      [8, 10, -82, 8, 11, aqua],
      [6, 22, -32, 7, 10, 0x85ecab],
      [11, 22, -27, 8, 8, 0x50cde3],
    ]) {
      halos.setMatrixAt(
        i,
        new T.Matrix4()
          .makeScale(w, 1, d)
          .setPosition((y > 20 ? 64 : 0) + s * x, y + 0.071, z),
      );
      halos.setColorAt(i++, new T.Color(color));
    }
  scene.add(halos);
}
export function stageArt(scene: T.Scene, trees: ReturnType<typeof garden>) {
  inlays(scene);
  const sun = sunGate(scene),
    neon = neonDeck(scene),
    sky = sanctuary(scene, trees);
  return (time: number, cam: T.Camera) => {
    sun(time);
    neon(time, cam);
    sky(time, cam);
  };
}
