import { fabrics } from "../save/appearance";
import * as T from "three";
import type { Fighter } from "./fighter";

// Folds and the two bias-cut ends share one dynamic mesh. Everything is in
// the neck's local bind frame (-Z forward), so dashes never detach the cloth.
export class Mantle {
  mesh: T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>;
  points: T.Float32BufferAttribute;
  flow = 0;
  constructor(
    private actor: Fighter,
    anchor: T.Object3D,
  ) {
    const id = actor.id >= 7 ? actor.id - 4 : actor.id;
    const palette = [
      [0x992d10, 0xe76b05, 0xffac05, 0xffd21c, 0xfff0a2],
      [0x680c35, 0xbd1232, 0xf43131, 0xff6441, 0xffc376],
      [0x173376, 0x126bbe, 0x00bcd9, 0x2bf7f4, 0xecfff5],
      [0x114061, 0x147970, 0x10be9a, 0x47f8b2, 0xe2ffda],
      [0x114061, 0x147970, 0x10be9a, 0x47f8b2, 0xe2ffda],
      [0x782045, 0xb93140, 0xff7143, 0xffb477, 0xffefbf],
    ][id].map((c) => new T.Color(c));
    const dye = fabrics[actor.look.coat] || (actor.id === 4 ? 0x38d6ff : 0);
    if (dye)
      for (let k = 0; k < palette.length; k++)
        palette[k]
          .set(dye)
          .multiplyScalar([0.12, 0.34, 0.68, 1, 1][k])
          .lerp(new T.Color(0xffffff), k === 4 ? 0.57 : 0);
    const pos: number[] = [],
      colors: number[] = [],
      indices: number[] = [];
    const grid = (
      rows: number,
      cols: number,
      vertex: (r: number, c: number) => number[],
    ) => {
      const start = pos.length / 3;
      for (let r = 0; r <= rows; r++)
        for (let c = 0; c <= cols; c++) {
          const [x, y, z, shade] = vertex(r, c);
          pos.push(x, y, z);
          colors.push(...palette[shade].toArray());
          const i = start + r * (cols + 1) + c;
          if (r && c)
            indices.push(i - cols - 2, i - 1, i, i - cols - 2, i, i - cols - 1);
        }
    };
    // Two overlapping wraps, tucked in front, with an asymmetrical folded hem.
    grid(7, 32, (i, j) => {
      const theta = (j * Math.PI) / 16,
        front = (1 + Math.cos(theta)) * 0.5;
      const r = [0.083, 0.148, 0.154, 0.132, 0.146, 0.126, 0.112, 0.053][i];
      const y = [-0.075, -0.061, -0.036, -0.007, 0.001, 0.038, 0.06, 0.044][i];
      return [
        Math.sin(theta) * r,
        y +
          0.019 * Math.sin(theta + i * 0.32) -
          Math.pow(front, 4) * (0.113 - 0.011 * i),
        -Math.cos(theta) * r * 0.9,
        [0, 1, 3, 1, 2, 3, 4, 1][i],
      ];
    });
    for (let k = 0; k < 2; k++)
      grid(24, 5, (i, j) => [
        0,
        0,
        0,
        i === 20 || i === 22 ? 4 : [1, 3, 2, 2, 3, 4][j],
      ]);
    const geo = new T.BufferGeometry();
    this.points = new T.Float32BufferAttribute(pos, 3).setUsage(
      T.DynamicDrawUsage,
    );
    geo.setAttribute("position", this.points);
    geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    geo.setIndex(indices);
    const mat = new T.MeshBasicMaterial({
      vertexColors: true,
      side: T.DoubleSide,
    });
    this.mesh = new T.Mesh(geo, mat);
    this.mesh.frustumCulled = false;
    this.mesh.scale.setScalar(id === 0 ? 1 : 0.86);
    anchor.add(this.mesh);
  }
  update(time: number, dt: number) {
    const a = this.actor;
    this.flow = T.MathUtils.damp(
      this.flow,
      Math.min(1, a.v.length() * 0.065 + (a.flight ? 0.3 : 0)),
      7,
      dt,
    );
    const f = this.flow;
    // At walking speed the scarf hangs behind the shoulders. Let the
    // tails stream out only as the runner builds speed.
    const hang =
      a.movement.relaxed *
      (1 - T.MathUtils.smoothstep(a.movement.speed, 2.1, 10));
    let index = 8 * 33;
    for (let k = 0; k < 2; k++) {
      const len = k ? 0.67 : 1.04;
      for (let i = 0; i <= 24; i++)
        for (let j = 0; j <= 5; j++) {
          const v = [-0.5, -0.43, -0.3, 0.14, 0.45, 0.5][j];
          const u = (i - v * 2 * (i / 24) ** 4) / 24;
          const t = u * len;
          const wave = Math.sin(7.5 * t - time * (3 + f * 6) + k);
          const width = (k ? 0.102 : 0.164) * (1 - 0.32 * u);
          this.points.setXYZ(
            index++,
            -0.065 -
              t *
                (1 - 0.76 * hang) *
                ((k ? 0.63 : 0.94) -
                  f * 0.37 +
                  0.09 * Math.sin(time * 2.7 - t * 6)) +
              v * 0.045,
            0.01 +
              t * ((k ? -0.6 : -0.32) + 0.23 * f - hang * (k ? 0.32 : 0.58)) +
              (0.028 + 0.066 * t) * wave * (1 - 0.64 * hang) +
              v * width,
            0.103 +
              t * (0.48 + 0.88 * f - 0.21 * hang) +
              0.025 * Math.cos(8 * t - time * 4) +
              width * (0.23 * Math.abs(v) + v * wave * 0.65),
          );
        }
    }
    this.points.needsUpdate = true;
  }
  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
