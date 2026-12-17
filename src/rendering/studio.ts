import { isHumanoid } from "../config/catalog";
import * as T from "three";

export class Studio extends T.Scene {
  camera = new T.PerspectiveCamera(36, 1, 0.05, 30);
  back = new T.CanvasTexture(document.createElement("canvas"));
  full = false;
  hat = 0;
  angle = 0;
  actionFrame = 0;
  followAction(id: number, active: boolean, dt: number) {
    const target = active ? 1 : 0;
    if (this.actionFrame === target) return;
    this.actionFrame = T.MathUtils.damp(
      this.actionFrame,
      target,
      active ? 15 : 8,
      dt,
    );
    if (Math.abs(this.actionFrame - target) < 0.001) this.actionFrame = target;
    this.compose(id);
  }
  constructor() {
    super();
    this.back.colorSpace = T.SRGBColorSpace;
    this.background = this.back;
    this.add(new T.HemisphereLight(0xfff4de, 0x697abf, 2.1));
    const key = new T.DirectionalLight(0xffdea6, 2.4);
    key.position.set(3, 5, 4);
    this.add(key);
  }
  bind(canvas: HTMLCanvasElement, visible: () => boolean) {
    let x = 0;
    canvas.addEventListener("pointerdown", (e) => {
      if (!visible() || !e.isPrimary) return;
      x = e.clientX;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!visible() || !e.isPrimary || !canvas.hasPointerCapture(e.pointerId))
        return;
      this.angle += ((e.clientX - x) * Math.PI * 2) / innerHeight;
      x = e.clientX;
    });
  }
  frame(id: number) {
    const cam = this.camera,
      aspect = (cam.aspect = innerWidth / innerHeight),
      narrow = aspect <= 1;
    const c = this.back.image as HTMLCanvasElement;
    // The WebGL texture storage is immutable. Drop the old allocation when
    // changing the bitmap's aspect ratio (e.g. rotating a handset).
    const width = Math.min(4096, Math.round(1024 * aspect));
    if (c.width !== width) this.back.dispose();
    c.height = 1024;
    c.width = width;
    const ctx = c.getContext("2d")!;
    const px = c.width * (narrow ? 0.5 : 0.726),
      py = narrow ? 255 : 440;
    const style = id % 3;
    const gradient = ctx.createRadialGradient(px, py, 0, px, py, 860);
    gradient.addColorStop(0, ["#fff7ae", "#ffd5aa", "#c5fffa"][style]);
    gradient.addColorStop(0.39, ["#53c5df", "#e86265", "#46acda"][style]);
    gradient.addColorStop(0.83, ["#144483", "#521e54", "#332678"][style]);
    gradient.addColorStop(1, "#07122c");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.save();
    ctx.translate(px, py);
    if (narrow) ctx.scale(0.68, 0.68);
    // Radial compass, two foil arcs and offset print dots.
    for (let i = 0; i < 80; i++) {
      ctx.rotate(Math.PI / 40);
      ctx.fillStyle = i % 5 ? "#fff6" : "#fffc";
      ctx.fillRect(355, 0, i % 5 ? 7 : 24, i % 5 ? 1 : 4);
    }
    for (const r of [306, 316, 389, 395, 489]) {
      ctx.beginPath();
      ctx.arc(0, 0, r, -0.94, r === 389 ? 2.54 : 6);
      ctx.strokeStyle = r === 389 ? "#fff9c1" : "#ffffff83";
      ctx.lineWidth = r === 389 ? 6 : r === 316 ? 3 : 1;
      ctx.stroke();
    }
    ctx.rotate(-0.27);
    for (let i = 0; i < 34; i++) {
      const sign = i % 2 ? 1 : -1;
      ctx.fillStyle = i % 8 ? "#fbffff33" : "#ffedaaaf";
      ctx.beginPath();
      const y = ((i * 89) % 900) - 450;
      ctx.moveTo(970 * sign, y);
      ctx.lineTo((209 + ((i * 61) % 290)) * sign, y * 1.12);
      ctx.lineTo(970 * sign, y + 4 + ((i * 67) % 37));
      ctx.fill();
    }
    for (let j = 0; j < 68; j++)
      for (let i = 0; i < 50; i++) {
        const x = j * 16 - 430,
          y = i * 16 - 370;
        const r = Math.min(3, (Math.hypot(x, y) - 348) * 0.025);
        if (r < 0.1) continue;
        ctx.fillStyle = "#ffffff39";
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    ctx.restore();
    for (let i = 0; i < 48; i++) {
      const x = (i * 197) % c.width,
        y = (i * 337) % 1024,
        w = 4 + (i % 12);
      ctx.fillStyle = "#fffbe9d1";
      ctx.beginPath();
      for (let n = 0; n < 8; n++) {
        const l = n % 2 ? w * 0.21 : w;
        ctx.lineTo(
          x + Math.cos((n * Math.PI) / 4) * l * 0.66,
          y + Math.sin((n * Math.PI) / 4) * l,
        );
      }
      ctx.fill();
    }
    this.back.needsUpdate = true;
    this.compose(id);
  }
  compose(id: number) {
    const cam = this.camera,
      narrow = cam.aspect <= 1;
    const focus = this.full ? this.actionFrame : 0;
    const close = isHumanoid(id),
      tall = this.hat === 3,
      height = this.full
        ? (tall ? 1.26 : 1.1) + 0.21 * focus
        : close
          ? tall
            ? 1.86
            : id === 7
              ? 1.74
              : 1.65
          : 1.53;
    const radius = this.full
      ? tall
        ? 4.86
        : [3, 4, 5, 6].includes(id)
          ? 4.64
          : 3.95
      : close
        ? tall
          ? 2.45
          : this.hat === 7 || id === 7
            ? 1.95
            : 1.63
        : 2.99;
    cam.position.set(
      0,
      height + 0.11,
      (radius + 0.86 * focus) * (narrow ? 2.08 : 1),
    );
    cam.lookAt(0, height, 0);
    cam.setViewOffset(
      innerWidth,
      innerHeight,
      narrow ? 0 : -innerWidth * 0.226,
      narrow ? innerHeight * 0.25 : 0,
      innerWidth,
      innerHeight,
    );
    cam.updateProjectionMatrix();
  }
}
