import * as T from "three";
import { defaultJobs } from "../config/catalog";
import { jobColor, startGear } from "../config/kit";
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

  last = -1;
  private cuffs = false;
  constructor(
    private a: Fighter,
    private joint: Record<string, T.Object3D>,
  ) {
    a.root.add(this.prop);
    if (a.job === 2 && joint.J_Bip_C_Head) {
      const head = joint.J_Bip_C_Head;
      const receiver = part(
        head,
        "band",
        night,
        -0.102,
        0.044,
        0.002,
        0.071,
        0.044,
        0.071,
      );
      receiver.rotation.z = Math.PI / 2;
      part(
        receiver,
        "ring",
        0x35fcff,
        0,
        0.54,
        0,
        0.87,
        0.82,
        0.87,
        true,
      ).rotation.x = Math.PI / 2;
      part(
        head,
        "box",
        night,
        -0.094,
        0.055,
        -0.052,
        0.014,
        0.013,
        0.105,
      ).rotation.x = 0.17;
      part(
        head,
        "box",
        0x35fcff,
        -0.084,
        0.079,
        -0.103,
        0.039,
        0.006,
        0.008,
        true,
      ).rotation.y = -0.24;
    }
  }
  equip(index: number) {
    const g = this.prop,
      native =
        this.a.job === defaultJobs[this.a.id] &&
        index === startGear[this.a.job],
      id = native ? this.a.id : -1,
      c = native ? this.a.color : jobColor[this.a.job];
    g.clear();
    this.last = index;
    const gold = 0xffbd54;
    if (id === 0 && this.joint.J_Bip_L_Hand) {
      if (!this.cuffs) {
        this.cuffs = true;
        const radius = 0.066;
        for (const [side, s] of [
          ["L", 1],
          ["R", -1],
        ] as const) {
          const wrist = new T.Group();
          const hand = this.joint["J_Bip_" + side + "_Hand"];
          hand.add(wrist);
          wrist.name = "cuff" + side;
          wrist.position.x = 0.069 * s;
          part(
            wrist,
            "band",
            night,
            0,
            0,
            0,
            radius * 1.71,
            0.12,
            radius * 1.71,
          ).rotation.z = Math.PI / 2;
          for (const k of [-1, 1])
            part(
              wrist,
              "band",
              k === 1 ? gold : c,
              k * 0.049,
              0,
              0,
              0.125,
              0.021,
              0.125,
              true,
            ).rotation.z = Math.PI / 2;
          part(wrist, "prism", c, 0, 0.061, 0, 0.08, 0.04, 0.046, true);
        }
      }
    }
    for (const side of ["L", "R"]) {
      const wrist = this.joint["J_Bip_" + side + "_Hand"]?.getObjectByName(
        "cuff" + side,
      );
      if (wrist) wrist.visible = id === 0;
    }
    if (!index) return;
    if (id === 7) {
      part(g, "band", night, 0, 0, 0, 0.046, 0.33, 0.046);
      for (let i = -4; i <= 4; i++) {
        const a = i * 0.257;
        const leaf = new T.Group();
        g.add(leaf);
        leaf.rotation.x = a;
        part(
          leaf,
          "prism",
          i % 2 === 0 ? c : steel,
          0,
          0.554,
          0,
          0.039,
          0.86,
          0.27,
        );
        part(
          leaf,
          "prism",
          i % 2 === 0 ? gold : white,
          0,
          0.79,
          0,
          0.054,
          0.24,
          0.086,
          true,
        );
      }
      part(g, "orb", gold, 0, 0.173, 0, 0.096, 0.096, 0.096);
      return;
    }
    if (id === 2) {
      for (const sign of [-1, 1]) {
        part(
          g,
          "ring",
          sign === 1 ? c : white,
          0,
          0.064,
          0.136,
          0.66,
          0.66,
          0.66,
          true,
        ).rotation.y = Math.PI / 2 + sign * 0.21;
      }
      part(g, "prism", c, 0, 0.064, 0.136, 0.15, 0.15, 0.48, true);
      return;
    }
    if (id === 9) {
      part(g, "band", night, 0, 0.055, 0, 0.05, 1.52, 0.05);
      part(g, "ring", gold, 0, 0.81, 0, 0.502, 0.502, 0.502);
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI * i) / 4;
        part(
          g,
          "prism",
          c,
          Math.sin(a) * 0.202,
          0.81 + Math.cos(a) * 0.202,
          0,
          0.034,
          0.101,
          0.036,
          true,
        ).rotation.z = -a;
      }
      part(
        g,
        "prism",
        white,
        0,
        0.92,
        0,
        0.043,
        0.385,
        0.034,
        true,
      ).rotation.z = -0.49;
      part(g, "orb", c, 0, 0.81, 0, 0.112, 0.112, 0.112, true);
      return;
    }
    if (id === 8 || id === 1 || id === 4) {
      for (const s of [-1, 1]) {
        if (id === 8)
          for (let k = 0; k < 3; k++) {
            part(
              g,
              "prism",
              k % 2 ? c : white,
              s * (0.1 + 0.024 * k),
              0.138,
              -0.074 + 0.092 * k,
              0.068,
              0.14,
              0.44 - 0.061 * k,
              true,
            ).rotation.y = -s * 0.51;
          }
        else if (id === 4) {
          part(g, "ring", c, 0, 0.11, 0.44 + s * 0.086, 0.35, 0.35, 0.35, true);
        } else
          part(
            g,
            "prism",
            gold,
            s * 0.091,
            0.066,
            0.213,
            0.082,
            0.11,
            0.38,
          ).rotation.y = -s * 0.37;
      }
    }
    if (index === 1) {
      part(g, "band", night, 0, 0, 0, 0.045, 0.36, 0.045);
      part(g, "prism", gold, 0, 0.135, 0, 0.092, 0.093, 0.37);
      part(g, "prism", gold, 0, -0.176, 0, 0.09, 0.16, 0.09);
      part(g, "ring", gold, 0, 0.155, 0, 0.18, 0.18, 0.18).rotation.y =
        Math.PI / 2;
      for (const s of [-1, 1]) {
        part(
          g,
          "prism",
          gold,
          0,
          0.196,
          0.127 * s,
          0.052,
          0.224,
          0.06,
        ).rotation.x = 0.53 * s;
      }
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
        part(g, "ring", gold, 0, 0.87, 0, 0.36, 0.36, 0.36);
        part(g, "ring", white, 0, 0.87, 0, 0.28, 0.28, 0.28).rotation.y = 0.72;
        for (const side of [-1, 1]) {
          part(
            g,
            "prism",
            gold,
            side * 0.162,
            0.96,
            0,
            0.071,
            0.227,
            0.07,
          ).rotation.z = -side * 0.49;
        }
        part(g, "prism", gold, 0, 0.685, 0, 0.105, 0.215, 0.105);
        part(g, "prism", gold, 0, -0.702, 0, 0.088, 0.2, 0.088);
        part(g, "prism", c, 0, 0.87, 0, 0.14, 0.29, 0.14, true);
      } else {
        part(g, "box", night, 0, 0.62, 0, 0.3, 0.28, 0.59);
        part(g, "band", gold, 0, 0.41, 0, 0.1, 0.21, 0.1);
        for (const s of [-1, 1]) {
          part(g, "box", gold, 0, 0.62, s * 0.16, 0.32, 0.31, 0.024);
          part(
            g,
            "ring",
            gold,
            s * 0.152,
            0.62,
            0,
            0.19,
            0.19,
            0.19,
          ).rotation.y = Math.PI / 2;
          part(
            g,
            "prism",
            0xff6e24,
            s * 0.16,
            0.62,
            0,
            0.045,
            0.137,
            0.096,
            true,
          );
        }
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
      finish = a.action === "finish",
      swing =
        ["left", "right", "launch", "kick", "slam"].includes(a.action) ||
        (finish && a.gear === 5);
    const ranged = a.gear === 2 || a.gear === 3;
    const slash =
      (a.gear === 1 || a.gear === 5) &&
      (["left", "right"].includes(a.action) || (finish && a.gear === 1));
    const elapsed = a.duration - a.timer;
    const pass =
      elapsed <= a.wind
        ? T.MathUtils.smoothstep(elapsed, 0, a.wind)
        : 1 + T.MathUtils.smoothstep(elapsed, a.wind, a.duration);
    const angle =
      finish && a.gear === 5
        ? pass < 1
          ? -Math.sin(pass * Math.PI) * 1.3 + pass * 1.93
          : 1.93 - (pass - 1) * 1.1
        : slash
          ? 0.48 + pass * 1.13
          : ranged
            ? finish || a.action === "orb" || a.charge
              ? 0
              : 1.07
            : swing
              ? -1.07 + 3.46 * u
              : a.guard
                ? 0.2
                : a.gear === 4
                  ? 0.18
                  : a.gear === 5
                    ? 0.79
                    : 1.91;
    const blend = 1 - Math.exp(-dt * (slash ? 57 : swing ? 33 : 15));
    g.rotation.x += (angle - g.rotation.x) * blend;
    g.rotation.z +=
      ((slash
        ? (a.action === "left" || (finish && a.finisher !== 7) ? 1 : -1) *
          0.92 *
          (pass - 1)
        : swing
          ? -1.24 + 2.7 * u
          : a.gear === 4
            ? 0.18
            : a.gear === 5
              ? 0.39
              : 0.34) -
        g.rotation.z) *
      blend;
  }
}
