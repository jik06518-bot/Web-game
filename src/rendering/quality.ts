import type { WebGLRenderer, PerspectiveCamera } from "three";
import { cfg } from "../save/profile";
export class Quality {
  ratio = 1;
  frames = 0;
  elapsed = 0;
  constructor(
    public renderer: WebGLRenderer,
    public cam: PerspectiveCamera,
  ) {}
  resize = () => {
    const cap = matchMedia("(pointer:coarse)").matches ? 1 : 1.35;
    this.ratio = Math.min(
      devicePixelRatio,
      [0.55, 0.72, 0.92, 1.35, 2, cap][cfg.quality],
    );
    this.cam.aspect = innerWidth / innerHeight;
    this.cam.updateProjectionMatrix();
    this.apply();
  };
  apply() {
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.setSize(innerWidth, innerHeight, false);
  }
  monitor(dt: number) {
    if (cfg.quality !== 5) return;
    this.frames++;
    this.elapsed += dt;
    if (this.elapsed < 2) return;
    const fps = this.frames / this.elapsed;
    const next = Math.max(
      0.54,
      Math.min(
        devicePixelRatio,
        matchMedia("(pointer:coarse)").matches ? 1 : 1.35,
        this.ratio + (fps < 30 ? -0.15 : fps > 56 ? 0.05 : 0),
      ),
    );
    if (this.ratio !== next) {
      this.ratio = next;
      this.apply();
    }
    this.frames = this.elapsed = 0;
  }
}
