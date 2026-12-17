import { MathUtils as M, Vector3 } from "three";
import { defaultJobs } from "../config/catalog";
import type { Fighter } from "../characters/fighter";
import type { Effects } from "../vfx/effects";
import { timing, type Attack } from "../combat/rules";

// Uses the same attack poses and release frames as play. No combat mutation,
// sound, profile changes or second animation loop on the selection screen.
export class Showcase {
  private stage = 0;
  private elapsed = 0;
  constructor(
    private actor: Fighter,
    private effects: Effects,
    private air: boolean | "ground",
  ) {
    effects.tick(999);
    this.start(air === "ground" ? this.primary() : air ? "launch" : "burst");
  }
  private primary(): Attack {
    const gear = this.actor.gear;
    return gear === 3
      ? "beam"
      : gear === 2 || gear === 4
        ? "orb"
        : this.stage === 0
          ? "left"
          : "right";
  }
  private start(k: Attack) {
    const a = this.actor;
    const { length, wind } = timing(k, a.gear, true);
    const slow = k === "burst" ? 1.5 : 1.28;
    a.act(k, length * slow, wind * slow);
  }
  step(dt: number) {
    const a = this.actor;
    a.tick(dt);
    this.elapsed += dt;
    const phase = this.elapsed;
    if (this.air === "ground") {
      if (!a.busy && this.stage < 2) {
        this.stage++;
        this.start(this.stage === 1 ? this.primary() : "finish");
      }
    } else if (this.air) {
      if (this.stage === 0 && phase >= 0.38) {
        this.stage++;
        a.act("pursue", 0.25);
      }
      if (this.stage === 1 && phase >= 0.6) {
        this.stage++;
        this.start("right");
      }
      if (this.stage === 2 && phase >= 0.93) {
        this.stage++;
        this.start("slam");
      }
      if (this.stage === 3 && phase >= 1.32) {
        this.stage++;
        a.act("land", 0.225);
      }
      a.p.y =
        0.51 *
        M.smoothstep(phase, 0.375, 0.63) *
        (1 - M.smoothstep(phase, 1.116, 1.33));
    } else if (a.job === 1 || a.job === 4)
      a.p.y = Math.max(0, 0.35 * Math.sin((Math.PI * phase) / a.duration));
    a.ground = a.p.y < 0.001;
    if (a.strike && a.duration - a.timer >= a.wind) {
      const o = a.p.clone().add(new Vector3(0, 1.13, 0)),
        yaw = a.root.rotation.y;
      a.strike = false;
      if (this.air === "ground") {
        const target = o
          .clone()
          .addScaledVector(a.root.getWorldDirection(new Vector3()), 1.5);
        if (this.stage === 2) {
          // A frontal studio shot has no second actor. Let the marks bloom
          // below the hero so the face and the hand pose remain visible.
          if (a.finisher === 7 || a.finisher === 9) target.copy(o).setY(0.16);
          this.effects.finisher(
            o,
            target,
            yaw,
            a.color,
            a.finisher,
            a.gear,
            true,
          );
        } else if (a.action === "beam" || a.action === "orb")
          this.effects.ray(o, target, 0.087, a.color);
        else this.effects.arc(o, yaw, a.color, a.action as Attack, a.gear);
      } else if (this.air) {
        this.effects.arc(o, yaw, a.color, a.action as Attack, a.gear);
      } else
        this.effects.signature(
          o,
          yaw,
          a.job,
          a.color,
          0.68,
          a.job === defaultJobs[a.id] ? a.id : -1,
        );
    }
    // Heavy equipment can extend the real recovery beyond the display hold.
    // Tick through it before the studio relinquishes the actor.
    if (
      this.air === "ground"
        ? this.stage < 2 || a.busy
        : phase <= (this.air ? 1.64 : 1.34) || a.busy
    )
      return false;
    a.p.y = 0;
    a.ground = true;
    return true;
  }
}
