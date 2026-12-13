import * as T from "three";

export class Studio extends T.Scene {
  camera = new T.PerspectiveCamera(36, 1, 0.05, 30);
  back = new T.CanvasTexture(document.createElement("canvas"));
  constructor() {
    super();
    this.back.colorSpace = T.SRGBColorSpace;
    this.background = this.back;
    this.add(new T.HemisphereLight(0xfff4de, 0x697abf, 2.1));
    const key = new T.DirectionalLight(0xffdea6, 2.4);
    key.position.set(3, 5, 4);
    this.add(key);
  }
  frame(id: number) {
    const full = id >= 3;
    id %= 3;
    const cam = this.camera,
      aspect = (cam.aspect = innerWidth / innerHeight);
    const c = this.back.image as HTMLCanvasElement;
    c.height = 1024;
    c.width = Math.round(1024 * aspect);
    const ctx = c.getContext("2d")!;
    const px = c.width * (aspect < 1 ? 0.5 : 0.704),
      py = aspect < 1 ? 277 : 440;
    const gradient = ctx.createRadialGradient(px, py, 0, px, py, 950);
    gradient.addColorStop(0, ["#f6ce64", "#fd9b69", "#80f0ec"][id]);
    gradient.addColorStop(0.64, ["#27609b", "#6c2547", "#483f94"][id]);
    gradient.addColorStop(1, "#080e28");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = "#ffffff62";
    for (const r of [318, 328, 442]) {
      ctx.beginPath();
      ctx.arc(px, py, r, 0, 7);
      ctx.lineWidth = r === 328 ? 4 : 1;
      ctx.stroke();
    }
    for (let i = 0; i < 120; i++) {
      const x = (i * 787) % c.width,
        y = (i * 337) % 1024;
      ctx.fillStyle = "#fffbcd90";
      ctx.fillRect(x, y, 2 + (i % 4), 2 + (i % 4));
    }
    ctx.fillStyle = "#07132b99";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(c.width * 0.49, 0);
    ctx.lineTo(c.width * 0.31, 1024);
    ctx.lineTo(0, 1024);
    ctx.fill();
    this.back.needsUpdate = true;
    cam.position.set(0, 1.52, aspect < 1 ? 3.48 : full ? 3.92 : 2.34);
    cam.lookAt(0, aspect < 1 ? 1.09 : full ? 1.09 : 1.324, 0);
    cam.setViewOffset(
      innerWidth,
      innerHeight,
      aspect < 1 ? 0 : -innerWidth * 0.204,
      0,
      innerWidth,
      innerHeight,
    );
    cam.updateProjectionMatrix();
  }
}
