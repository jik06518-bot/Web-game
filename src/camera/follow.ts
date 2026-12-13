import * as T from "three";
import { blocked, floor } from "../physics/map";
import { cfg } from "../save/profile";
import type { Fighter } from "../characters/fighter";
export class Follow {
  cam = new T.PerspectiveCamera(54, 1, 0.05, 580);
  yaw = 0;
  pitch = 0.21;
  locked = true;
  shake = 0;
  update(a: Fighter, b: Fighter | null, dt: number) {
    const cam = this.cam,
      focus = a.p.clone();
    focus.y += 1.36;
    const d = b ? a.p.distanceTo(b.p) : 99;
    const lock = this.locked && b && !b.dead && d < 45;
    if (lock) {
      const angle =
        Math.atan2(a.p.x - b.p.x, a.p.z - b.p.z) +
        (innerWidth < innerHeight ? 0.3 : Math.min(1.15, 0.22 + 2.6 / d));
      this.yaw +=
        Math.atan2(Math.sin(angle - this.yaw), Math.cos(angle - this.yaw)) *
        (1 - Math.exp(-dt * 6));
      focus.lerp(
        b.p.clone().add(new T.Vector3(0, 1, 0)),
        Math.min(0.46, 1.81 / d),
      );
    }
    const boost = a.v.length() > 14;
    const zoom = a.action === "burst" || a.action === "form";
    const distance =
      (innerWidth < innerHeight ? 7 : 6.25) +
      (boost ? 1.55 : 0) -
      (zoom ? 0.6 : 0);
    const pitch = T.MathUtils.clamp(
      this.pitch + (lock ? Math.atan2(a.p.y - b.p.y, d) * 0.78 : 0),
      -0.76,
      1.14,
    );
    const ray = new T.Vector3(
      Math.sin(this.yaw) * Math.cos(pitch),
      Math.sin(pitch),
      Math.cos(this.yaw) * Math.cos(pitch),
    );
    const dest = focus.clone();
    for (let n = 0.25; n <= distance; n += 0.25) {
      const test = focus.clone().addScaledVector(ray, n);
      if (blocked(test)) break;
      dest.copy(test);
    }
    dest.y = Math.max(dest.y, floor(dest.x, dest.z, a.p.y) + 0.4);
    cam.position.lerp(dest, 1 - Math.exp(-dt * 17));
    this.shake = Math.max(0, this.shake - dt * 1.6);
    cam.position.x += this.shake * (Math.random() - 0.5) * cfg.shake * 0.02;
    cam.position.y += this.shake * (Math.random() - 0.5) * cfg.shake * 0.02;
    cam.lookAt(focus);
    cam.fov +=
      ((boost ? 71 : zoom ? 42 : 54) - cam.fov) * (1 - Math.exp(-dt * 8));
    cam.updateProjectionMatrix();
  }
}
