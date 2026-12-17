import type { Battle } from "../combat/battle";
import { cfg, t, save } from "../save/profile";
import { arenaSite } from "../physics/map";
import type { Hud } from "../ui/hud";
import type { Controls } from "../input/controls";

// Timing and damage are owned by Battle. The instructor only schedules
// an attempt, reads the outcome and resets the arena between attempts.
export class Practice {
  lesson = 0;
  elapsed = 0;
  result: "" | "clear" | "miss" = "";
  retryIn = 0;
  private attacked = false;
  private hand = false;
  private lastLabel = "";
  constructor(
    private b: Battle,
    private area: number,
    private keys: Controls,
    private hud: Hud,
  ) {
    this.reset();
  }
  reset(advance = false) {
    if (advance) this.lesson = (this.lesson + 1) % 4;
    this.elapsed = 0;
    this.result = "";
    this.retryIn = 0;
    this.attacked = false;
    const b = this.b,
      p = b.player,
      e = b.enemy!;
    this.keys.reset();
    this.hud.get("hud").classList.remove("sparring");
    for (const a of [p, e]) {
      a.p.copy(arenaSite(this.area));
      a.v.setScalar(0);
      a.ground = true;
      a.dead = a.flight = a.guard = a.strike = false;
      a.setForm(0);
      a.stasis = a.special = a.seal = 0;
      a.energy = a.meter = a.stamina = 100;
      a.hp = a.max;
      a.chain = a.combo = a.link = a.recoil = a.auto = a.charge = a.cool = 0;
      a.inv = a.stun = a.dash = a.blink = a.blockTime = a.flash = a.timer = 0;
      a.action = "";
      a.wall = null;
    }
    const distance = [2.5, 1.15, 10.5, 2.2][this.lesson];
    p.p.z += distance * 0.5;
    e.p.z -= distance * 0.5;
    p.face(e.p);
    e.face(p.p);
    e.think = 9999;
    e.phase = 0;
    b.tutorial =
      b.counters =
      b.caught =
      b.clashes =
      b.chaseWindow =
      b.pursuing =
      b.counter =
      b.freeze =
      b.guardTap =
      b.power =
        0;
    b.shots = [];
    b.resetChain();
    b.finishers = 0;
    b.catchPair = undefined;
    b.following = false;
    this.hud.timer = 0;
    this.refresh();
  }
  private refresh() {
    const state = this.lesson + "-" + this.result;
    if (this.lastLabel === state) return;
    this.lastLabel = state;
    const hud = this.hud.get("hud");
    hud.dataset.lesson = String(this.lesson);
    hud.dataset.result = this.result;
    this.hud.get("lesson").textContent =
      (cfg.lessons & (1 << this.lesson) ? "✓ " : "") +
      (this.lesson + 1) +
      "/4 · " +
      [
        t("Air combo", "هوایی"),
        t("Catch", "مهار"),
        t("Clash", "تقابل"),
        t("Finisher", "ضربهٔ آخر"),
      ][this.lesson];
  }
  private finish(success: boolean) {
    this.result = success ? "clear" : "miss";
    if (success) {
      if (!(cfg.lessons & (1 << this.lesson))) {
        cfg.lessons |= 1 << this.lesson;
        save();
      }
      this.hud.say(t("Complete · Next lesson Y", "موفق شدی · درس بعد Y"), 1.41);
    } else {
      this.retryIn = 1.03;
      this.hud.say(
        this.lesson === 3
          ? t("Land two strikes before K", "پیش از K دو ضربه بزن")
          : this.lesson === 1
            ? t("Guard just before contact", "لحظهٔ برخورد دفاع کن")
            : t("Build more charge", "پرتو را بیشتر شارژ کن"),
        0.91,
      );
    }
    this.refresh();
  }
  step(dt: number) {
    const b = this.b,
      e = b.enemy;
    if (!e) return;
    if (this.result === "miss") {
      if ((this.retryIn -= dt) <= 0) this.reset();
      return;
    }
    if (this.result) return;
    this.elapsed += dt;
    if (this.lesson === 3) {
      if (b.finishers) this.finish(true);
      else if (e.dead) this.finish(false);
      return;
    }
    if (this.lesson === 0) {
      if (b.tutorial === 3) this.finish(true);
      return;
    }
    if (this.lesson === 1) {
      if (b.caught && b.counters) {
        this.finish(true);
        return;
      }
      if (b.caught && b.counter > 0) return;
      if (!this.attacked && this.elapsed >= 1.12) {
        this.hand = !this.hand;
        e.face(b.player.p);
        e.act(this.hand ? "left" : "right", 0.89, 0.57);
        this.attacked = true;
      }
      if (this.attacked && this.elapsed > 2.17) this.finish(false);
    } else {
      if (b.clashes) {
        this.finish(true);
        return;
      }
      if (!this.attacked && this.elapsed > 1.63) {
        b.act(e, "beam");
        this.attacked = true;
      }
      if (this.elapsed > 2.32) this.finish(false);
    }
  }
  prompt(spar: boolean) {
    const b = this.b,
      e = b.enemy;
    if (spar) return t("G · Stop sparring", "G · پایان مبارزه");
    if (this.result === "clear")
      return t("✓ Done · U Retry", "✓ کامل شد · تکرار U");
    if (this.result === "miss") return t("Try again…", "تلاش دوباره…");
    if (this.lesson === 3) {
      if (b.player.action === "finish") return t("Finisher", "ضربهٔ نهایی");
      return b.chain.ready
        ? t("K · Finish now", "K · ضربهٔ نهایی")
        : b.chain.hits
          ? t("J · Strike again", "J · ضربهٔ دوم")
          : t("J · Land two strikes", "J · دو ضربه بزن");
    }
    if (this.lesson === 0)
      return [
        t("K · Launch", "K · پرتاب"),
        t("J · Chase", "J · تعقیب"),
        t("K · Slam", "K · کوبش"),
        t("Air combo complete", "کمبوی هوایی کامل شد"),
      ][b.tutorial];
    if (this.lesson === 1) {
      if (b.caught) return t("J · Counter now", "J · ضدحمله");
      if (e?.strike && e.wind - (e.duration - e.timer) < 0.168)
        return t("V · Catch now!", "V · حالا دفاع کن");
      return t("Guard as the ring closes", "با جمع شدن حلقه دفاع کن");
    }
    return e?.strike
      ? t("Release E now!", "E را رها کن")
      : t("Hold E until the signal", "E را تا علامت نگه دار");
  }
}
