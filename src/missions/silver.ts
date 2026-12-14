import { Vector3, Scene } from "three";
import { cfg, t, save } from "../save/profile";
import { Fighter } from "../characters/fighter";
import { pose } from "../animation/pose";
import type { Hud } from "../ui/hud";
import { fx } from "../audio/sound";

const at = (x: number, z: number, y = 0) => new Vector3(x, y, z);
const bells = [at(-13, -44), at(0, -44), at(13, -44)];
const court = [at(-6, -54), at(6, -54)];
const route = [
  [at(-3, 6)],
  [at(-39, -11)],
  [at(-30, -9)],
  [at(16, 2, 11.7)],
  [at(32, 0)],
  [at(36, 5)],
  [at(0, -25)],
  bells,
  [at(0, -51)],
  court,
];
export const melody = [2, 0, 1];
export class Silver {
  index = 0;
  people: Fighter[] = [];
  hint = "";
  close = false;
  constructor(scene: Scene) {
    [0, 1, 2].forEach((id, j) => {
      const person = new Fighter(id, true);
      person.p.copy(route[[0, 1, 4][j]][0]);
      scene.add(person.root);
      this.people.push(person);
    });
  }
  get points() {
    return route[cfg.caseStep] ?? [];
  }
  get goal() {
    return [
      t("Meet the witness", "شاهد را پیدا کن"),
      t("Find the conductor", "به ایستگاه برو"),
      t("Stop the automaton", "ماشین نگهبان"),
      t("Find the rooftop ledger", "دفتر روی بام شرقی"),
      t("Visit the fountain", "دیدار کنار آب‌نما"),
      t("Break the spell", "شکستن طلسم"),
      t("Cross the canal", "نگهبان پل"),
      t("Rose → Blue → Gold", "صورتی ← آبی ← طلایی") + " " + this.index + "/3",
      t("The royal warden", "نگهبان سلطنتی"),
      t("West • free them / East • stop time", "غرب آزادی / شرق توقف زمان"),
    ][cfg.caseStep];
  }
  advance(hud: Hud) {
    cfg.caseStep++;
    save();
    fx("clear");
    const line = [
      t(
        "Kael • My sister vanished. The last train never left.",
        "کائل • خواهرم گم شده. آخرین قطار هنوز توی ایستگاهه.",
      ),
      t(
        "Ryn • The palace stole their hours. Look for its brass guard.",
        "رین • قصر ساعت‌های عمرشان را دزدیده. نگهبان برنجی را پیدا کن.",
      ),
      t(
        "Climb the eastern café or fly to the roof.",
        "از دیوار کافهٔ شرقی بالا برو یا تا بام پرواز کن.",
      ),
      t(
        "Mira • The missing names… all signed by the gardener!",
        "میرا • اسم همهٔ گم‌شده‌ها اینجاست. با امضای باغبان!",
      ),
      t(
        "Sora • They forced my hand. My echo still guards the water.",
        "سورا • مجبورم کردند. پژواکم هنوز نگهبان آب است.",
      ),
      t(
        "Saadi • Human beings are members of one body. Remember the bells.",
        "بنی‌آدم اعضای یکدیگرند • سعدی | رمز ناقوس‌ها را به خاطر بسپار.",
      ),
      t(
        "Wake the bells in order. Rose, sky, then sunlight.",
        "ناقوس‌ها را به ترتیب بیدار کن. گل سرخ، آسمان، آفتاب.",
      ),
      t(
        "The palace clock is alive. Defeat its keeper!",
        "ساعت قصر زنده است. نگهبانش را شکست بده!",
      ),
      t(
        "Left • release the citizens. Right • freeze the palace.",
        "چپ، مردم را آزاد کن. راست، زمان قصر را متوقف کن.",
      ),
    ][cfg.caseStep - 1];
    hud.say(line, 5);
  }
  tick(
    p: Fighter,
    dt: number,
    time: number,
    key: boolean,
    hud: Hud,
    fighting: boolean,
  ) {
    const stage = cfg.caseStep;
    this.people.forEach((person, j) => {
      const target = route[[0, 1, 4][j]][0].clone();
      if (person.p.distanceTo(p.p) > 4)
        target.z += Math.sin(time * 0.4 + j) * 1.6;
      else person.face(p.p);
      person.v.copy(target).sub(person.p).clampLength(0, 1.4);
      if (person.v.length() > 0.3) person.face(target);
      person.p.addScaledVector(person.v, dt);
      person.root.visible = person.p.distanceTo(p.p) < 36;
      if (person.root.visible) pose(person, time, dt);
    });
    if (fighting) return;
    const idx = this.points.findIndex(
      (q) => q.distanceTo(p.p) < (stage === 3 ? 4.8 : 3.6),
    );
    this.close = idx !== -1;
    const letter = at(-7, 24);
    if (!cfg.lostMail && letter.distanceTo(p.p) < 4) {
      this.hint = t("G • Take the missing letter", "G • نامهٔ گمشده را بردار");
      if (key) {
        cfg.lostMail = true;
        p.meter = 100;
        save();
        hud.say(
          t(
            "A letter from the past • full awakening",
            "نامه‌ای از گذشته • بیداری کامل",
          ),
          3,
        );
      }
      return;
    }
    this.hint = "";
    if (idx < 0) return;
    const foe = new Map([
      [2, 4],
      [5, 3],
      [6, 5],
      [8, 6],
    ]).get(stage);
    if (foe !== undefined) return foe;
    if (!key) return;
    if (stage === 7) {
      if (idx !== melody[this.index]) {
        this.index = 0;
        hud.say(
          t(
            "The bells fell silent. Retry.",
            "ناقوس‌ها خاموش شدند. از نو شروع کن.",
          ),
        );
        return;
      }
      fx("form");
      if (++this.index !== 3) return;
    }
    if (stage === 9) {
      cfg.mercy = idx === 0;
      cfg.caseStep = 0;
      save();
      return -1;
    }
    this.advance(hud);
  }
}
