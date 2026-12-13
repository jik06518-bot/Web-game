import { Scene, Vector3, Color } from "three";
import { Fighter } from "../characters/fighter";
import { pose } from "../animation/pose";
import { sites } from "../physics/map";
import { t } from "../save/profile";
import type { Hud } from "../ui/hud";

/** Only residents in the current district get a rig. */
export class Residents {
  people = new Map<number, Fighter>();
  talking = 0;
  near = false;
  constructor(private scene: Scene) {}
  release(i: number) {
    const actor = this.people.get(i);
    if (!actor) return;
    this.scene.remove(actor.root);
    actor.mat.dispose();
    this.people.delete(i);
  }
  clear() {
    this.people.forEach((_, i) => this.release(i));
  }
  update(p: Fighter, dt: number, time: number, interact: boolean, hud: Hud) {
    this.near = false;
    this.talking = Math.max(0, this.talking - dt);
    sites.forEach((site, id) => {
      for (let j = 0; j < 3; j++) {
        const i = id * 3 + j;
        if (site.distanceTo(p.p) > 42) {
          this.release(i);
          continue;
        }
        let a = this.people.get(i);
        const target = site
          .clone()
          .add(
            j
              ? new Vector3(
                  (j === 1 ? 1 : -1) * 10,
                  0,
                  Math.sin(time * 0.45 + i) * 9,
                )
              : new Vector3(-2, 0, 6),
          );
        if (!a) {
          a = new Fighter(i % 3, true);
          a.p.copy(target);
          this.people.set(i, a);
          this.scene.add(a.root);
          a.root.scale.multiplyScalar(0.84 + j * 0.045);
          a.mat.uniforms.colors.value[2] = new Color(
            [0xffae76, 0x459caf, 0x95ecb4][j],
          );
          a.mat.uniforms.colors.value[3] = new Color(
            [0x6fffdb, 0xdaf1ff, 0xff8061][j],
          );
          a.bones.Hair.scale.set(0.84, 0.72, 0.87);
          a.bones.Scarf0.visible = false;
        }
        const dist = p.p.distanceTo(a.p),
          danger =
            dist < 6 &&
            (p.charge > 0 ||
              p.action === "burst" ||
              p.action === "beam" ||
              (p.flight && p.v.length() > 9));
        a.v.copy(target).sub(a.p).multiplyScalar(3).clampLength(0, 2.1);
        if (danger) {
          a.v.copy(a.p).sub(p.p);
          a.v.y = 0;
          a.v.normalize().multiplyScalar(6);
        } else if (dist < 3.6) {
          this.near = true;
          a.face(p.p);
          a.v.setScalar(0);
          if (interact && !this.talking) {
            this.talking = 3;
            hud.say(
              [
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
        pose(a, time, dt);
      }
    });
  }
}
