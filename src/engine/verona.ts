// Adapted STR1 decoding and hub placement from Strada src/motor.js.
// MIT, Copyright (c) 2026 Leonxlnx and Strada contributors. See public/licenses.txt.
import * as T from "three";
import { RoadCar } from "./roadcar";
import { Ride } from "./ride";
import { enamel, strut } from "./paint";

export const veronas = [
  ["Corsa 6S", 0xe9243e],
  ["Falco R", 0xffa51e],
  ["Strale 82", 0x0bbaa9],
] as const;
type Part = { points: DataView; count: number; indices: Uint16Array };
type Level = { body: Part; wheel: Part };
type Model = { spec: Float32Array; near: Level; far: Level };
let library: Model[] = [];
let pending: Promise<void> | undefined;
export function prepareVerona() {
  return (pending ??= fetch("./assets/verona.bin")
    .then(async (r) => {
      if (!r.ok || !r.body) throw Error("Vehicle pack unavailable");
      const bytes = await new Response(
        r.body.pipeThrough(new DecompressionStream("gzip")),
      ).arrayBuffer();
      const view = new DataView(bytes);
      if (view.getUint32(0) !== 0x41425631) throw Error("Invalid Verona pack");
      let offset = 4;
      function group(): Part {
        const count = view.getUint32(offset, true),
          size = view.getUint32(offset + 4, true);
        offset += 8;
        const points = new DataView(bytes, offset, count * 12);
        offset += count * 12;
        const indices = new Uint16Array(bytes, offset, size);
        offset += size * 2;
        return { points, count, indices };
      }
      const level = () => ({ body: group(), wheel: group() });
      const cars = veronas.map(() => {
        const spec = new Float32Array(6);
        for (let i = 0; i < 6; i++)
          spec[i] = view.getFloat32(offset + 4 * i, true);
        offset += 24;
        return { spec, near: level(), far: level() };
      });
      if (offset !== bytes.byteLength) throw Error("Vehicle length mismatch");
      library = cars;
    })
    .catch((error) => {
      pending = undefined;
      throw error;
    }));
}

// Bake the four copies of the shared wheel into one draw. Decoding the car
// here lets the current district own and dispose both levels of detail.
function decode(spec: Float32Array, { body, wheel }: Level) {
  const [offset, radius, frontRadius, rear, front] = spec;
  const total = body.count + 4 * wheel.count;
  const vertices = new Float32Array(total * 3),
    normals = new Int8Array(total * 3);
  const surface = new Uint8Array(total * 2),
    hubs = new Int16Array(total * 4);
  const indices = new Uint16Array(
    body.indices.length + 4 * wheel.indices.length,
  );
  let base = 0,
    start = 0;
  function append(piece: Part, side = 0, z = 0, r = 0) {
    const x = side * offset,
      flip = side || -1,
      ratio = r ? r / radius : 1;
    const v = piece.points;
    for (let i = 0; i < piece.count; i++) {
      const n = base + i,
        p = i * 12;
      vertices[3 * n] = x + (flip * v.getInt16(p, true)) / 12000;
      vertices[3 * n + 1] = r + (ratio * v.getInt16(p + 2, true)) / 12000;
      vertices[3 * n + 2] =
        z + (flip * ratio * v.getInt16(p + 4, true)) / 12000;
      normals[3 * n] = flip * v.getInt8(p + 6);
      normals[3 * n + 1] = v.getInt8(p + 7);
      normals[3 * n + 2] = flip * v.getInt8(p + 8);
      surface[2 * n] = v.getUint8(p + 9);
      surface[2 * n + 1] = v.getUint8(p + 10);
      if (side) {
        hubs[4 * n] = Math.round(x * 12000);
        hubs[4 * n + 1] = Math.round(r * 12000);
        hubs[4 * n + 2] = Math.round(z * 12000);
        hubs[4 * n + 3] = Math.round((rear - front) * 10000);
      }
    }
    for (const i of piece.indices) indices[start++] = base + i;
    base += piece.count;
  }
  append(body);
  for (const s of [-1, 1]) {
    append(wheel, s, -rear, radius);
    append(wheel, s, -front, frontRadius);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.BufferAttribute(vertices, 3));
  geo.setAttribute("normal", new T.BufferAttribute(normals, 3, true));
  geo.setAttribute("part", new T.BufferAttribute(surface, 2));
  geo.setAttribute("hub", new T.BufferAttribute(hubs, 4));
  geo.setIndex(new T.BufferAttribute(indices, 1));
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}
export class Verona extends RoadCar {
  readonly ride: Ride;
  private near?: T.BufferGeometry;
  private far: T.BufferGeometry;
  constructor(readonly model: number) {
    const data = library[model];
    if (!data) throw Error("Prepare Verona before entering a district");
    const far = decode(data.spec, data.far);
    const [name, color] = veronas[model];
    const material = new T.MeshLambertMaterial();
    super(far, material, name, model);
    this.far = far;
    this.ride = new Ride(model, data.spec[3] - data.spec[4]);
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uPass = this.pass;
      shader.uniforms.uMotion = { value: this.motion };
      shader.uniforms.uRide = { value: this.ride.pose };
      shader.uniforms.uBody = { value: new T.Color(color) };
      shader.vertexShader =
        strut +
        shader.vertexShader
          .replace(
            "#include <beginnormal_vertex>",
            `
        #include <beginnormal_vertex>
        mat3 frame=wheelOrBody();
        objectNormal=frame*objectNormal;
        vPart=part;
        vCoach=position;`,
          )
          .replace(
            "#include <begin_vertex>",
            `
        vec3 pivot=hub.y>0.?hub.xyz/12000.:vec3(0.,.42,0.);
        vec3 transformed=pivot+frame*(position-pivot);
        if(hub.y==0.)transformed.y+=uRide.z;`,
          );
      shader.fragmentShader =
        `
        varying vec2 vPart;
        varying vec3 vCoach;
        uniform vec3 uBody;
        uniform float uPass;
        uniform vec4 uMotion;
      ` +
        shader.fragmentShader
          .replace("#include <color_fragment>", enamel)
          .replace(
            "#include <opaque_fragment>",
            "outgoingLight+=glint;\n#include <opaque_fragment>",
          );
    };
  }
  override clearView(camera: T.Camera, driving = false) {
    super.clearView(camera, driving);
    const close =
      driving ||
      camera.position.distanceTo(this.position) <
        (this.geometry === this.far ? 15 : 19);
    if (close && this.visible) {
      const car = library[this.model];
      this.geometry = this.near ??= decode(car.spec, car.near);
    } else this.geometry = this.far;
  }
  override dispose() {
    this.geometry = this.far;
    this.near?.dispose();
    super.dispose();
  }
}
