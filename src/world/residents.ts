import { line } from "../characters/traits";
import { humanoidIds, names } from "../config/catalog";
import { Scene, Vector3 } from "three";
import { Fighter } from "../characters/fighter";
import { pose } from "../animation/pose";
import { blocked, sites } from "../physics/map";
import { cfg, t } from "../save/profile";
import type { Hud } from "../ui/hud";

const centre = [new Vector3(), new Vector3(0, 0, -45), new Vector3(36, 0, 0)];
// A local host and two short pavement patrols per destination. Doors, exits and roads stay clear.
const visits = [
  [-100.62, 5.7, -90.79, 1, 6, -101, 20, 4],
  [144.62, -11.8, 142.79, 1, 7, 152.4, -12, 4],
  [99.66, -71.72, 97.72, -81, 3.8, 86.74, -67, 7],
  [8.52, 81.16, 5.63, 81, 6, -5.7, 79, 7],
  [86.35, 44.88, 86.51, 33.5, 8, 97.54, 40, 5],
  [-51.89, 60.02, -40.46, 65, 6, -51.8, 70, 6],
  [-40.82, -15.99, -42.08, -8, 6, -35, -16.3, 5],
];
const city = centre.concat(visits.map(([x, z]) => new Vector3(x, 0, z)));
function streetLine(id: number) {
  return [
    t(
      "The steps lead under the red gate. Try them on foot.",
      "از زیر دروازهٔ قرمز پیاده برو و پله‌های باغ را بالا برو.",
    ),
    t(
      "Watch the lighthouse sweep past the sails.",
      "ببین نور فانوس چطور از روی بادبان‌ها رد می‌شود.",
    ),
    t(
      "The telescope moves. Fly above the dome for a closer look.",
      "تلسکوپ می‌چرخد. از بالای گنبد بهتر می‌بینی.",
    ),
    t(
      "The best view of the fair is from the rooftops to the south.",
      "از بام‌های سمت جنوب، تمام جشن پیداست.",
    ),
    t(
      "The north bridge leads straight to the observatory.",
      "از پل رو به شمال برو تا به رصدخانه برسی.",
    ),
    t(
      "Follow the lanterns west for the tea garden.",
      "فانوس‌ها را به سمت غرب دنبال کن تا به باغ چای برسی.",
    ),
    t(
      "When the bells ring, the last train can leave.",
      "اگر ناقوس‌ها به صدا دربیایند، آخرین قطار راه می‌افتد.",
    ),
  ][id - 3];
}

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
    expanded = false,
  ) {
    this.near = false;
    this.rival = undefined;
    this.talking = Math.max(0, this.talking - dt);
    (expanded ? city : ward ? centre : sites).forEach((site, id) => {
      const outer = id >= 3,
        distance = site.distanceToSquared(p.p);
      for (let j = 0; j < 3; j++) {
        const i = id * 3 + j;
        let a = this.people.get(i);
        const limit = (outer ? 30 : 42) + (a ? 4 : 0);
        if (
          (this.rest.get(i) ?? 0) > time ||
          distance > limit * limit ||
          (cfg.quality === 0 && (j === 2 || (outer && j === 1)))
        ) {
          if (a) this.release(i);
          continue;
        }
        const target = site.clone();
        if (outer) {
          if (j) {
            const route = visits[id - 3],
              k = (j - 1) * 3 + 2;
            target.set(
              route[k],
              0,
              route[k + 1] + Math.sin(time * 0.38 + i) * route[k + 2],
            );
          }
        } else if (j) {
          target.x += (j === 1 ? 1 : -1) * (ward ? 7 : 10);
          target.z += Math.sin(time * 0.45 + i) * 9;
        } else {
          target.x += 2.4;
          target.z += 6;
        }
        if (!a) {
          a = new Fighter(
            humanoidIds[
              (ward ? 3 : 0) + ((i + p.id + 1 + (outer ? id : 0)) % 3)
            ],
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
              outer && !j
                ? names(a.id) + " • " + streetLine(id)
                : a.id >= 3 && (ward || j !== 0)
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
        if (ward && a.v.lengthSq() > 0) {
          const prevX = a.p.x,
            prevZ = a.p.z;
          a.p.x += a.v.x * dt;
          if (blocked(a.p)) a.p.x = prevX;
          a.p.z += a.v.z * dt;
          if (blocked(a.p)) a.p.z = prevZ;
        } else a.p.addScaledVector(a.v, dt);
        a.root.visible = dist < (cfg.quality === 0 ? 22 : 36);
        if (a.root.visible) pose(a, time, dt);
      }
    });
  }
}
