import * as T from "three";
const shape = {
  arc: new T.RingGeometry(0.82, 1, 44, 1, 0.28, Math.PI - 0.56),
  ring: new T.TorusGeometry(1, 0.024, 5, 40),
  spark: new T.OctahedronGeometry(),
  beam: new T.CylinderGeometry(1, 1, 1, 10),
  orb: new T.SphereGeometry(1, 14, 9),
  disc: new T.CircleGeometry(1, 24),
};
const up = new T.Vector3(0, 1, 0);
export class Effects {
  pool: T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>[] = [];
  constructor(private scene: T.Scene) {}
  add(
    key: keyof typeof shape,
    p: T.Vector3,
    c: number,
    r: number,
    life: number,
    opacity = 1,
  ) {
    let m = this.pool.find((v) => !v.visible);
    if (!m) {
      if (this.pool.length >= 128) m = this.pool.shift()!;
      else {
        m = new T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>(
          shape[key],
          new T.MeshBasicMaterial({
            transparent: true,
            depthWrite: false,
            side: T.DoubleSide,
          }),
        );
        this.scene.add(m);
      }
      this.pool.push(m);
    }
    m.geometry = shape[key];
    m.visible = true;
    m.material.color.set(c);
    m.material.opacity = opacity;
    m.scale.setScalar(r);
    m.position.copy(p);
    m.rotation.set(0, 0, 0);
    m.userData = { life, max: life, r, key, opacity };
    return m;
  }
  ray(p: T.Vector3, q: T.Vector3, r: number, c: number) {
    const d = q.clone().sub(p);
    for (const i of [1, 2, 3]) {
      const m = this.add(
        "beam",
        p.clone().lerp(q, 0.5),
        i === 1 ? 0xffffff : c,
        r,
        0.29,
        i === 1 ? 1 : i === 2 ? 0.56 : 0.19,
      );
      m.scale.set(r * i, d.length(), r * i);
      m.quaternion.setFromUnitVectors(up, d.normalize());
      d.copy(q).sub(p);
    }
  }
  arc(p: T.Vector3, yaw: number, c: number, heavy = false) {
    for (const i of [0, 1, 2]) {
      const slash = this.add(
        "arc",
        p,
        i === 1 ? 0xffffff : c,
        (heavy ? 2.45 : 2) + i * 0.14,
        0.16 + 0.048 * i,
        0.86 - i * 0.15,
      );
      slash.rotation.set(Math.PI / 2 + 0.24, yaw, 0.12 * i - 0.11, "YXZ");
    }
  }
  burst(p: T.Vector3, c: number, r = 2) {
    for (const i of [0, 1, 2]) {
      const m = this.add(
        "ring",
        p,
        i === 1 ? 0xffffff : c,
        r,
        0.32 + i * 0.075,
      );
      m.rotation.set(i * 1.17, 0.54 + i * 0.92, 0);
      m.scale.setScalar(0.05);
    }
    this.add("orb", p, c, r * 0.31, 0.18, 0.69);
    for (let i = 0; i < 14; i++) {
      const v = new T.Vector3().randomDirection(),
        m = this.add(
          "spark",
          p,
          i % 3 ? c : 0xfff9ac,
          0.06,
          0.18 + Math.random() * 0.32,
        );
      m.userData.v = v.clone().multiplyScalar(5 + Math.random() * r * 4);
      m.scale.y = 0.25 + Math.random() * 0.47;
      m.quaternion.setFromUnitVectors(up, v);
    }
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
      m.material.opacity = d.opacity * Math.sqrt(f);
      if (d.v) m.position.addScaledVector(d.v, dt * f);
      if (d.key === "ring") m.scale.setScalar(d.r * (1 - f * f));
    }
  }
}
