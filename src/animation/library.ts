import { LoadFailure, readAsset } from "../engine/loading.ts";
import { MathUtils as M, Quaternion, type Object3D } from "three";
import type { Fighter } from "../characters/fighter";

interface Bank {
  joints: string[];
  clips: Record<string, [start: number, count: number, seconds: number]>;
}
export function parseMotion(data: ArrayBuffer) {
  const view = new DataView(data);
  if (view.getUint32(0) !== 0x41424d31) throw Error("Invalid motion library");
  const size = view.getUint32(4, true);
  const info: Bank = JSON.parse(
    new TextDecoder().decode(new Uint8Array(data, 8, size)),
  );
  const keys = new Int16Array(data, 8 + size + (size % 2)),
    stride = 3 + info.joints.length * 4;
  for (const [offset, count, seconds] of Object.values(info.clips)) {
    if (
      offset < 0 ||
      count < 2 ||
      offset + stride * count > keys.length ||
      seconds <= 0
    )
      throw Error("Invalid motion range");
  }
  return { ...info, keys, stride };
}
type Library = ReturnType<typeof parseMotion>;
let bank: Library;
let pending: Promise<void> | undefined;
export function motionReady() {
  return (pending ??= readAsset("./assets/actions.bin", parseMotion)
    .then((data) => {
      bank = data;
    })
    .catch((error) => {
      pending = undefined;
      throw new LoadFailure("motion", error);
    }));
}
const qa = new Quaternion(),
  qb = new Quaternion();
function sample(keys: Int16Array, i: number, out: Quaternion) {
  return out.set(keys[i], keys[i + 1], keys[i + 2], keys[i + 3]).normalize();
}
const impact = (t: number, duration: number, wind: number, at: number) =>
  t <= wind
    ? (at * t) / wind
    : at + ((1 - at) * (t - wind)) / (duration - wind);

// Each body has different proportions. Keep its bind offsets, wrist sockets,
// and facial rig. Only the retargeted local rotations share a key stream.
export class Motion {
  private nodes: Object3D[];
  private neutral: Object3D[];
  private z: number;
  private base: number;
  private height: number;
  clip = "";
  weight = 0;
  constructor(j: Record<string, Object3D>) {
    this.nodes = bank.joints.map((k) => j[k]);
    this.neutral = [
      "C_Chest",
      "C_UpperChest",
      "C_Neck",
      "L_Shoulder",
      "R_Shoulder",
    ].map((name) => j["J_Bip_" + name]);
    const hip = this.nodes[0];
    this.z = hip.position.z;
    this.height = this.base = hip.position.y;
  }
  reset() {
    this.clip = "";
    this.weight = 0;
    this.nodes[0].position.y = this.base;
    this.nodes[0].position.z = this.z;
    for (const n of this.neutral) n.quaternion.identity();
  }
  play(
    name: string,
    t: number,
    weight: number,
    upperOnly = false,
    inPlace = false,
  ) {
    if (weight <= 0) return;
    const { keys, clips, stride } = bank;
    const [offset, n] = clips[name];
    const frame = M.clamp(t, 0, 1) * (n - 1),
      k = Math.min(n - 2, Math.floor(frame)),
      alpha = frame - k;
    let i = offset + stride * k;
    const hip = this.nodes[0];
    if (!upperOnly) {
      const read = (k: number) =>
        (M.lerp(keys[k], keys[k + stride], alpha) * this.height) /
        (0.9167 * 32767);
      if (inPlace) {
        // Keep the pelvis motion authored into the clip. Movement owns forward
        // travel, and the long airborne phase of a jog needs less bounce at
        // gameplay speed. The ranges are measured on the UAL standard rig.
        const walk = name === "Walk_Loop",
          jog = name === "Jog_Fwd_Loop";
        const compression = walk ? 0.82 : jog ? 0.33 : 0.48;
        const bend = walk ? 0.015 : jog ? 0.068 : 0.071;
        hip.position.x = M.lerp(hip.position.x, read(i) * 0.83, weight);
        hip.position.y = M.lerp(
          hip.position.y,
          this.height * (1 - bend) + compression * read(i + 1),
          weight,
        );
      } else {
        hip.position.x = M.lerp(hip.position.x, read(i), weight);
        hip.position.y = M.lerp(
          hip.position.y,
          this.height + read(i + 1),
          weight,
        );
        hip.position.z = M.lerp(hip.position.z, this.z + read(i + 2), weight);
      }
    }
    i += 3;
    for (let b = 0; b < this.nodes.length; b++, i += 4) {
      if (upperOnly && (b === 0 || (b >= 10 && b <= 12) || b >= 17)) continue;
      const rotation = sample(keys, i, qa).slerp(
        sample(keys, i + stride, qb),
        alpha,
      );
      this.nodes[b].quaternion.slerp(rotation, weight);
    }
    this.clip = name;
    this.weight = weight;
  }
  update(a: Fighter, time: number) {
    this.base = this.nodes[0].position.y;
    if (a.dead || a.wall) return;
    const t = a.duration - a.timer,
      k = a.action,
      d = a.duration;
    const upper = a.flight || !a.ground;
    const loop = (name: string, clock: number, weight = 1, arms = false) =>
      this.play(name, (clock / bank.clips[name][2]) % 1, weight, arms);
    if (a.stun && a.recoil > 0) {
      this.play(
        a.impactRise > 0 ? "Hit_Head" : "Hit_Chest",
        1 - a.recoil / 0.32,
        Math.min(0.48, a.recoil * 4),
        true,
      );
      return;
    }
    if (a.guard || a.stun) return;
    if (a.charge > 0 && (a.job === 1 || a.gear === 4)) {
      if (a.charge < 0.21)
        this.play(
          "Spell_Simple_Enter",
          a.charge / 0.21,
          0.93 * M.smoothstep(a.charge, 0, 0.1),
          upper,
        );
      else loop("Spell_Simple_Idle_Loop", a.charge - 0.21, 0.93, upper);
      return;
    }
    if (!k) {
      if (!a.ground && !a.flight) loop("Jump_Loop", time, 0.49);
      else if (a.ground && !a.flight) {
        const feet = a.movement;
        if (feet.settle > 0.001)
          loop("Idle_Loop", time + a.id * 0.27, feet.settle * 0.91, true);
        const forward = M.smoothstep(feet.forward, 0.18, 0.9);
        const moving = feet.weight * forward;
        if (moving > 0.001) {
          // Match the source left heel strike to the distance clock. Sample the full
          // chain first. The foot solver keeps its knee swing and corrects contacts.
          const sprint = feet.sprint;
          const jog = M.smoothstep(feet.speed, 2.25, 5.85);
          const amount = moving * 0.98;
          if (jog < 1)
            this.play(
              "Walk_Loop",
              feet.cycle,
              (amount * (1 - jog)) / (1 - amount * jog),
              false,
              true,
            );
          if (jog > 0 && sprint < 1)
            this.play(
              "Jog_Fwd_Loop",
              feet.cycle,
              (amount * jog * (1 - sprint)) / (1 - amount * sprint),
              false,
              true,
            );
          if (sprint > 0)
            this.play(
              "Sprint_Loop",
              feet.cycle + Math.sin(feet.cycle * Math.PI * 4) * 0.041 * sprint,
              amount * sprint,
              false,
              true,
            );
        }
      }
      return;
    }
    const blend =
      M.smoothstep(t, 0, Math.min(0.08, d * 0.21)) *
      M.smoothstep(a.timer, 0, d * 0.28);
    if (k === "land") this.play("Jump_Land", t / d, blend * 0.71);
    if (!a.wind) return;
    const swing = (name: string, at: number, amt: number) =>
      this.play(name, impact(t, d, a.wind, at), blend * amt, upper);
    if (k === "finish") {
      // Retiming anchors the source contact frame to the simulation wind-up.
      if (a.gear === 0) {
        // Load on the rear leg, then drive the uppercut through the impact.
        const load =
          M.smoothstep(t, 0, a.wind * 0.4) *
          (1 - M.smoothstep(t, a.wind * 0.4, a.wind));
        this.play("Punch_Enter", 0.82, 0.74 * load, true);
        swing("Punch_Cross", 7 / 24, 0.9 - 0.61 * load);
      } else if (a.gear === 1) {
        const [from, hit, to] =
          a.finisher === 7 ? [6, 10.43, 15] : [15, 21, 34];
        const frame =
          t <= a.wind
            ? M.lerp(from, hit, t / a.wind)
            : M.lerp(hit, to, (t - a.wind) / (d - a.wind));
        this.play("Sword_Attack", frame / 36, blend * 0.99, upper);
      } else if (a.gear === 4) {
        if (t < a.wind)
          this.play("Spell_Simple_Enter", t / a.wind, blend * 0.72, true);
        else
          this.play(
            "Spell_Simple_Shoot",
            (t - a.wind) / (d - a.wind),
            blend * 0.72,
            true,
          );
      }
    } else if (k === "left" || k === "right") {
      if (a.gear === 1 || a.gear === 5) {
        // The source is a two-hit combination. Keep exactly one pass through
        // contact per simulation strike, in sync with each active frame.
        const [from, hit, to] = k === "left" ? [15, 21, 30] : [7, 10.43, 14];
        const frame =
          t <= a.wind
            ? M.lerp(from, hit, t / a.wind)
            : M.lerp(hit, to, (t - a.wind) / (d - a.wind));
        const envelope =
          M.smoothstep(t, 0, 0.098) * M.smoothstep(a.timer, 0, d * 0.32);
        this.play(
          "Sword_Attack",
          frame / 36,
          envelope * (a.gear === 1 ? 0.99 : 0.91),
          upper,
        );
      } else if (k === "left") {
        const x = Math.min(1, t / a.wind);
        this.play(
          "Punch_Jab",
          t < a.wind
            ? 0.25 * x * (1.46 - 0.46 * x)
            : impact(t, d, a.wind, 0.25),
          blend * 0.98,
          upper,
        );
      } else swing("Punch_Cross", 7 / 24, 0.98);
    } else if (
      (k === "orb" || k === "beam") &&
      (a.gear === 4 || a.job === 1 || a.job === 4)
    ) {
      swing("Spell_Simple_Shoot", 0, 0.94);
    }
  }
}
