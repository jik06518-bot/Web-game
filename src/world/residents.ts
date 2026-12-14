import { line } from "../characters/traits";
import { humanoidIds, names } from "../config/catalog";
import { Scene, Vector3 } from "three";
import { Fighter } from "../characters/fighter";
import { pose } from "../animation/pose";
import { sites } from "../physics/map";
import { cfg, t } from "../save/profile";
import type { Hud } from "../ui/hud";

/** Only residents in the current district get a rig. */
export class Residents {
  people = new Map<number, Fighter>();
  talking = 0;
  near = false;
  rival?: Fighter;
  rest = new Map<number, number>();
  constructor(private scene: Scene) {}
  release(i: number) {
    const actor = this.people.get(i);
    if (!actor) return;
    this.scene.remove(actor.root);
    actor.avatar?.dispose();
    this.people.delete(i);
  }
  clear() {
    this.rest.clear();
    this.rival = undefined;
    this.talking = 0;
    this.people.forEach((_, i) => this.release(i));
  }
  update(
    p: Fighter,
    dt: number,
    time: number,
    interact: boolean,
    hud: Hud,
    ward = false,
    fighting = false,
  ) {
    this.near = false;
    this.rival = undefined;
    this.talking = Math.max(0, this.talking - dt);
    (ward
      ? [new Vector3(), new Vector3(0, 0, -45), new Vector3(36, 0, 0)]
      : sites
    ).forEach((site, id) => {
      for (let j = 0; j < 3; j++) {
        const i = id * 3 + j;
        if ((this.rest.get(i) ?? 0) > time || site.distanceTo(p.p) > 42) {
          this.release(i);
          continue;
        }
        if (j === 2 && cfg.quality === 0) {
          this.release(i);
          continue;
        }
        let a = this.people.get(i);
        const target = site
          .clone()
          .add(
            j
              ? new Vector3(
                  (j === 1 ? 1 : -1) * (ward ? 7 : 10),
                  0,
                  Math.sin(time * 0.45 + i) * 9,
                )
              : new Vector3(2.4, 0, 6),
          );
        if (!a) {
          a = new Fighter(
            humanoidIds[(ward ? 3 : 0) + ((i + p.id + 1) % 3)],
            true,
          );
          a.p.copy(target);
          this.people.set(i, a);
          this.scene.add(a.root);
          a.root.scale.multiplyScalar(1.02 + j * 0.036);
        }
        const dist = p.p.distanceTo(a.p),
          danger =
            dist < 7 &&
            (fighting ||
              p.charge > 0 ||
              p.action === "burst" ||
              p.action === "beam" ||
              (p.flight && p.v.length() > 9));
        if (dist < 3.01 && !fighting && !this.rival) this.rival = a;
        a.v.copy(target).sub(a.p).multiplyScalar(3).clampLength(0, 2.1);
        if (danger) {
          a.v.copy(a.p).sub(p.p);
          a.v.y = 0;
          a.v.normalize().multiplyScalar(6);
        } else if (dist < 3.6) {
          this.near = true;
          a.face(p.p);
          a.v.setScalar(0);
          if (!fighting && interact && !this.talking) {
            this.talking = 3;
            hud.say(
              a.id >= 3 && (ward || j !== 0)
                ? names(a.id) + " • " + line(a.id)
                : ward
                  ? [
                      t(
                        "The clock never strikes twelve. Want to spar?",
                        "این ساعت هیچ‌وقت دوازده نمی‌زند. دوئل کنیم؟",
                      ),
                      t(
                        "The bells remember our names.",
                        "ناقوس‌ها اسممان را به یاد دارند.",
                      ),
                      t(
                        "Race me around the fountain!",
                        "تا آب‌نما مسابقه بدهیم!",
                      ),
                    ][a.id]
                  : [
                      t(
                        "Gold dots mark shards. Fly with F, climb with Space.",
                        "نقطه‌های طلایی را دنبال کن. F پرواز و فاصله صعود است.",
                      ),
                      t(
                        "Cross the east road at 20 m.",
                        "در ارتفاع ۲۰ متری از جادهٔ شرقی بگذر.",
                      ),
                      t(
                        "Look above the sanctuary crest.",
                        "بالای نشان معبد را ببین.",
                      ),
                    ][id],
              3,
            );
            p.energy = 100;
          }
        } else if (a.v.length() > 0.12) a.face(a.p.clone().add(a.v));
        a.p.addScaledVector(a.v, dt);
        a.root.visible = dist < (cfg.quality === 0 ? 22 : 36);
        if (a.root.visible) pose(a, time, dt);
      }
    });
  }
}
