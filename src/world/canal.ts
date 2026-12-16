import { bridges, banks, clockCity } from "./layout";
import * as T from "three";
import { solids } from "../physics/map";
import { Scenery } from "./scenery";
import type { Point } from "./scenery";

// Shared by the canal and the bay. Moving bands follow the water plane in world space.
export function tide(ocean = false) {
  const clock = { value: 0 };
  const material = new T.MeshBasicMaterial({ color: 0xffffff, fog: !ocean });
  material.customProgramCacheKey = () => (ocean ? "ocean" : "river");
  material.onBeforeCompile = (s) => {
    s.uniforms.waterClock = clock;
    s.vertexShader =
      "varying vec3 shore;\n" +
      s.vertexShader.replace(
        "#include <project_vertex>",
        `
        shore=(modelMatrix*vec4(transformed,1.)).xyz;
        #include <project_vertex>`,
      );
    s.fragmentShader =
      "uniform float waterClock; varying vec3 shore;\n" +
      s.fragmentShader.replace(
        "#include <color_fragment>",
        `
        vec2 p=shore.xz;
        float tm=waterClock;
        vec3 eye=normalize(cameraPosition-shore);
        float edge=pow(1.-abs(eye.y),3.);
        float swash=sin(p.x*1.13+tm+sin(p.y*6.1+tm*.34))+sin(p.y*4.12-tm);
        float sparkle=sin(p.y*9.2+tm+2.1*sin(p.x*1.7))+cos(p.x*2.3-p.y*7.9+tm*1.9);
        vec3 sea=mix(vec3(.015,.203,.29),vec3(.047,.48,.54),.63+.16*swash);
        vec3 reflectSky=vec3(.34,.75,.89);
        ${
          ocean
            ? `
          sea=mix(sea,vec3(.024,.35,.58),smoothstep(109.,210.,length(p)));
        `
            : `
          float bank=abs(p.y+32.);
          float viaduct=500.;
          ${bridges.map((x) => "viaduct=min(viaduct,abs(p.x - (" + x.toFixed(1) + ")));").join("\n")}
          float under=smoothstep(6.1,8.3,viaduct);
          sea*=mix(.49,1.,under)*mix(.44,1.,1.-smoothstep(2.8,4.65,bank));
          float reflected=step(.36,sin(p.x*1.48+swash*.49+sin(1.1*p.y)));
          reflectSky=mix(vec3(.03,.11,.24),vec3(.96,.63,.38),reflected);
          sea=mix(sea,reflectSky,(.25+.055*swash)*smoothstep(.7,4.7,bank));
          reflectSky=vec3(.58,.76,.97);
        `
        }
        sea=mix(sea,reflectSky,edge*.79);
        sea+=vec3(.10,.19,.17)*smoothstep(1.22,1.55,swash);
        sea+=vec3(.64,.78,.67)*smoothstep(1.77,1.93,sparkle);
        ${ocean ? `sea=mix(sea,vec3(.46,.67,.94),smoothstep(129.,370.,distance(cameraPosition,shore)));` : ""}
        diffuseColor.rgb=sea;
      `,
      );
  };
  return { material, clock };
}

const wood = 0x985638,
  rim = 0xf6c279,
  ink = 0x253b52;
function skiff(scene: T.Scene, x: number, z: number, paint: number) {
  const boat = new T.Group(),
    k = new Scenery();
  boat.position.set(x, 0, z);
  // The stem rises and narrows toward the bow. Leave the gunwales and benches open.
  const vertices: number[] = [];
  const stations = [
    [-2.12, 0.41, 0.46],
    [-1.63, 0.72, 0.39],
    [0.54, 0.81, 0.38],
    [1.71, 0.61, 0.54],
    [2.52, 0.025, 0.85],
  ];
  for (const sign of [-1, 1]) {
    let top: Point | undefined, bottom: Point | undefined;
    for (const [u, w, y] of stations) {
      const high: Point = [u, y, sign * w],
        low: Point = [u * 0.86, -0.13, sign * w * 0.76];
      if (top && bottom) {
        vertices.push(...top, ...bottom, ...high, ...high, ...bottom, ...low);
        k.beam(rim, top, high, 0.114);
      }
      top = high;
      bottom = low;
    }
  }
  const hull = new T.BufferGeometry();
  hull.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  hull.computeVertexNormals();
  boat.add(
    new T.Mesh(
      hull,
      new T.MeshLambertMaterial({ color: paint, side: T.DoubleSide }),
    ),
  );
  k.box(wood, [-0.4, 0.136, 0], [2.94, 0.11, 1.09]);
  k.box(paint, [-1.977, 0.19, 0], [0.19, 0.47, 0.83]);
  for (const u of [-1.3, -0.14, 1.17])
    k.box(wood, [u, 0.32, 0], [0.41, 0.12, 1.37]);
  k.box(ink, [1.55, 0.51, 0], [0.22, 0.17, 0.33]);
  k.pipe(rim, [1.55, 0.74, 0], 0.073, 0.48);
  k.pipe(ink, [-1.37, 0.98, 0.49], 0.077, 1.52);
  k.box(ink, [-1.14, 1.72, 0.49], [0.55, 0.064, 0.065]);
  k.pipe(0xffb448, [-0.96, 1.42, 0.49], 0.33, 0.47, true);
  k.pipe(ink, [-0.96, 1.21, 0.49], 0.36, 0.074);
  for (let i = 0; i < 2; i++) {
    k.box(
      i ? 0x546c66 : 0xb56544,
      [-0.62, 0.54, i * 0.56 - 0.28],
      [0.56, 0.62, 0.49],
    );
    k.box(rim, [-0.62, 0.57, i * 0.56 - 0.28], [0.58, 0.06, 0.52]);
  }
  k.flush(boat);
  scene.add(boat);
  return boat;
}

export function canal(scene: T.Scene, k: Scenery) {
  const { material, clock } = tide();
  const river = new T.Mesh(
    new T.PlaneGeometry(clockCity.east - clockCity.west + 8, 9.2).rotateX(
      -Math.PI / 2,
    ),
    material,
  );
  river.position.set((clockCity.west + clockCity.east) * 0.5, -0.34, -32);
  scene.add(river);
  const boats = [
    skiff(scene, -13.3, -30.1, 0x235d79),
    skiff(scene, 16, -34.5, 0xb7354b),
  ];
  for (let bank = 0; bank < banks.length; bank += 2) {
    const left = banks[bank],
      right = banks[bank + 1];
    const w = right - left,
      x = (left + right) * 0.5;
    for (const s of [-1, 1]) {
      const z = -32 + 4.46 * s;
      k.box(ink, [x, -0.31, z], [w, 0.94, 0.53]);
      k.box(0xe5be9c, [x, 0.23, z], [w, 0.22, 0.62]);
      k.box(ink, [x, 0.81, z], [w, 0.088, 0.11]);
      k.box(rim, [x, 0.91, z], [w, 0.082, 0.133]);
      solids.push({ x, z, y: 0.92, w: w * 0.5, d: 0.22 });
      for (let u = left + 0.12; u < right; u += 1.61) {
        k.box(ink, [u, 0.53, z], [0.116, 0.92, 0.115]);
        k.pipe(rim, [u, 0.99, z], 0.18, 0.115);
      }
    }
  }
  for (const x of bridges) {
    k.box(0x614960, [x, -0.31, -32], [12.94, 0.565, 9.18]);
    for (let j = 0; j < 27; j++) {
      const z = -36.5 + (j + 0.5) / 3;
      k.box(j % 2 ? 0xad7966 : 0xb77e65, [x, -0.029, z], [12.94, 0.077, 0.321]);
      for (const s of [-1, 1])
        k.box(ink, [x + s * 5.61, 0.015, z], [0.076, 0.013, 0.08]);
    }
    for (const s of [-1, 1]) {
      const edge = x + 6.28 * s;
      solids.push({ x: edge, z: -32, y: 1.12, w: 0.124, d: 4.57 });
      k.box(ink, [edge, 0.39, -32], [0.17, 0.12, 9.28]);
      k.box(rim, [edge, 1.12, -32], [0.23, 0.14, 9.49]);
      for (let j = 0; j < 11; j++) {
        const z = -36.5 + j * 0.9;
        k.box(ink, [edge, 0.58, z], [0.147, 1.13, 0.15]);
        if (j % 5 === 0) {
          solids.push({ x: edge, z, y: 2.29, w: 0.26, d: 0.26 });
          k.box(ink, [edge, 0.69, z], [0.36, 1.47, 0.38]);
          k.pipe(rim, [edge, 1.44, z], 0.44, 0.15);
          k.pipe(0xffedb5, [edge, 1.73, z], 0.35, 0.46, true);
          k.part("crown", ink, [edge, 2.14, z], [0.72, 0.37, 0.72]);
        }
      }
    }
  }
  for (const s of [-1, 1]) {
    const x = s * 12,
      z = -32 - s * 3.41;
    for (let j = 0; j < 12; j++)
      k.box(wood, [x + j * 0.38 * s, 0.036, z], [0.36, 0.095, 1.91]);
    for (const u of [x, x + 4.23 * s]) {
      k.pipe(ink, [u, 0.025, z + 0.89 * s], 0.36, 1.21);
      k.pipe(rim, [u, 0.54, z + 0.89 * s], 0.38, 0.12);
    }
  }
  return (time: number) => {
    clock.value = time;
    boats.forEach((boat, i) => {
      const phase = time * 1.67 + i * 2.41;
      boat.position.y = -0.32 + 0.061 * Math.sin(phase);
      boat.rotation.z = 0.038 * Math.cos(phase);
      boat.rotation.x = 0.096 * Math.sin(phase * 0.72);
    });
  };
}
