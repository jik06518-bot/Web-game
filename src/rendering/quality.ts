import type { WebGLRenderer, PerspectiveCamera } from "three";
import { cfg } from "../save/profile.ts";

export function pixelBudget(
  width: number,
  height: number,
  dpr: number,
  touch: boolean,
  preset: number,
  studio = false,
) {
  // Budget the drawing buffer in pixels. A short landscape viewport can use
  // its physical resolution without asking a 4K monitor for supersampling.
  const budget = [0.65, 1, 1.6, 2.7, 5, touch ? 1.65 : 2.8][preset];
  const target = [
    0.72,
    0.9,
    1.2,
    1.65,
    2.25,
    Math.max(studio ? 1.6 : 1.25, Math.min(2, dpr)),
  ][preset];
  return Math.min(target, Math.sqrt((budget * 1e6) / (width * height)));
}
export class Quality {
  ratio = 1;
  limit = 1;
  frames = 0;
  elapsed = 0;
  warmup = 0;
  renderer: WebGLRenderer;
  cam: PerspectiveCamera;
  constructor(renderer: WebGLRenderer, cam: PerspectiveCamera) {
    this.renderer = renderer;
    this.cam = cam;
  }
  resize = (studio = false) => {
    this.ratio = this.limit = pixelBudget(
      innerWidth,
      innerHeight,
      devicePixelRatio,
      matchMedia("(pointer:coarse)").matches,
      cfg.quality,
      studio,
    );
    this.frames = this.elapsed = 0;
    this.warmup = 2;
    this.cam.aspect = innerWidth / innerHeight;
    this.cam.updateProjectionMatrix();
    this.apply();
  };
  apply() {
    this.renderer.setDrawingBufferSize(innerWidth, innerHeight, this.ratio);
  }
  monitor(dt: number) {
    if (cfg.quality !== 5 || dt <= 0) return;
    if (this.warmup > 0) {
      this.warmup -= Math.min(0.1, dt);
      return;
    }
    this.frames++;
    this.elapsed += dt;
    if (this.elapsed < 2.5) return;
    const fps = this.frames / this.elapsed;
    const next = Math.min(
      this.limit,
      Math.max(
        Math.min(1, this.limit * 0.8),
        this.ratio + (fps < 30 ? -0.125 : fps > 56 ? 0.0625 : 0),
      ),
    );
    if (this.ratio !== next) {
      this.ratio = next;
      this.apply();
    }
    this.frames = this.elapsed = 0;
  }
}
