import * as T from "three";
import { occluded, floor } from "../physics/map.ts";
import { cfg } from "../save/profile.ts";
import type { Fighter } from "../characters/fighter";
export class Follow {
  cam = new T.PerspectiveCamera(49, 1, 0.05, 580);
  touch = globalThis.matchMedia?.("(pointer: coarse)").matches ?? false;
  driving = false;
  orbit = 0;
  duel = false;
  yaw = 0;
  pitch = 0.13;
  locked = true;
  shake = 0;
  manual = 0;
  travelYaw = 0;
  moving = false;
  steer(x: number, y: number) {
    if (this.duel && this.locked) {
      this.orbit = T.MathUtils.clamp(
        this.orbit - (x * cfg.sensitivity) / 100,
        -2.5,
        2.5,
      );
      this.pitch = T.MathUtils.clamp(
        this.pitch + (y * cfg.sensitivity) / 100,
        -0.5,
        0.9,
      );
      this.manual = 1.6;
      return;
    }
    this.locked = false;
    this.manual = cfg.view === 2 ? 0.55 : 2.4;
    this.yaw -= (x * cfg.sensitivity) / 100;
    this.travelYaw = this.yaw;
    this.pitch = T.MathUtils.clamp(
      this.pitch + (y * cfg.sensitivity) / 100,
      -0.61,
      0.99,
    );
  }
  // Keep the stick's reference stable during auto-follow to avoid circular steering.
  movementYaw(moving: boolean) {
    if (!this.moving || this.manual > 0 || cfg.view === 0)
      this.travelYaw = this.yaw;
    this.moving = moving;
    return this.travelYaw;
  }
  previous = new T.Vector3();
  focus = new T.Vector3();
  update(a: Fighter, b: Fighter | null, dt: number) {
    const cam = this.cam,
      portrait = cam.aspect < 1;
    const d = b ? a.p.distanceTo(b.p) : 99;
    const lock = this.locked && b && !b.dead && d > 0.001 && d < 45;
    this.duel = !!lock;
    if (!this.manual) this.orbit = T.MathUtils.damp(this.orbit, 0, 3.8, dt);
    if (dt >= 1) {
      this.orbit = 0;
      this.manual = 0;
      this.moving = false;
    }
    this.manual = Math.max(0, this.manual - dt);
    if (
      !lock &&
      !a.wall &&
      (this.driving || cfg.view) &&
      !this.manual &&
      a.root &&
      (this.driving || cfg.view === 2 || this.moving)
    ) {
      const gaze =
        a.root.rotation.y +
        Math.PI +
        (this.driving ? 0 : (a.bones.Head?.rotation.y ?? 0) * 0.35);
      const diff = gaze - this.yaw;
      this.yaw +=
        Math.atan2(Math.sin(diff), Math.cos(diff)) *
        (1 - Math.exp(-dt * (this.driving || cfg.view === 2 ? 8 : 3.3)));
    }
    const boost = T.MathUtils.smoothstep(a.v.length(), 11, 26);
    const zoom = a.action === "burst" || a.action === "form";
    const aim = a.p.clone();
    aim.y += 1.42;
    if (lock) {
      const angle =
        Math.atan2(a.p.x - b.p.x, a.p.z - b.p.z) +
        this.orbit +
        Math.min(portrait ? 0.62 : 1.24, (portrait ? 0.08 : 0.27) + 2.38 / d);
      this.yaw +=
        Math.atan2(Math.sin(angle - this.yaw), Math.cos(angle - this.yaw)) *
        (1 - Math.exp(-dt * 7));
      aim.lerp(
        b.p.clone().add(new T.Vector3(0, 1.27, 0)),
        Math.min(0.5, Math.max(1.95 / d, Math.abs(this.orbit) * 0.38)),
      );
    } else if (this.driving) aim.y += 0.32;
    else if (!portrait) {
      const shift = 0.78 * (1 - boost * 0.65);
      aim.x += Math.cos(this.yaw) * shift;
      aim.z -= Math.sin(this.yaw) * shift;
    }
    if (occluded(aim)) {
      aim.x = a.p.x;
      aim.z = a.p.z;
      if (occluded(aim)) aim.y += 0.49;
    }
    // Smooth framing independently of translation so a fast dash doesn't
    // leave the camera behind or make it pass through the player.
    const delta = a.p.clone().sub(this.previous);
    if (dt >= 1) this.focus.copy(aim);
    else {
      this.focus.add(delta).lerp(aim, 1 - Math.exp(-dt * 12));
      cam.position.add(delta);
    }
    this.previous.copy(a.p);
    const focus = this.focus;
    const pitch = T.MathUtils.clamp(
      this.pitch + (lock ? Math.atan2(a.p.y - b.p.y, d) * 0.78 : 0),
      -0.76,
      1.14,
    );
    const framing = lock
      ? Math.max(
          0.4,
          Math.min(1.62, d * 0.25),
          (d *
            Math.min(0.5, Math.abs(this.orbit) * 0.38) *
            Math.abs(Math.sin(this.orbit + 0.58))) /
            (Math.min(1, cam.aspect) * Math.tan((cfg.fov * Math.PI) / 360)),
        )
      : 0;
    const deviceScale = this.touch ? 1.1 : 1.05;
    const distance =
      ((4.3 + (portrait ? 0.35 : 0) + boost * 0.2) *
        cfg.distance *
        deviceScale) /
        100 +
      (this.driving ? 3.5 : framing) +
      Math.abs(pitch - 0.13) * 0.84;
    const ray = new T.Vector3(
      Math.sin(this.yaw) * Math.cos(pitch),
      Math.sin(pitch),
      Math.cos(this.yaw) * Math.cos(pitch),
    );
    const dest = focus.clone(),
      test = new T.Vector3();
    let obstructed = false;
    for (let n = 0; n < distance; n += 0.16) {
      test.copy(focus).addScaledVector(ray, Math.min(n + 0.16, distance));
      if (occluded(test)) {
        obstructed = true;
        break;
      }
      dest.copy(test);
    }
    // A waist-high stall or a tight corner can collapse the entire camera boom.
    // Try looking over it, then along a free shoulder. Do not change movement yaw.
    if (obstructed && dest.distanceToSquared(focus) < 2.56) {
      let reach = dest.distanceTo(focus);
      const target = Math.min(distance, this.driving ? 5.8 : 4.12);
      for (const azimuth of [0, 0.83, -0.83, 1.61, -1.61, Math.PI]) {
        ray.setFromSphericalCoords(1, 1.16, this.yaw + azimuth);
        for (let r = 0.14; r < target; r += 0.14) {
          test.copy(focus).addScaledVector(ray, r);
          if (occluded(test)) break;
          if (r > reach) {
            reach = r;
            dest.copy(test);
          }
        }
        if (reach > target - 0.22) break;
      }
      if (reach < 0.78) dest.copy(a.p).add(new T.Vector3(0.08, 3.8, 0.08));
    }
    dest.y = Math.max(dest.y, floor(dest.x, dest.z, a.p.y) + 0.4);
    const pullIn =
      obstructed &&
      cam.position.distanceToSquared(focus) > dest.distanceToSquared(focus);
    cam.position.lerp(
      dest,
      pullIn || occluded(cam.position) ? 1 : 1 - Math.exp(-dt * 17),
    );
    if (occluded(cam.position)) cam.position.copy(dest);
    this.shake = Math.max(0, this.shake - dt * 1.6);
    cam.position.x += this.shake * (Math.random() - 0.5) * cfg.shake * 0.02;
    cam.position.y += this.shake * (Math.random() - 0.5) * cfg.shake * 0.02;
    cam.lookAt(focus);
    cam.fov +=
      ((zoom ? cfg.fov - 5 : cfg.fov + boost * 11) - cam.fov) *
      (1 - Math.exp(-dt * 8));
    cam.updateProjectionMatrix();
  }
}
