import * as T from "three";

export const tau = Math.PI * 2;
export type Point = [number, number, number];
export function sequence(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

export function painted(
  w: number,
  h: number,
  draw: (c: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d")!);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

type Shape = "box" | "pipe" | "crown" | "ring" | "bud" | "shade";
const shapes: Record<Shape, () => T.BufferGeometry> = {
  box: () => new T.BoxGeometry(),
  pipe: () => new T.CylinderGeometry(0.5, 0.5, 1, 10),
  crown: () => new T.CylinderGeometry(0.024, 0.56, 1, 8),
  ring: () => new T.TorusGeometry(0.5, 0.036, 6, 40),
  bud: () => new T.IcosahedronGeometry(0.56, 0),
  shade: () => new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
};
type Batch = {
  shape: Shape;
  lit: boolean;
  placements: [T.Matrix4, number][];
};

/** Build the district once. Batches share draw calls across colours, including the scaffolding. */
export class Scenery {
  private batches = new Map<string, Batch>();
  private pose = new T.Object3D();
  private up = new T.Vector3(0, 1, 0);
  private dir = new T.Vector3();

  private record(shape: Shape, color: number, lit: boolean) {
    const key = shape + Number(lit);
    if (!this.batches.has(key))
      this.batches.set(key, { shape, lit, placements: [] });
    this.pose.updateMatrix();
    this.batches.get(key)!.placements.push([this.pose.matrix.clone(), color]);
  }

  part(
    shape: Shape,
    color: number,
    at: Point,
    size: Point,
    yaw = 0,
    tilt = 0,
    roll = 0,
    lit = false,
  ) {
    this.pose.position.set(...at);
    this.pose.rotation.set(tilt, yaw, roll, "YXZ");
    this.pose.scale.set(...size);
    this.record(shape, color, lit);
  }
  box(color: number, at: Point, size: Point, yaw = 0, lit = false) {
    this.part("box", color, at, size, yaw, 0, 0, lit);
  }
  pipe(
    color: number,
    at: Point,
    diameter: number,
    height: number,
    lit = false,
  ) {
    this.part("pipe", color, at, [diameter, height, diameter], 0, 0, 0, lit);
  }
  beam(
    color: number,
    from: Point,
    to: Point,
    width: number,
    round = false,
    lit = false,
  ) {
    const delta = this.dir.set(
      to[0] - from[0],
      to[1] - from[1],
      to[2] - from[2],
    );
    const length = delta.length();
    if (length < 0.001) return;
    this.pose.position.set(...from).addScaledVector(delta, 0.5);
    this.pose.quaternion.setFromUnitVectors(this.up, delta.normalize());
    this.pose.scale.set(width, length + 0.005, width);
    this.record(round ? "pipe" : "box", color, lit);
  }
  cable(
    from: Point,
    to: Point,
    dip: number,
    thickness = 0.042,
    color = 0x1b243d,
  ) {
    let previous = from;
    for (let j = 1; j <= 10; j++) {
      const t = j / 10,
        p: Point = [
          from[0] * (1 - t) + to[0] * t,
          from[1] * (1 - t) + to[1] * t - 4 * dip * t * (1 - t),
          from[2] * (1 - t) + to[2] * t,
        ];
      this.beam(color, previous, p, thickness);
      previous = p;
    }
  }
  shade(x: number, z: number, w: number, d: number, y = 0.045, yaw = 0) {
    this.part("shade", 0x130e3a, [x, y, z], [w, 1, d], yaw);
  }
  flush(parent: T.Object3D) {
    const def = new T.MeshLambertMaterial();
    const lit = new T.MeshBasicMaterial();
    const geometry = new Map<Shape, T.BufferGeometry>();
    for (const batch of this.batches.values()) {
      const { shape, placements } = batch;
      if (!geometry.has(shape)) geometry.set(shape, shapes[shape]());
      let material: T.Material = batch.lit ? lit : def;
      if (shape === "shade") {
        const map = painted(96, 96, (c) => {
          const grad = c.createRadialGradient(48, 48, 0, 48, 48, 48);
          grad.addColorStop(0, "#ffffffba");
          grad.addColorStop(0.52, "#ffffff74");
          grad.addColorStop(1, "#ffffff00");
          c.fillStyle = grad;
          c.fillRect(0, 0, 96, 96);
        });
        material = new T.MeshBasicMaterial({
          map,
          transparent: true,
          depthWrite: false,
          opacity: 0.62,
        });
      }
      const mesh = new T.InstancedMesh(
        geometry.get(shape)!,
        material,
        placements.length,
      );
      mesh.receiveShadow = material === def;
      mesh.castShadow =
        material === def &&
        (shape === "box" || shape === "pipe" || shape === "bud");
      placements.forEach(([matrix, color], i) => {
        mesh.setMatrixAt(i, matrix);
        mesh.setColorAt(i, new T.Color(color));
      });
      parent.add(mesh);
    }
    this.batches.clear();
  }
}

export type Tile = readonly [x: number, y: number, w: number, h: number];

/** Different shop signs, windows and posters share a single atlas and a single indexed surface. */
export class Panels {
  private positions: number[] = [];
  private uvs: number[] = [];
  private indices: number[] = [];
  private colors: number[] = [];
  map: T.CanvasTexture;
  constructor(draw: ((c: CanvasRenderingContext2D) => void) | T.CanvasTexture) {
    this.map =
      draw instanceof T.CanvasTexture ? draw : painted(2048, 1024, draw);
  }
  place(
    tile: Tile,
    [x, y, z]: Point,
    w: number,
    h: number,
    yaw = 0,
    tint = 0xffffff,
  ) {
    const start = this.positions.length / 3;
    const a = Math.cos(yaw) * w * 0.5,
      b = Math.sin(yaw) * w * 0.5;
    const [left, top, width, height] = tile,
      c = new T.Color(tint);
    for (const [i, j] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      this.positions.push(x + i * a, y + j * h * 0.5, z - i * b);
      this.uvs.push(
        (left + (i === -1 ? 2 : width - 2)) / 2048,
        1 - (top + (j === 1 ? 2 : height - 2)) / 1024,
      );
      this.colors.push(c.r, c.g, c.b);
    }
    this.indices.push(start, start + 1, start + 2, start, start + 2, start + 3);
  }
  flush(parent: T.Object3D) {
    const geometry = new T.BufferGeometry();
    geometry.setAttribute(
      "position",
      new T.Float32BufferAttribute(this.positions, 3),
    );
    geometry.setAttribute("uv", new T.Float32BufferAttribute(this.uvs, 2));
    geometry.setAttribute(
      "color",
      new T.Float32BufferAttribute(this.colors, 3),
    );
    geometry.setIndex(this.indices);
    const material = new T.MeshBasicMaterial({
      map: this.map,
      vertexColors: true,
    });
    parent.add(new T.Mesh(geometry, material));
  }
}

/** A bilingual enamel plate. The Persian inscription is the primary local name. */
export function enamel(
  c: CanvasRenderingContext2D,
  [x, y, w, h]: Tile,
  fa: string,
  en: string,
  bg: string,
  fg = "#fff4d2",
  accent = "#ffb849",
) {
  c.save();
  c.translate(x, y);
  c.scale(w / 512, h / 160);
  c.fillStyle = bg;
  c.fillRect(0, 0, 512, 160);
  c.lineWidth = 4;
  c.strokeStyle = accent;
  c.strokeRect(8, 8, 496, 144);
  c.fillStyle = accent;
  for (const i of [22, 490])
    for (const j of [22, 138]) {
      c.beginPath();
      c.arc(i, j, 4, 0, tau);
      c.fill();
    }
  c.textAlign = "center";
  c.fillStyle = fg;
  c.direction = "rtl";
  c.font = '900 75px "Vazirmatn Variable",sans-serif';
  c.fillText(fa, 256, 89, 433);
  c.fillStyle = accent;
  c.direction = "ltr";
  c.font = '700 35px "Barlow Condensed",sans-serif';
  c.fillText(en, 256, 133, 435);
  c.restore();
}
