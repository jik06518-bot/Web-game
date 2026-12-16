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
        // One shader for the entire pool, with variant selected per particle.
        const layer = { value: 0 };
        m.material.userData.layer = layer;
        m.material.forceSinglePass = true;
        m.material.onBeforeCompile = (s) => {
          s.uniforms.layer = layer;
          s.vertexShader =
            "varying vec2 tile; varying vec3 N;\n" +
            s.vertexShader.replace(
              "#include <project_vertex>",
              `
            #include <project_vertex>
            tile=uv; N=normalMatrix*normal;
          `,
            );
          s.fragmentShader =
            "uniform float layer; varying vec2 tile; varying vec3 N;\n" +
            s.fragmentShader.replace(
              "#include <opaque_fragment>",
              `
            if(layer==1.) diffuseColor.a*=pow(max(0.,1.-2.*length(tile-.5)),1.6);
            if(layer==3.) diffuseColor.a*=1.-smoothstep(.08,.48,length(tile-.5));
            if(layer==2.) {
              float f=abs(normalize(N).z);
              outgoingLight=mix(outgoingLight,outgoingLight*1.35+.68,smoothstep(.72,.97,f));
              diffuseColor.a*=smoothstep(.0,.44,f);
            }
            #include <opaque_fragment>
          `,
            );
        };
        this.scene.add(m);
      }
      this.pool.push(m);
    }
    m.geometry = shape[key];
    m.material.userData.layer.value =
      key === "disc" ? 1 : key === "orb" ? 2 : 0;
    m.visible = true;
    m.material.color.set(c);
    m.material.opacity = opacity;
    m.scale.setScalar(r);
    m.position.copy(p);
    m.rotation.set(0, 0, 0);
    m.userData = { life, max: life, r, key, opacity };
    return m;
  }
  contact(p: T.Vector3, height: number, shadowMap: boolean) {
    const opacity =
      (shadowMap ? 0.66 : 0.79) / (1 + Math.max(0, height) * 0.58);
    if (opacity < 0.03) return;
    const m = this.add("disc", p, 0x060a22, 0.94, 1 / 60, opacity);
    m.material.userData.layer.value = 3;
    m.rotation.x = -Math.PI / 2;
    m.scale.y = 0.74;
  }
  comet(p: T.Vector3, v: T.Vector3, color: number) {
    const tail = this.add("beam", p, color, 0.14, 0.064, 0.42);
    const dir = v.clone().normalize();
    tail.position.addScaledVector(dir, -0.48);
    tail.quaternion.setFromUnitVectors(up, dir);
    tail.scale.y = 1.09;
    this.add("orb", p, color, 0.32, 0.052, 0.92);
    this.add("orb", p, 0xfffcde, 0.195, 0.037, 1);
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
