import * as T from "three";
import { cfg } from "../save/profile";
import { crescent, inkMaterial } from "./ink";
import type { Attack } from "../combat/rules";

const shape = {
  arc: crescent(),
  ring: new T.TorusGeometry(1, 0.024, 5, 40),
  spark: new T.OctahedronGeometry(),
  beam: new T.CylinderGeometry(1, 1, 1, 20, 1, true),
  orb: new T.SphereGeometry(1, 20, 12),
  disc: new T.CircleGeometry(1, 40),
  star: new T.PlaneGeometry(2, 2),
};
const style = { arc: 4, ring: 0, spark: 0, beam: 0, orb: 2, disc: 1, star: 7 };
const up = new T.Vector3(0, 1, 0),
  normal = new T.Vector3(0, 0, 1);
type Particle = T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>;
export class Effects {
  pool: Particle[] = [];
  root = new T.Group();
  constructor(scene: T.Scene) {
    scene.add(this.root);
  }
  add(
    key: keyof typeof shape,
    p: T.Vector3,
    c: number,
    r: number,
    life: number,
    opacity = 1,
    layer: number = style[key],
  ) {
    let m = this.pool.find((v) => !v.visible);
    if (!m) {
      // Prefer recycling a fading spark over a timed telegraph or guard.
      if (this.pool.length >= 128)
        m =
          this.pool.find((v) => v.userData.key === "spark") ??
          this.pool.reduce((a, b) =>
            a.userData.life < b.userData.life ? a : b,
          );
      else {
        m = new T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>(
          shape[key],
          inkMaterial(),
        );
        this.root.add(m);
        this.pool.push(m);
      }
    }
    m.geometry = shape[key];
    m.material.userData.layer.value = layer;
    m.material.userData.age.value = 0;
    m.visible = true;
    m.material.color.set(c);
    m.material.opacity = opacity;
    m.scale.setScalar(r);
    m.position.copy(p);
    m.rotation.set(0, 0, 0);
    m.userData = { life, max: life, r, key, opacity };
    return m;
  }
  sole(p: T.Vector3, yaw: number, weight: number) {
    const patch = this.add(
      "disc",
      p,
      0x030619,
      0.195,
      1 / 60,
      0.72 * weight,
      3,
    );
    patch.rotation.set(-Math.PI / 2, yaw, 0, "YXZ");
    patch.scale.y = 0.308;
  }
  contact(p: T.Vector3, height: number, shadowMap: boolean, step = 0) {
    const opacity =
      (shadowMap ? 0.66 : 0.79) / (1 + Math.max(0, height) * 0.58);
    if (opacity < 0.03) return;
    const m = this.add(
      "disc",
      p,
      0x060a22,
      0.94,
      1 / 60,
      opacity * (1 - step * 0.49),
      3,
    );
    m.rotation.x = -Math.PI / 2;
    m.scale.y = 0.74;
  }
  comet(p: T.Vector3, v: T.Vector3, color: number) {
    const dir = v.clone().normalize();
    const tail = this.add("beam", p, color, 0.105, 0.056, 0.37);
    tail.position.addScaledVector(dir, -0.48);
    tail.quaternion.setFromUnitVectors(up, dir);
    tail.scale.y = 1.09;
    this.add("orb", p, color, 0.25, 0.036, 0.92);
  }
  ray(p: T.Vector3, q: T.Vector3, r: number, c: number) {
    const dir = q.clone().sub(p),
      d = dir.length();
    if (d < 0.01) return;
    const length = Math.max(0.02, d - Math.min(0.82, d * 0.11));
    dir.normalize();
    const m = this.add("beam", q, c, r * 1.17, 0.29, 0.93, 5);
    m.position.addScaledVector(dir, -length * 0.5);
    m.scale.y = length;
    m.quaternion.setFromUnitVectors(up, dir);
    if (r > 0.12) {
      const seal = this.add("disc", q, c, 0.25 + r * 1.48, 0.33, 1, 6);
      seal.position.addScaledVector(dir, -length);
      seal.quaternion.setFromUnitVectors(normal, dir);
      seal.userData.spin = 2.7;
    }
  }
  arc(p: T.Vector3, yaw: number, c: number, move: Attack, gear: number) {
    const heavy = gear === 5;
    const vertical = move === "launch" || move === "slam";
    const tilt =
      move === "launch"
        ? 1.26
        : move === "slam"
          ? -1.19
          : move === "left"
            ? 0.32
            : -0.38;
    const reach = heavy ? 2.36 : gear === 1 ? 2.18 : 1.75;
    const m = this.add("arc", p, c, reach, heavy ? 0.32 : 0.235);
    m.rotation.set(0, yaw, tilt, "YZX");
    if (vertical) m.scale.x *= 0.8;
    if ((heavy || gear === 1) && cfg.quality !== 0) {
      const line = this.add("arc", p, c, reach * 0.89, 0.193, 0.78);
      line.rotation.set(0, yaw, tilt - 0.135, "YZX");
      line.scale.x = m.scale.x * 0.88;
    }
  }
  guard(p: T.Vector3, dir: T.Vector3, age: number, knight: boolean) {
    const c = knight ? 0x4af9ff : 0x5ca7ff;
    this.add("orb", p, c, 1.31, 1 / 60, 0.83, 8).scale.y = 1.38;
    const disc = this.add(
      "disc",
      p,
      age < 0.18 ? 0xffd96d : c,
      knight ? 1.19 : 0.98,
      1 / 60,
      0.9,
      6,
    );
    disc.position.addScaledVector(dir, 0.94);
    disc.quaternion.setFromUnitVectors(normal, dir);
    disc.rotateZ(age * 0.73);
  }
  charge(p: T.Vector3, dir: T.Vector3, c: number, ratio: number, time: number) {
    const r = T.MathUtils.clamp(ratio, 0, 1),
      pt = p.clone().addScaledVector(dir, 0.79);
    const seal = this.add("disc", pt, c, 0.36 + r * 0.69, 1 / 60, 1, 6);
    seal.quaternion.setFromUnitVectors(normal, dir);
    seal.rotateZ(time * (0.94 + r * 1.54));
    this.add("orb", pt, c, 0.15 + r * 0.21, 1 / 60, 0.89);
    const flare = this.add("star", pt, c, 0.31 + r * 0.49, 1 / 60, 0.92);
    flare.material.userData.age.value = time * 3;
  }
  /** Shrinking tell follows a committed attack. Kept until the actual contact tick. */
  warning(p: T.Vector3, dir: T.Vector3, progress: number, beam: boolean) {
    const c = progress > 0.71 ? 0xffe251 : 0xff4356;
    if (beam) this.charge(p, dir, c, progress, progress * 1.8);
    else {
      const o = p.clone().addScaledVector(dir, 0.48);
      o.y += 0.4;
      const m = this.add("disc", o, c, 1.12 - 0.74 * progress, 1 / 60, 0.95, 9);
      m.quaternion.setFromUnitVectors(normal, dir);
      m.rotateY(0.37);
      this.add("star", o, c, 0.24 + progress * 0.39, 1 / 60, 0.89);
    }
  }
  wave(p: T.Vector3, c: number, r: number, life = 0.46) {
    const m = this.add("disc", p, c, r, life, 0.94, 9);
    m.rotation.x = -Math.PI * 0.5;
    m.scale.setScalar(0.23 * r);
    m.userData.expand = 0.23;
    return m;
  }
  private sparks(p: T.Vector3, c: number, r: number, dir?: T.Vector3) {
    const count = cfg.quality === 0 ? 4 : cfg.quality === 1 ? 6 : 9;
    for (let i = 0; i < count; i++) {
      const v = new T.Vector3().randomDirection();
      if (dir) v.addScaledVector(dir, 0.52).normalize();
      const m = this.add(
        "spark",
        p,
        i % 3 ? c : 0xfff0a2,
        0.025 + 0.016 * Math.random(),
        0.16 + 0.2 * Math.random(),
      );
      m.position.addScaledVector(v, 0.22 + Math.random() * 0.32);
      m.userData.v = v.clone().multiplyScalar(5 + Math.random() * r * 3);
      m.scale.y = 0.12 + Math.random() * 0.26;
      m.quaternion.setFromUnitVectors(up, v);
    }
  }
  impact(p: T.Vector3, dir: T.Vector3, c: number, heavy: boolean) {
    const radius = heavy ? 1.54 : 1.09;
    const o = p.clone().addScaledVector(dir, -0.33);
    const star = this.add(
      "star",
      o,
      c,
      radius,
      0.16,
      0.73 + Math.min(cfg.flash * 0.004, 0.27),
    );
    star.userData.shrink = true;
    const shock = this.add("disc", o, c, radius * 0.86, 0.23, 0.96, 9);
    shock.quaternion.setFromUnitVectors(normal, dir);
    shock.scale.setScalar(radius * 0.47);
    shock.userData.expand = 0.55;
    this.sparks(o, c, radius, dir);
  }
  // Short, directional accents leave the centre clear for the hit reaction.
  finisher(
    from: T.Vector3,
    to: T.Vector3,
    yaw: number,
    color: number,
    id: number,
    gear: number,
    preview = false,
  ) {
    const floor = to.clone();
    floor.y -= 1.12;
    if (gear >= 2 && gear <= 4) {
      if (!preview || id !== 9)
        this.ray(from, to, id === 4 ? 0.18 : 0.087, color);
    } else {
      this.arc(
        from,
        yaw,
        color,
        gear === 5
          ? "slam"
          : id === 7
            ? "left"
            : gear === 1
              ? "right"
              : "launch",
        gear,
      );
    }
    const seal = (at: T.Vector3, r: number, spin: number) => {
      const disc = this.add("disc", at, color, r, 0.42, 0.9, 6);
      disc.rotation.y = yaw;
      if (preview && (id === 7 || id === 9)) disc.rotation.x = -Math.PI * 0.5;
      disc.userData.spin = spin;
      return disc;
    };
    switch (id) {
      case 0:
        this.wave(floor, color, 2.2, 0.31);
        break;
      case 1:
      case 8:
        for (const sign of [-1, 1]) {
          const arc = this.add("arc", to, color, 1.55, 0.29, 0.89);
          arc.rotation.set(
            0,
            yaw + Math.PI,
            sign * (id === 1 ? 0.73 : 1.32),
            "YZX",
          );
          if (id === 8)
            arc.userData.v = new T.Vector3(
              Math.sin(yaw) * 6,
              2,
              Math.cos(yaw) * 6,
            );
        }
        break;
      case 2:
        seal(floor, 1.45, 3).rotation.x = -Math.PI / 2;
        this.add("arc", to, color, 1.67, 0.35).rotation.set(
          0,
          yaw,
          1.36,
          "YZX",
        );
        break;
      case 3:
        for (let i = 0; i < 5; i++) {
          const a = i * Math.PI * 0.4;
          const star = this.add("star", from, color, 0.41, 0.51, 0.86);
          star.position.add(
            new T.Vector3(Math.cos(a) * 0.8, -0.81, Math.sin(a) * 0.8),
          );
          star.userData.v = new T.Vector3(0, 3.8, 0);
        }
        break;
      case 4:
        this.add("orb", from, color, 1.43, 0.58, 0.84, 8);
        break;
      case 5:
        this.wave(floor, color, 3.1, 0.42);
        this.sparks(floor, color, 1.79, up);
        break;
      case 6:
        this.arc(from, yaw, color, "left", 0);
        break;
      case 7:
        seal(to, 1.21, 4);
        break;
      case 9:
        seal(to, 1.45, -1.45);
        seal(to, 0.82, 2);
        break;
    }
  }
  /** A class signature keeps the actor's silhouette visible at the center. */
  signature(
    p: T.Vector3,
    yaw: number,
    job: number,
    c: number,
    scale = 1,
    id = -1,
  ) {
    const ground = p.clone();
    ground.y -= 1.12;
    if (id === 7 || id === 9) {
      const disk = this.add(
        "disc",
        p,
        c,
        scale * (id === 7 ? 1.84 : 2.33),
        0.65,
        0.85,
        6,
      );
      disk.rotation.y = yaw;
      disk.userData.spin = id === 9 ? -2.8 : 1.55;
    }
    if (id === 8 || id === 2) {
      for (const side of [-1, 1]) {
        const wing = this.add("arc", p, c, 2.1 * scale, 0.43, 0.85);
        wing.rotation.set(0.52, yaw + side * 1.51, 1.27, "YZX");
        wing.userData.v = new T.Vector3(0, 6.53, 0);
      }
    }
    const mage = job === 1 || job === 4;
    if (mage || job === 3 || job === 5) {
      const seal = this.add("disc", ground, c, 2.52 * scale, 0.69, 1, 6);
      seal.rotation.x = -Math.PI * 0.5;
      seal.userData.spin = 1.43;
      if (job === 3) this.add("orb", p, c, 1.54 * scale, 0.83, 0.94, 8);
    }
    if (mage) {
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const star = this.add("star", ground, c, 0.65 * scale, 0.53, 0.9);
        star.position.x += Math.cos(a) * 1.57 * scale;
        star.position.z += Math.sin(a) * 1.57 * scale;
        star.position.y += 0.33 + (i % 2) * 0.49;
        star.userData.v = new T.Vector3(-Math.sin(a), 6, Math.cos(a));
      }
    } else if (job === 5) {
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const lump = this.add(
          "spark",
          ground,
          i % 2 ? c : 0x5a4158,
          0.17 * scale,
          0.44,
        );
        const radial = new T.Vector3(Math.cos(a), 0, Math.sin(a));
        lump.position.addScaledVector(radial, 1.44 * scale);
        lump.scale.y = 0.34 + (i % 3) * 0.17;
        lump.userData.v = radial.multiplyScalar(6).setY(3 + (i % 3));
        lump.rotation.z = 0.54;
      }
    } else {
      for (const sign of [-1, 1]) {
        const slash = this.add("arc", p, c, 2.67 * scale, 0.42);
        slash.rotation.set(0, yaw, sign * (job === 6 ? 0.69 : 0.29), "YZX");
        slash.scale.x *= 0.81;
      }
    }
    this.wave(ground, c, scale * (job === 5 ? 7.2 : 5.7), 0.67);
    this.sparks(p, c, 2);
  }
  burst(p: T.Vector3, c: number, r = 2) {
    this.add("star", p, c, Math.min(1.48, r * 0.57), 0.22, 0.93);
    this.wave(p, c, r);
    const ring = this.add("ring", p, c, r * 0.69, 0.32, 0.88);
    ring.rotation.set(1.12, 0.54, 0);
    ring.scale.setScalar(0.21 * r);
    this.sparks(p, c, r);
  }
  tick(dt: number) {
    for (const m of this.pool) {
      if (!m.visible) continue;
      const d = m.userData;
      d.life -= dt;
      if (d.life <= 0) {
        m.visible = false;
        continue;
      }
      const f = d.life / d.max;
      m.material.userData.age.value = 1 - f;
      m.material.opacity = d.opacity * Math.sqrt(f);
      if (d.v) m.position.addScaledVector(d.v, dt * f);
      if (d.spin) m.rotateZ(d.spin * dt);
      if (d.expand) m.scale.setScalar(d.r * (1 - (1 - d.expand) * f * f));
      if (d.shrink) m.scale.setScalar(d.r * f);
      if (d.key === "ring") m.scale.setScalar(d.r * (1 - f * f));
    }
  }
}
