import * as T from "three";

// Local bind space on the downloaded VRoid rig. The hat follows the skull,
// while the pleated cape deforms from its fixed upper hem.
export class Regalia {
  private fabric = new T.PlaneGeometry(1, 1, 24, 16);
  private pieces: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>[] = [];
  private wind = 0;
  constructor(head: T.Object3D, neck: T.Object3D) {
    const make = (
      parent: T.Object3D,
      g: T.BufferGeometry,
      y: number,
      color: number,
    ) => {
      const mesh = new T.Mesh(
        g,
        new T.MeshStandardMaterial({
          color,
          side: T.DoubleSide,
          roughness: 0.65,
        }),
      );
      mesh.position.y = y;
      mesh.castShadow = true;
      parent.add(mesh);
      this.pieces.push(mesh);
      return mesh;
    };
    const hat = new T.Group();
    head.add(hat);
    hat.rotation.set(0.08, 0, -0.12);
    const drum = (top: number, bottom: number, h: number) =>
      new T.CylinderGeometry(top, bottom, h, 32);
    make(hat, drum(0.203, 0.208, 0.012), 0.166, 0x231733);
    make(hat, drum(0.209, 0.209, 0.004), 0.163, 0xffcb72);
    make(hat, drum(0.11, 0.128, 0.112), 0.224, 0x231733);
    make(hat, drum(0.128, 0.131, 0.035), 0.193, 0x8155d4);
    make(hat, new T.OctahedronGeometry(0.029), 0.194, 0xffd078).position.z =
      -0.131;
    const cape = make(neck, this.fabric, 0, 0x523186);
    cape.frustumCulled = false;
    const colors = [];
    for (let i = 0; i < 17; i++)
      for (let j = 0; j < 25; j++) {
        const trim = i === 15 || j === 0 || j === 24;
        colors.push(
          ...new T.Color(
            trim ? 0xffcc66 : i < 4 ? 0x32244d : 0x6034a6,
          ).toArray(),
        );
      }
    this.fabric.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    cape.material.vertexColors = true;
    cape.material.color.set(0xffffff);
  }
  update(t: number, dt: number, speed: number) {
    this.wind = T.MathUtils.damp(this.wind, Math.min(1, speed / 12), 7, dt);
    const p = this.fabric.getAttribute("position");
    for (let i = 0; i <= 16; i++)
      for (let j = 0; j <= 24; j++) {
        const h = i / 16,
          u = j / 12 - 1;
        p.setXYZ(
          i * 25 + j,
          u * (0.135 + 0.224 * h) + h * 0.056 * Math.sin(3 * t - h * 6),
          -0.02 -
            h * (0.99 - 0.59 * this.wind - 0.14 * u * u) +
            0.04 * h * Math.sin(u * 3 + t * 4),
          0.077 +
            0.16 * Math.min(1, h * 4) +
            h * (0.15 + 0.81 * this.wind) +
            0.024 * Math.sin(14 * u - h * 3) +
            0.048 * h * Math.cos(4 * t - h * 7),
        );
      }
    p.needsUpdate = true;
    this.fabric.computeVertexNormals();
  }
  dispose() {
    for (const m of this.pieces) {
      m.geometry.dispose();
      m.material.dispose();
    }
  }
}
