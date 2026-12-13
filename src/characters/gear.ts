import * as T from "three";
import { jobColor } from "../config/kit";
import type { Fighter } from "./fighter";
const white = 0xeaf6ff,
  night = 0x172039,
  steel = 0x49577b;
const shared = {
  box: new T.BoxGeometry(),
  prism: new T.OctahedronGeometry(0.5),
  orb: new T.IcosahedronGeometry(0.5, 1),
  band: new T.CylinderGeometry(0.5, 0.5, 1, 12),
  cone: new T.ConeGeometry(0.5, 1, 12),
  ring: new T.TorusGeometry(0.44, 0.053, 6, 24),
};
const materials = new Map<number, T.Material>();
function part(
  parent: T.Object3D,
  kind: keyof typeof shared,
  c: number,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  glow = false,
) {
  const key = glow ? -c : c;
  if (!materials.has(key))
    materials.set(
      key,
      glow
        ? new T.MeshBasicMaterial({ color: c })
        : new T.MeshStandardMaterial({
            color: c,
            metalness: 0.25,
            roughness: 0.48,
            flatShading: true,
          }),
    );
  const mesh = new T.Mesh(shared[kind], materials.get(key));
  mesh.position.set(x, y, z);
  mesh.scale.set(w, h, d);
  parent.add(mesh);
  return mesh;
}
export class Kit {
  prop = new T.Group();
  pieces: T.Group[] = [];
  last = -1;
  constructor(
    private a: Fighter,
    private joint: Record<string, T.Object3D>,
  ) {
    a.root.add(this.prop);
    this.outfit();
  }
  outfit() {
    const { job } = this.a,
      c = jobColor[job];
    this.pieces.forEach((p) => p.removeFromParent());
    this.pieces = [];
    const attach = (name: string) => {
      const g = new T.Group();
      this.joint["J_Bip_" + name].add(g);
      g.rotation.y = Math.PI;
      this.pieces.push(g);
      return g;
    };
    const head = attach("C_Head"),
      chest = attach("C_UpperChest");
    if (job === 1) {
      part(head, "band", night, 0, 0.187, 0, 0.53, 0.024, 0.49);
      part(head, "cone", night, 0, 0.315, 0, 0.302, 0.29, 0.285).rotation.z =
        0.22;
      part(head, "band", c, 0, 0.227, 0, 0.27, 0.029, 0.26, true);
      part(head, "prism", white, 0, 0.226, 0.139, 0.034, 0.077, 0.022, true);
    }
    if (job === 2 || job === 3) {
      part(head, "box", night, 0, 0.073, 0.105, 0.19, 0.053, 0.055);
      part(head, "box", c, 0, 0.074, 0.134, 0.173, 0.016, 0.005, true);
      for (const s of [-1, 1])
        part(head, "orb", steel, s * 0.108, 0.07, 0, 0.057, 0.127, 0.106);
    }
    if (job === 4) {
      const hoop = part(
        chest,
        "ring",
        c,
        0,
        0.05,
        -0.21,
        0.68,
        0.68,
        0.68,
        true,
      );
      hoop.rotation.x = 0.1;
      for (const s of [-1, 1])
        part(
          chest,
          "prism",
          c,
          s * 0.297,
          0.21,
          -0.205,
          0.052,
          0.245,
          0.052,
          true,
        ).rotation.z = -s * 0.48;
    }
    if (job === 6) {
      part(head, "band", steel, 0, 0.171, 0, 0.234, 0.046, 0.263);
      for (let i = -1; i <= 1; i++)
        part(
          head,
          "prism",
          c,
          i * 0.073,
          0.21,
          0.094,
          0.069,
          0.17 - Math.abs(i) * 0.047,
          0.07,
        );
    }
    if ([3, 6].includes(job)) {
      part(
        chest,
        "orb",
        job === 3 ? steel : white,
        0,
        -0.076,
        0.007,
        0.381,
        0.36,
        0.298,
      );
      part(chest, "prism", night, 0, -0.074, 0.146, 0.164, 0.236, 0.062);
      part(chest, "prism", c, 0, -0.064, 0.18, 0.069, 0.131, 0.03, true);
    }
    for (const s of [-1, 1]) {
      const side = s === 1 ? "L_" : "R_",
        arm = attach(side + "UpperArm"),
        fore = attach(side + "LowerArm");
      const thick = job === 5 ? 1.32 : 1;
      if (job === 5)
        this.joint["J_Bip_" + side + "UpperArm"].scale.set(1, thick, thick);
      if ([3, 6, 5].includes(job)) {
        part(
          arm,
          "orb",
          job === 6 ? white : night,
          s * 0.055,
          0,
          0,
          0.216,
          0.188,
          0.19,
        );
        part(arm, "prism", c, s * 0.063, 0.07, 0, 0.091, 0.115, 0.135);
      }
      part(
        fore,
        "band",
        night,
        s * 0.176,
        0,
        0,
        0.094,
        0.104,
        0.094,
      ).rotation.z = Math.PI / 2;
      part(
        fore,
        "band",
        c,
        s * 0.202,
        0,
        0,
        0.096,
        0.014,
        0.096,
        true,
      ).rotation.z = Math.PI / 2;
    }
  }
  equip(index: number) {
    const g = this.prop,
      c = jobColor[this.a.job];
    g.clear();
    this.last = index;
    if (!index) return;
    if (index === 1) {
      part(g, "band", night, 0, 0, 0, 0.045, 0.36, 0.045);
      part(g, "prism", 0xffc14b, 0, 0.135, 0, 0.092, 0.093, 0.37);
      part(g, "prism", c, 0, 0.771, 0, 0.052, 1.42, 0.155, true);
      part(g, "prism", white, 0.009, 0.73, 0.02, 0.055, 1.22, 0.076, true);
    } else if (index === 2 || index === 3) {
      const l = index === 2 ? 0.35 : 0.72;
      part(g, "box", night, 0, 0, 0, 0.074, 0.19, 0.081);
      part(g, "box", steel, 0, 0.086, l * 0.28, 0.103, 0.119, l);
      part(g, "prism", white, 0, 0.152, l * 0.18, 0.152, 0.108, l);
      part(g, "box", c, 0, 0.082, l * 0.34, 0.113, 0.035, l * 0.75, true);
      part(
        g,
        "band",
        night,
        0,
        0.085,
        l * 0.82,
        0.095,
        0.135,
        0.095,
      ).rotation.x = Math.PI / 2;
      part(g, "orb", c, 0, 0.084, l * 0.82 + 0.071, 0.082, 0.084, 0.028, true);
      if (index === 3)
        part(g, "prism", c, 0, 0.19, 0.15, 0.035, 0.163, 0.16, true);
    } else {
      part(
        g,
        "band",
        night,
        0,
        0.08,
        0,
        0.042,
        index === 4 ? 1.57 : 1.04,
        0.042,
      );
      if (index === 4) {
        part(g, "ring", 0xffcf5a, 0, 0.87, 0, 0.35, 0.35, 0.35).rotation.y =
          Math.PI / 2;
        part(g, "prism", c, 0, 0.87, 0, 0.14, 0.29, 0.14, true);
      } else {
        part(g, "box", steel, 0, 0.62, 0, 0.3, 0.28, 0.59);
        for (const s of [-1, 1])
          part(g, "box", c, 0, 0.62, s * 0.244, 0.326, 0.3, 0.045, true);
      }
    }
  }
  update(dt: number) {
    const a = this.a,
      g = this.prop;
    if (this.last !== a.gear) this.equip(a.gear);
    if (!a.gear) return;
    const hand = this.joint.J_Bip_R_Hand;
    hand.getWorldPosition(g.position);
    a.root.worldToLocal(g.position);
    g.position.y -= 0.036;
    const u = 1 - a.timer / (a.duration || 1),
      swing = ["left", "right", "launch", "kick", "slam"].includes(a.action);
    const ranged = a.gear === 2 || a.gear === 3;
    const angle = ranged
      ? a.action === "orb" || a.charge
        ? 0
        : 1.07
      : swing
        ? -1.07 + 3.46 * u
        : a.guard
          ? 0.2
          : 2.13;
    const blend = 1 - Math.exp(-dt * (swing ? 33 : 15));
    g.rotation.x += (angle - g.rotation.x) * blend;
    g.rotation.z += ((swing ? -1.24 + 2.7 * u : 0.34) - g.rotation.z) * blend;
  }
}
