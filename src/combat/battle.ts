import { Catch } from "./catch";
import { climb, wallAt } from "../physics/parkour";
import { GroundChain, type Sequence } from "./chain";
import { finisherName, skill } from "../config/skills";
import { finishHit, release, status } from "./signature";
import { Vector3 } from "three";
import { Fighter } from "../characters/fighter";
import { attacks, beamPower, timing, type Attack } from "./rules";
import { defaultJobs, roster } from "../config/catalog";
import { cfg, t } from "../save/profile";
import { fx, strikeSound } from "../audio/sound";
import { blocked, move, floor, inside } from "../physics/map";
import { duel } from "../ai/duel";
import type { Controls } from "../input/controls";
import type { Hud } from "../ui/hud";
import type { Effects } from "../vfx/effects";
import type { Follow } from "../camera/follow";
const ranged = (gear: number) => gear >= 2 && gear <= 4;
export const center = (a: Fighter) => a.p.clone().add(new Vector3(0, 1.2, 0));
export class Battle {
  motor?: (player: Fighter, dt: number) => void;
  readonly chain = new GroundChain();
  private primary?: Sequence;
  private committed?: Sequence;
  finishers = 0;
  private rival: Fighter | null = null;
  get enemy() {
    return this.rival;
  }
  set enemy(target: Fighter | null) {
    if (this.rival !== target) this.resetChain();
    this.rival = target;
  }
  resetChain() {
    this.primary = this.committed = undefined;
    this.chain.clear();
    this.echoes = null;
  }
  shots: {
    pos: Vector3;
    v: Vector3;
    owner: Fighter;
    life: number;
    reflected?: boolean;
    primary?: Sequence;
    gear: number;
  }[] = [];
  stats = { hits: 0, max: 0, attempts: 0, damage: 0, dodges: 0 };
  power = 0;
  freeze = 0;
  counter = 0;
  private echoes: {
    owner: Fighter;
    target: Fighter;
    left: number;
    twin?: boolean;
    time: number;
  } | null = null;
  catchPair?: Catch;
  guardTap = 0;
  caught = 0;
  counters = 0;
  clashes = 0;
  following = false;
  chaseWindow = 0;
  pursuing = 0;
  tutorial = 0;
  comboGuide = false;
  constructor(
    public player: Fighter,
    public mode: number,
    private input: Controls,
    private hud: Hud,
    private effects: Effects,
    private camera: Follow,
  ) {}
  get unlimited() {
    return this.mode === 4 || (this.mode === 8 && cfg.infinite);
  }
  act = (a: Fighter, k: Attack, primary = false) => {
    const p = a === this.player;
    if (p) {
      this.primary =
        primary && this.enemy && !this.counter
          ? this.chain.start(a, this.enemy)
          : undefined;
      if (!this.primary) this.chain.clear();
      if (k !== "finish") this.committed = undefined;
    }
    const { length, wind } = timing(k, a.gear, p);
    a.act(k, length, wind);
    if (
      k === "left" ||
      k === "right" ||
      k === "kick" ||
      k === "launch" ||
      k === "slam" ||
      k === "finish"
    )
      strikeSound(a.gear === 1 || a.gear === 5 ? "slash" : "swish");
    a.guard = false;
    if (p) {
      this.stats.attempts++;
      this.following = false;
    }
    if (
      k === "burst" &&
      p &&
      a.job === 0 &&
      this.enemy &&
      a.p.distanceTo(this.enemy.p) < 14
    ) {
      const offset = this.enemy.p.clone().sub(a.p);
      offset.y = 0;
      const speed = Math.min(23, Math.max(0, offset.length() - 1.36) / wind);
      a.v.copy(offset.normalize().multiplyScalar(speed));
    }
    const b = p ? this.enemy : this.player;
    if (b) {
      a.face(b.p);
      const dir = b.p.clone().sub(a.p);
      if (
        !["beam", "orb", "burst"].includes(k) &&
        !(k === "finish" && ranged(a.gear)) &&
        dir.length() < 6
      ) {
        // Account for per-step deceleration during a committed approach.
        const punch = k === "left" || k === "right" || k === "finish";
        const decay = p ? 0.83 : 0.88;
        const steps = Math.ceil(wind * 60) + (p ? 1 : 0);
        const travel =
          ((1 - Math.pow(decay, steps)) / (60 * (1 - decay))) * (p ? 1 : decay);
        const gap = punch
          ? a.gear === 1 || a.gear === 5
            ? 1.32
            : 1.065
          : 1.36;
        const step = Math.min(
          18,
          Math.max(0, (dir.length() - gap) / (punch ? travel : wind)),
        );
        dir.normalize();
        a.v.x = dir.x * step;
        a.v.z = dir.z * step;
        if (b.p.y > a.p.y + 1) {
          a.flight = true;
          a.v.y = dir.y * step;
        }
      } else if (k !== "burst" || !p || a.job !== 0) a.v.set(0, 0, 0);
    }
    if (!p && k === "beam") {
      fx("charge");
      this.hud.say(t("Incoming beam!", "پرتو در راه است!"), 0.8);
    }
  };
  evade(a: Fighter, b: Fighter) {
    a.inv = 0.32;
    a.v.set(0, 0, 0);
    const dest = b.p
      .clone()
      .addScaledVector(b.root.getWorldDirection(new Vector3()), -1.6);
    if (!blocked(dest)) {
      a.p.copy(dest);
      a.face(b.p);
      a.flight = b.flight;
    }
    this.effects.burst(center(a), a.color, 1.28);
    fx("boost");
  }
  hit(a: Fighter, b: Fighter, key: Attack, base: number) {
    if (b.dead || a.dead) return;
    const p = b === this.player;
    if (b.inv > 0) {
      if (p && b.action === "dash") {
        this.stats.dodges++;
        if (b.id === 0) b.energy = Math.min(100, b.energy + 18);
        this.counter = 1;
        this.hud.say(t("Perfect dodge", "جاخالی بی‌نقص"), 0.75);
      }
      return;
    }
    if (b.form === 4 && b.energy > 22 && !b.auto) {
      this.evade(b, a);
      b.energy -= 22;
      b.auto = 2.2;
      if (p) this.stats.dodges++;
      return;
    }
    if (b.guard && b.blockTime < 0.18) {
      if (!p) this.chain.clear();
      a.stun = 0.62;
      if (b.id === 7) b.hp = Math.min(b.max, b.hp + 9);
      a.strike = false;
      const near =
        a.p.distanceTo(b.p) < 1.9 &&
        a.ground &&
        b.ground &&
        !a.flight &&
        !b.flight;
      const arm = key === "left" || key === "right" || key === "launch";
      if (arm && near) {
        this.catchPair = new Catch(
          b,
          a,
          key === "left" && a.gear !== 1 && a.gear !== 5,
        );
        this.guardTap = 0;
        strikeSound("catch");
        this.freeze = 0.052;
        this.camera.shake = 0.09;
        this.effects.impact(
          center(b).lerp(center(a), 0.5),
          b.root.getWorldDirection(new Vector3()),
          0x57ffef,
          false,
        );
        if (p) this.caught++;
      } else this.effects.burst(center(b), 0x6ae8ff, 1.64);
      fx("form");
      if (p) {
        this.counter = 1;
        this.stats.dodges++;
        this.hud.say(
          this.catchPair
            ? t("Catch · J Counter", "مهار دست · ضدحمله J")
            : t("Perfect guard", "دفاع بی‌نقص"),
          0.84,
        );
      }
      return;
    }
    const force =
      key === "launch" ||
      key === "slam" ||
      key === "burst" ||
      key === "beam" ||
      key === "finish";
    if (b.guard && key === "finish" && a.finisher === 6) b.stamina = 0;
    if (b.guard && key === "burst" && a.id === 6 && a.job === 6) b.stamina = 0;
    if (b.guard)
      b.stamina = Math.max(
        0,
        b.stamina - (force ? 64 : 24) * (b.id === 6 ? 0.69 : 1),
      );
    const guarding = b.guard && b.stamina > 0;
    if (b.guard && !guarding) {
      b.guard = false;
      b.blockTime = 0;
    }
    const amount =
      (b.job === 3 ? 0.8 : b.job === 6 && guarding ? 0.34 : 1) *
      (a.job === 5 && !["beam", "orb"].includes(key) ? 1.38 : 1) *
      base *
      (a.id === 5 && key === "slam" ? 1.4 : 1) *
      a.style[3] *
      roster[a.id][4] *
      b.style[5] *
      (p
        ? [0.53, 0.81, 1, 1.28][cfg.difficulty]
        : this.counter
          ? a.id === 1
            ? 1.9
            : 1.55
          : 1) *
      (guarding ? 0.12 : 1);
    if (this.mode !== 4 || !p) b.hp = Math.max(0, b.hp - amount);
    if (!guarding) {
      if (p) this.chain.clear();
      b.stasis = 0;
      b.stun = !b.stamina ? 0.95 : force ? 0.48 : 0.29;
      b.strike = false;
      b.charge = b.timer = 0;
      b.action = "";
      if (
        !p &&
        a.flight &&
        !b.ground &&
        ["left", "right", "kick"].includes(key)
      ) {
        b.v.y = 3.6;
        b.stun = 0.48;
      }
      if (
        !p &&
        key === "right" &&
        this.following &&
        this.tutorial === 1 &&
        !b.ground
      )
        this.tutorial = 2;
      if (key === "launch") {
        b.flight = false;
        b.v.y = 13;
        if (!p) {
          this.chaseWindow = a.id === 9 ? 0.84 : 0.69;
          b.stun = a.id === 9 ? 0.94 : 0.78;
          if (a.id === 9) b.v.y = 15;
          if (this.mode === 4 || this.comboGuide) this.tutorial = 1;
          this.hud.say(t("J • Chase", "J • تعقیب هوایی"), 0.7);
        }
      }
      if (key === "slam") {
        b.flight = false;
        b.v.y = -26;
        if (!p && this.tutorial === 2) this.tutorial = 3;
      }
      const v = b.p.clone().sub(a.p);
      v.y = 0;
      v.normalize().multiplyScalar(force ? 13 : key === "kick" ? 8 : 2);
      b.v.x = v.x;
      b.v.z = v.z;
    }
    if (!b.hp) {
      b.dead = true;
      b.flight = false;
      b.stun = 1.5;
    }
    const yaw = b.root.rotation.y;
    const bearing =
      (a.p.x - b.p.x) * Math.cos(yaw) - (a.p.z - b.p.z) * Math.sin(yaw);
    b.impactSide =
      Math.abs(bearing) > 0.18
        ? Math.sign(bearing)
        : key === "left" || key === "kick"
          ? 1
          : -1;
    b.impactRise =
      key === "launch"
        ? 1
        : key === "slam"
          ? -1
          : key === "finish"
            ? a.finisher === 5
              ? -1
              : 0.6
            : 0;
    b.recoil = 0.32;
    b.flash = 0.116;
    this.freeze = force ? 0.079 : 0.043;
    this.camera.shake = force ? 0.39 : 0.18;
    const point = center(b);
    if (!a.gear && (key === "left" || key === "right" || key === "finish"))
      point.y += key === "finish" ? 0.39 : 0.28;
    this.effects.impact(
      point,
      b.p.clone().sub(a.p).normalize(),
      guarding ? 0x67fff5 : a.color,
      force,
    );
    strikeSound(
      guarding
        ? "block"
        : force || a.gear === 5
          ? "heavy"
          : a.gear === 1
            ? "weapon"
            : "hit",
    );
    if (p) {
      this.stats.damage += amount;
      b.link = b.combo = 0;
    } else {
      if (this.counter > 0) this.counters++;
      this.counter = 0;
      a.combo++;
      a.link = 1.48;
      this.stats.max = Math.max(this.stats.max, a.combo);
      this.stats.hits++;
      a.meter = Math.min(100, a.meter + (a.id === 2 ? 21 : 15));
      a.energy = Math.min(100, a.energy + 5);
    }
    return !guarding;
  }
  resolve(a: Fighter, b: Fighter | null) {
    if (a.dead || a.stun || !a.strike || a.duration - a.timer < a.wind) return;
    a.strike = false;
    const k = a.action as Attack;
    if (
      a === this.player &&
      !a.gear &&
      a.ground &&
      !a.flight &&
      (k === "left" || k === "right" || k === "finish")
    )
      a.v.x = a.v.z = 0;
    const mark = a === this.player ? this.primary : undefined;
    if (a === this.player) this.primary = undefined;
    const start = center(a),
      end = b
        ? center(b)
        : start
            .clone()
            .addScaledVector(a.root.getWorldDirection(new Vector3()), 25);
    const delta = end.clone().sub(start),
      d = delta.length(),
      dir = delta.normalize();
    if (k === "orb") {
      this.shots.push({
        pos: start,
        primary: mark,
        gear: a.gear,
        v: dir.multiplyScalar(a.gear === 2 ? 47 : a.gear === 4 ? 23 : 35),
        owner: a,
        life: 1.4,
      });
      fx("orb");
      return;
    }
    let damage: number = attacks[k][0],
      range: number = attacks[k][3];
    if (k === "finish") {
      const committed = this.committed;
      this.committed = undefined;
      if (!b || !this.chain.valid(a, b, committed)) return;
      const id = a.finisher;
      const reach = [3.8, 4.7, 24, 32, 21, 4.35][a.gear];
      const ray = start.clone();
      range = reach;
      // Do not turn a ranged finisher into a way to shoot through city walls.
      for (let r = 0.25; r < Math.min(d, reach); r += 0.25) {
        if (blocked(ray.copy(start).addScaledVector(dir, r))) {
          range = r;
          break;
        }
      }
      const target = start.clone().addScaledVector(dir, Math.min(d, range));
      this.effects.finisher(
        start,
        target,
        a.root.rotation.y,
        a.color,
        id,
        a.gear,
      );
      if (d > range || a.root.getWorldDirection(new Vector3()).dot(dir) < 0.18)
        return;
      damage = [33, 21, 24, 24, 26, 28, 30, 27, 25, 23][id] ?? damage;
      if (!this.hit(a, b, k, damage)) return;
      this.finishers++;
      a.chain = 0;
      this.hud.say(finisherName(id), 0.69);
      if (!b.dead) {
        finishHit(a, b);
        if (id === 1)
          this.echoes = {
            owner: a,
            target: b,
            left: 1,
            time: 0.135,
            twin: true,
          };
        if (id === 2) this.chaseWindow = 0.68;
      }
      return;
    }
    if (k === "beam") {
      const beam = beamPower(a === this.player ? this.power : 0.94);
      damage = beam.damage * (a.job === 4 ? 1.28 : 1);
      range = beam.range;
      for (let r = 0.25; r < range; r += 0.4)
        if (blocked(start.clone().addScaledVector(dir, r))) {
          range = r;
          break;
        }
      if (
        b &&
        d <= range &&
        ((b.action === "beam" && b.strike) || b.charge > 0.45)
      ) {
        const mid = start.clone().lerp(end, 0.5);
        this.effects.ray(start, mid, beam.radius, a.color);
        this.effects.ray(end, mid, beam.radius, b.color);
        this.effects.burst(mid, 0xffcb28, 5);
        this.chain.clear();
        this.hud.say(t("Beam clash!", "تقابل پرتوها!"));
        // Judge the current charge or the beam in flight, never leftover
        // energy or the previous beam. A held beam pays its cost here.
        const held = this.player.charge;
        const heroWins = (held || this.power) >= 0.94;
        if (held)
          this.player.energy = Math.max(
            0,
            this.player.energy -
              beamPower(held).energy * (this.player.id === 3 ? 0.73 : 1),
          );
        b.strike = false;
        b.charge = 0;
        fx("beam");
        const foe = this.enemy!;
        if (heroWins) {
          this.clashes++;
          this.hit(this.player, foe, "beam", 45);
        } else this.hit(foe, this.player, "beam", 28);
        this.power = 0;
        this.freeze = 0.144;
        this.camera.shake = 0.41;
        return;
      }
      const target = start.clone().addScaledVector(dir, range);
      this.effects.ray(start, target, beam.radius, a.color);
      fx("beam");
      if (range < beam.range) this.effects.burst(target, a.color, 2);
    } else if (k === "burst") {
      const cast = release(a);
      range = cast.range;
      damage = cast.damage;
      this.effects.signature(
        start,
        a.root.rotation.y,
        a.job,
        a.color,
        1,
        a.job === defaultJobs[a.id] ? a.id : -1,
      );
      if (a.job === 6 || a.job === 0)
        this.effects.ray(start, end, 0.22, a.color);
      fx("beam");
    } else {
      if (a.gear === 1 || a.gear === 5) {
        range += a.gear === 1 ? 1.7 : 0.8;
        damage *= a.gear === 5 ? 1.7 : 1.22;
      }
      if (
        a.gear === 1 ||
        a.gear === 5 ||
        k === "launch" ||
        k === "slam" ||
        k === "kick"
      )
        this.effects.arc(start, a.root.rotation.y, a.color, k, a.gear);
    }
    if (!b || d > range || b.dead) {
      this.chain.contact(a, b, mark, false);
      return;
    }
    if (k !== "beam" && k !== "burst") {
      const facing = a.root.getWorldDirection(new Vector3());
      if (facing.dot(dir) < 0.18 || Math.abs(a.p.y - b.p.y) > 2.24) {
        this.chain.contact(a, b, mark, false);
        return;
      }
    }
    const landed = this.hit(a, b, k, damage);
    this.chain.contact(a, b, mark, !!landed);
    if (landed && k === "burst") {
      status(a, b);
      if (!b.dead && a.job === defaultJobs[a.id]) {
        if (a.id === 1)
          this.echoes = { owner: a, target: b, left: 2, time: 0.16 };
        if (a.id === 2 && a === this.player) {
          this.chaseWindow = 0.83;
          this.hud.say(t("J · Chase", "J · تعقیب"), 0.8);
        }
      }
    }
  }
  control(dt: number) {
    const p = this.player,
      e = this.enemy,
      i = this.input,
      cam = this.camera;
    const held = (s: string) => i.hold("Key" + s),
      tap = (s: string) => i.tap("Key" + s);
    p.roaming =
      !e &&
      (this.mode === 1 ||
        this.mode === 9 ||
        this.mode === 10 ||
        this.mode === 11);
    const guardPress = i.edge("KeyV");
    if (tap("Q")) cam.locked = !cam.locked;
    if (i.camera.lengthSq() > 0.00001) {
      cam.steer(i.camera.x, i.camera.y);
      i.camera.set(0, 0);
    }
    if (this.unlimited) p.energy = p.meter = 100;
    if (p.stun || p.dead) {
      this.guardTap = 0;
      p.wall = null;
      p.guard = false;
      p.v.x *= 0.95;
      p.v.z *= 0.95;
      return;
    }
    const dir = new Vector3(i.move.x, 0, i.move.y).applyAxisAngle(
      new Vector3(0, 1, 0),
      cam.locked && e
        ? Math.atan2(p.p.x - e.p.x, p.p.z - e.p.z)
        : cam.movementYaw(i.move.lengthSq() > 0.01),
    );
    if (p.wall) {
      climb(p, i.move.x, i.move.y, i.tap("Space") || !cfg.parkour, dt);
      return;
    }
    // Attack again during launch recovery to pursue. Keep the path in the motor.
    if (
      e &&
      !e.dead &&
      this.chaseWindow > 0 &&
      this.chaseWindow < 0.6 &&
      p.stamina >= 12 &&
      e.p.distanceTo(p.p) < 14 &&
      (tap("J") || held("J"))
    ) {
      this.chaseWindow = 0;
      this.pursuing = 0.21;
      p.stamina -= 12;
      p.flight = true;
      p.guard = false;
      p.act("pursue", 0.225);
      p.inv = 0.15;
      cam.locked = true;
      this.effects.burst(center(p), p.color);
      fx("boost");
    }
    if (this.pursuing > 0 && e && !e.dead) {
      this.pursuing = Math.max(0, this.pursuing - dt);
      const target = e.p.clone().sub(p.p);
      const flat = new Vector3(target.x, 0, target.z).normalize();
      target.addScaledVector(flat, -1.45).addScaledVector(e.v, 0.045);
      p.v
        .copy(target)
        .multiplyScalar(1 / Math.max(0.049, this.pursuing))
        .clampLength(0, 39);
      p.face(e.p);
      this.effects.add("orb", center(p), p.color, 0.37, 0.15, 0.25);
      if (!this.pursuing) {
        this.act(p, "right");
        this.following = true;
      }
      return;
    }
    if (!p.dash && (p.stamina >= 21 || (p.id === 8 && p.special)) && tap("Z")) {
      if (dir.lengthSq() < 0.02)
        dir.copy(p.root.getWorldDirection(new Vector3()));
      this.chain.clear();
      p.act("dash", 0.19);
      strikeSound("dash");
      p.inv = 0.25;
      p.dash = p.id === 8 && p.special ? 0.235 : p.job === 0 ? 0.37 : 0.63;
      if (!(p.id === 8 && p.special)) p.stamina -= 21;
      p.v.copy(dir.normalize().multiplyScalar(29));
      p.charge = 0;
      fx("boost");
    }
    // A confirmed K during the second attack's recovery belongs to the
    // combat clock. Slow weapons can recover after the raw input expires.
    if (this.chain.ready && i.tap("KeyK")) this.chain.queued = true;
    if (p.busy) {
      if (p.action === "vault") return;
      if (p.action === "burst" && p.job === 0 && p.strike) return;
      if (p.action === "dash") {
        this.effects.add("orb", center(p), p.color, 0.43, 0.2, 0.26);
        return;
      }
      p.v.x *= 0.83;
      p.v.z *= 0.83;
      if (p.flight) p.v.y *= 0.82;
      if (p.timer > 0.083 || p.strike) return;
    }
    // Flight is a toggle. A press during recovery must survive the end
    // of a charged beam, even on a slow rendering device.
    if (i.edge("KeyF")) {
      p.flight = !p.flight;
      p.v.y = p.flight ? 6 : 0;
      fx("boost");
    }
    if (p.ground) p.airJump = true;
    if (!p.flight && i.tap("Space") && (p.ground || p.airJump)) {
      if (!p.ground) {
        p.airJump = false;
        this.effects.add("ring", p.p, p.color, 0.95, 0.29).rotation.x =
          Math.PI / 2;
      }
      p.v.y = p.ground ? 9 : 8.2;
      fx("boost");
    }
    if (p.flight) {
      const y = i.hold("Space") ? 1 : held("C") ? -1 : 0;
      p.v.y += (y * 15 - p.v.y) * Math.min(1, dt * 10);
      if (y < 0 && p.ground) p.flight = false;
    }
    // A quick touch may be released between consecutive simulation ticks.
    if (guardPress) this.guardTap = 0.172;
    const riposte = this.counter > 0 && i.queue.has("KeyJ");
    p.guard =
      !riposte &&
      (held("V") || this.guardTap > 0) &&
      p.stamina > 0 &&
      !p.charge;
    p.blockTime = p.guard ? p.blockTime + dt : 0;
    // Reuse descend on foot for players without an analogue stick.
    const walk = p.roaming && p.ground && !p.flight && !p.guard && held("C");
    if (walk) dir.clampLength(0, 0.25);
    const fast =
      !walk &&
      (i.hold("ShiftLeft") ||
        i.hold("ShiftRight") ||
        i.stick.length() > 0.91) &&
      p.stamina > 1;
    const speed =
      (p.guard ? 2 : p.flight ? (fast ? 32 : 12) : fast ? 23 : 7) *
      p.style[4] *
      roster[p.id][5];
    if (
      !p.flight &&
      cfg.parkour &&
      p.stamina > 10 &&
      (fast || !p.ground) &&
      dir.length() > 0.3
    ) {
      p.wall = wallAt(p.p, dir);
      if (p.wall) {
        p.v.set(0, 0, 0);
        p.ground = false;
        cam.locked = false;
        cam.yaw = Math.atan2(p.wall.normal.x, p.wall.normal.z);
        cam.pitch = -0.1;
        this.hud.say(
          t("Wall run • Jump to leap", "دیوارنوردی • برای جدا شدن بپر"),
          1.4,
        );
        return;
      }
    }
    if (fast && dir.length() && !(p.special && p.id === 0))
      p.stamina = Math.max(0, p.stamina - dt * 27);
    const traction =
      1 - Math.exp(-dt * (p.flight ? 14 : dir.lengthSq() ? 25 : 36));
    p.v.x += (dir.x * speed - p.v.x) * traction;
    p.v.z += (dir.z * speed - p.v.z) * traction;
    if (cam.locked && e) p.face(e.p);
    else if (dir.lengthSq() > 0.01) {
      const turn = Math.atan2(dir.x, dir.z) - p.root.rotation.y;
      p.root.rotation.y +=
        Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * 22));
    }
    if (p.guard) {
      this.chain.clear();
      return;
    }
    const blinkCost = p.id === 8 ? 9 : 18;
    if (tap("T") && !p.blink && p.energy >= blinkCost) {
      this.chain.clear();
      p.blink = p.job === 2 ? 0.36 : 0.86;
      p.energy -= blinkCost;
      if (e && cam.locked && p.p.distanceTo(e.p) < 40) this.evade(p, e);
      else {
        const step =
          dir.lengthSq() > 0
            ? dir.clone().normalize()
            : p.root.getWorldDirection(new Vector3());
        const from = center(p);
        for (let n = 0; n < 36; n++) {
          const q = p.p.clone().addScaledVector(step, 0.4);
          if (blocked(q) || !inside(q)) break;
          p.p.copy(q);
        }
        this.effects.ray(from, center(p), 0.08, p.color);
        this.effects.burst(center(p), p.color);
        p.inv = 0.17;
        fx("boost");
      }
      return;
    }
    if (!p.cool && tap("R") && p.energy >= 7) {
      this.chain.clear();
      p.setForm((p.form + 1) % 6);
      p.energy -= 7;
      p.cool = 0.79;
      p.act("form", 0.55);
      p.inv = 0.44;
      p.charge = 0;
      this.effects.burst(center(p), p.color, 4 + p.form * 0.6);
      fx("form");
      this.hud.say(t(p.style[0], p.style[1]), 0.9);
      return;
    }
    if (held("E") && p.energy >= 14) {
      if (!p.charge) fx("charge");
      p.charge = Math.min(p.charge + dt, 1.6, (p.energy - 14) / 20 + 0.0001);
      if (e) p.face(e.p);
      this.effects.charge(
        center(p),
        p.root.getWorldDirection(new Vector3()),
        p.color,
        p.charge / 1.6,
        p.charge,
      );
      return;
    }
    if (p.charge || (tap("E") && p.energy >= 14)) {
      this.power = p.charge;
      p.energy = Math.max(
        0,
        p.energy - beamPower(p.charge).energy * (p.id === 3 ? 0.73 : 1),
      );
      p.charge = 0;
      i.tap("KeyE");
      this.act(p, "beam");
    } else if (tap("X") && p.meter >= 100) {
      p.meter = 0;
      p.inv = 0.65;
      if (e && p.job === 2) this.evade(p, e);

      this.hud.say(skill(p.id, p.job)[0], 1.3);
      this.act(p, "burst");
      if (p.job === 1 || p.job === 4) p.v.y = 7;
    } else if ((tap("L") || held("L")) && p.energy >= 9) {
      p.energy -= 9;
      this.act(p, "orb");
    } else if (this.chain.queued || tap("K")) {
      this.committed = this.chain.consume(p, e);
      this.act(p, this.committed ? "finish" : p.ground ? "launch" : "slam");
    } else if (tap("J") || held("J")) {
      if ([2, 3, 4].includes(p.gear) && p.energy >= 6) {
        p.energy -= 6;
        if (p.gear === 3) {
          this.power = 0.32;
          this.act(p, "beam", true);
        } else this.act(p, "orb", true);
        return;
      }
      const key = (["left", "right", "kick", "launch"] as const)[p.chain++ % 4];
      this.act(p, key, key !== "launch");
      p.link = 0.86;
    }
  }
  step(dt: number) {
    const p = this.player,
      e = this.enemy;
    this.chain.advance(p, e, dt);
    this.chaseWindow = Math.max(0, this.chaseWindow - dt);
    if (p.stun || !e || e.dead) this.chaseWindow = this.pursuing = 0;
    this.counter = Math.max(0, this.counter - dt);
    this.guardTap = Math.max(0, this.guardTap - dt);
    if (this.catchPair && (!e || this.catchPair.advance(dt)))
      this.catchPair = undefined;
    p.tick(dt);
    e?.tick(dt);
    this.control(dt);
    if (e) {
      if (e.stun) {
        e.v.x *= 0.95;
        e.v.z *= 0.95;
      }
      if (e.guard) e.blockTime += dt;
      else e.blockTime = 0;
      duel(
        e,
        p,
        dt,
        (this.mode === 4 || this.mode === 8 || this.comboGuide) && e.think > 50,
        this.act,
      );
      if (e.busy && !e.stun && e.action !== "dash") {
        e.v.x *= 0.88;
        e.v.z *= 0.88;
      }
      const falling = e.v.y < -17 && !e.ground;
      if (!e.stasis) move(e, dt);
      if (
        e.ground &&
        this.tutorial > 0 &&
        this.tutorial < 3 &&
        !this.chaseWindow
      )
        this.tutorial = 0;
      if (falling && e.ground) {
        this.effects.wave(
          e.p.clone().add(new Vector3(0, 0.086, 0)),
          e.color,
          4.2,
        );
        this.effects.burst(center(e), e.color, 2.4);
        this.camera.shake = 0.34;
        e.stun = Math.max(e.stun, 0.43);
        fx("hit");
      }
      // During a short punch step, finish closing the gap along the original
      // facing. The motor still owns collisions. Never home onto a sidestep.
      const close =
        !p.gear &&
        p.ground &&
        e.ground &&
        !p.flight &&
        !e.flight &&
        !p.stun &&
        !p.dead &&
        !e.dead &&
        !this.catchPair &&
        (p.action === "left" || p.action === "right" || p.action === "finish");
      const separation = e.p.distanceTo(p.p);
      if (close && p.strike && separation < 3.05) {
        const facing = p.root.getWorldDirection(new Vector3());
        const ahead = facing.dot(e.p.clone().sub(p.p));
        if (ahead > separation * 0.9) {
          const frames =
            1 + Math.max(0, Math.ceil((p.wind - p.duration + p.timer) / dt));
          // The jab reaches further. Leave extra room for heavy armor.
          const gap =
            p.action === "left"
              ? 0.94
              : (p.action === "finish" ? 0.765 : 0.8) +
                (e.id === 5 || e.id === 4 || e.id === 6 ? 0.1 : 0);
          const reach = p.rig === 2 ? 0.042 : 0;
          const speed = Math.min(
            23,
            Math.max(0, ahead - gap + reach) / (frames * dt),
          );
          p.v.x = facing.x * speed;
          p.v.z = facing.z * speed;
        }
      }
      if (separation < (close ? 0.735 : 1.17) && !e.dead && !this.catchPair) {
        const n = e.p.clone().sub(p.p);
        n.y = 0;
        if (n.lengthSq() < 0.0001) n.z = -1;
        n.normalize();
        if (!e.stasis) e.v.addScaledVector(n, 3);
        p.v.addScaledVector(n, -2);
      }
    }
    if (!p.stasis) {
      if (this.motor) this.motor(p, dt);
      else if (!p.wall) move(p, dt);
    }
    const echoes = this.echoes;
    if (echoes) {
      const { owner, target } = echoes;
      if (
        !e ||
        owner.dead ||
        target.dead ||
        (!echoes.twin && !owner.special) ||
        (owner !== e && target !== e)
      )
        this.echoes = null;
      else if ((echoes.time -= dt) <= 0) {
        const point = center(target);
        this.effects.arc(
          point,
          owner.root.rotation.y + (echoes.left === 2 ? -1.5 : 1.5),
          owner.color,
          "right",
          0,
        );
        this.hit(owner, target, "orb", echoes.twin ? 12 : 9);
        echoes.time = 0.17;
        if (!--echoes.left) this.echoes = null;
      }
    }
    this.resolve(p, e);
    if (e) this.resolve(e, p);
    this.shots = this.shots.filter((s) => {
      if (s.owner !== p && s.owner !== e) return false;
      if (s.gear === 4 && e && s.owner === p)
        s.v.lerp(center(e).sub(s.pos).normalize().multiplyScalar(23), 0.22);
      s.pos.addScaledVector(s.v, dt);
      s.life -= dt;
      const target = s.owner === p ? e : p;
      if (blocked(s.pos) || s.pos.y < floor(s.pos.x, s.pos.z, s.pos.y)) {
        this.chain.contact(s.owner, target, s.primary, false);
        this.effects.burst(s.pos, s.owner.color, 1.2);
        return false;
      }
      if (target && center(target).distanceTo(s.pos) < 1) {
        if (target.special && target.id === 4) {
          // A second mirror absorbs a returned shot. Never renew a bolt indefinitely.
          if (s.reflected || s.owner.dead) {
            this.effects.burst(s.pos, target.color, 0.7);
            return false;
          }
          this.chain.contact(s.owner, target, s.primary, false);
          s.primary = undefined;
          s.reflected = true;
          s.v.copy(center(s.owner).sub(s.pos)).normalize().multiplyScalar(38);
          s.owner = target;
          s.life = 1.1;
          s.gear = 3;
          this.effects.burst(s.pos, target.color, 0.91);
          return true;
        }
        const landed = this.hit(
          s.owner,
          target,
          "orb",
          s.gear === 2 ? 10 : s.gear === 4 ? 21 : 13,
        );
        this.chain.contact(s.owner, target, s.primary, !!landed);
        return false;
      }
      if (s.life <= 0) this.chain.contact(s.owner, target, s.primary, false);
      this.effects.comet(s.pos, s.v, s.owner.color);
      return s.life > 0;
    });
  }
}
