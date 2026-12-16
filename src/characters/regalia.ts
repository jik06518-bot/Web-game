import * as T from "three";

// Local bind space on the downloaded VRoid rig. The hat follows the skull,
// while the pleated cape deforms from its fixed upper hem.
export class Regalia {
  private fabric = new T.PlaneGeometry(1, 1, 24, 16);
  private pieces: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>[] = [];
  private wind = 0;
  constructor(
    head: T.Object3D,
    neck: T.Object3D,
    private id = 7,
  ) {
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
    if (id === 7) {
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
    }
    const cape = make(neck, this.fabric, 0, 0x523186);
    cape.frustumCulled = false;
    const panel = document.createElement("canvas");
    panel.width = 256;
    panel.height = 512;
    const brush = panel.getContext("2d")!;
    const dye = brush.createLinearGradient(0, 0, 0, 512);
    dye.addColorStop(0, id === 6 ? "#651436" : "#211038");
    dye.addColorStop(
      0.44,
      id === 6 ? "#be1035" : id === 3 ? "#4e2697" : "#6034a6",
    );
    dye.addColorStop(
      1,
      id === 6 ? "#ee3950" : id === 3 ? "#9568ff" : "#7248bf",
    );
    brush.fillStyle = dye;
    brush.fillRect(0, 0, 256, 512);
    brush.strokeStyle = "#ffcc71";
    brush.lineWidth = 6;
    brush.strokeRect(5, 0, 246, 495);
    brush.lineWidth = 2;
    brush.strokeRect(13, 0, 230, 483);
    brush.save();
    brush.translate(128, 191);
    brush.scale(1, 1.44);
    for (const size of [53, 58]) {
      brush.beginPath();
      for (let i = 0; i <= 4; i++)
        brush.lineTo(
          Math.sin((i * Math.PI) / 2) * size,
          Math.cos((i * Math.PI) / 2) * size,
        );
      brush.stroke();
    }
    for (let i = 0; i < 8; i++) {
      brush.rotate(Math.PI / 4);
      brush.fillStyle = i % 2 ? "#fff5cc" : "#ffb340";
      brush.beginPath();
      brush.moveTo(-11, 0);
      brush.lineTo(0, i % 2 ? 45 : 25);
      brush.lineTo(11, 0);
      brush.fill();
      brush.fillRect(-2, 61, 4, 6);
    }
    brush.fillStyle = "#331945";
    brush.fillRect(-6, -6, 12, 12);
    brush.restore();
    for (let x = 16; x <= 240; x += 32) {
      brush.beginPath();
      brush.moveTo(x - 12, 480);
      brush.lineTo(x, 448);
      brush.lineTo(x + 12, 480);
      brush.stroke();
    }
    cape.material.map = new T.CanvasTexture(panel);
    cape.material.map.colorSpace = T.SRGBColorSpace;
    cape.material.map.anisotropy = 4;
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
          u * ((this.id === 6 ? 0.199 : 0.135) + 0.224 * h) +
            h * 0.056 * Math.sin(3 * t - h * 6),
          -0.02 -
            h *
              ((this.id === 3 ? 0.89 : this.id === 6 ? 1.14 : 0.99) -
                0.59 * this.wind -
                0.14 * u * u -
                (this.id === 3 ? 0.1 * Math.cos(8 * u) : 0)) +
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
      m.material.map?.dispose();
      m.material.dispose();
    }
  }
}
