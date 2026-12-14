import type { Fighter } from "../characters/fighter";
import type { Attack } from "../combat/rules";
import { cfg } from "../save/profile";
import { blocked } from "../physics/map";
export function duel(
  a: Fighter,
  p: Fighter,
  dt: number,
  passive: boolean,
  act: (a: Fighter, key: Attack) => void,
) {
  if (a.dead || a.stun || a.busy) return;
  const dir = p.p.clone().sub(a.p),
    d = dir.length(),
    level = cfg.difficulty;
  a.face(p.p);
  dir.normalize();
  if (passive) {
    a.guard = false;
    a.flight = false;
    a.v.x = a.v.z = 0;
    return;
  }
  const up = blocked(a.p.clone().addScaledVector(dir, 1.1));
  a.flight = up || Math.abs(p.p.y - a.p.y) > 2 || !p.ground;
  if (a.flight)
    a.v.y = up
      ? 9
      : Math.sign(dir.y) * Math.min(10, Math.abs(a.p.y - p.p.y) * 3);
  a.v.x = a.v.z = 0;

  const ranged = a.job === 1 || a.job === 4 || a.id === 2;
  const desperate = a.boss && a.hp < a.max * 0.45;
  if (desperate && a.form !== 3) {
    a.setForm(3);
    a.energy = 100;
    a.meter = 100;
    a.act("form", 0.65);
    a.inv = 0.48;
    return;
  }
  const armored = a.job === 6 || a.boss;
  const clearShot = () => {
    const sample = a.p.clone();
    for (let distance = 1.4; distance < d - 0.6; distance += 1.2) {
      sample.copy(a.p).addScaledVector(dir, distance);
      sample.y += 1.25;
      if (blocked(sample)) return false;
    }
    return true;
  };
  const threatened = (p.strike && d < 3.6) || (p.charge > 0.42 && d < 17);
  if (
    level > 0 &&
    !a.dodgeDelay &&
    threatened &&
    a.stamina > 28 &&
    Math.random() < dt * (2 + 3 * level)
  ) {
    a.stamina -= 25;
    a.dodgeDelay = 3.6 - level * 0.6;
    if (armored || (!p.charge && a.tactic % 2 === 0)) {
      a.phase = 1;
      a.think = 0.22 + level * 0.035;
      a.guard = true;
      a.blockTime = 0;
    } else {
      const side = a.tactic % 2 ? 1 : -1;
      a.guard = false;
      a.v.set(dir.z * side * 13, 0, -dir.x * side * 13);
      a.inv = 0.2;
      a.act("dash", 0.23);
      a.think = 0.23;
    }
    return;
  }
  a.guard = a.phase === 1 && a.think > 0;
  if (a.guard) return;
  if (a.think <= 0) {
    a.tactic++;
    a.think = (desperate ? 1.12 : 1.48) - level * 0.26 + Math.random() * 0.44;
    a.phase = Math.random() < 0.14 + 0.025 * level ? 1 : 0;
    if (a.phase) return;
    if (a.boss) a.meter += desperate ? 46 : 34;
    if (a.boss && a.meter >= 100 && d < 9) {
      act(a, "burst");
      a.meter = 0;
    } else if (d < 3.1 && a.id === 5 && a.tactic % 2 === 0)
      act(a, a.ground ? "launch" : "slam");
    else if (d < 3.1)
      act(
        a,
        a.id === 1
          ? "launch"
          : a.id === 2
            ? "kick"
            : Math.random() < 0.5
              ? "right"
              : "left",
      );
    else if (
      d < 36 &&
      a.energy > 16 &&
      Math.random() < (ranged ? 0.92 : 0.57) &&
      clearShot()
    ) {
      act(a, a.id === 2 || Math.random() < 0.28 ? "beam" : "orb");
      a.energy -= 16;
    } else if (d < 6) {
      a.inv = 0.24;
      a.v.set(dir.z * 12, 0, -dir.x * 12);
      a.act("dash", 0.22);
    } else a.think = 0.28;
    return;
  }
  const retreat =
    (ranged && d < 5 && a.energy > 20) ||
    (a.hp < a.max * 0.25 && d < 4 && a.tactic % 3 === 1);
  const closeIn = d > (ranged && a.energy > 21 && !up ? 9 : 2.16);
  const speed = retreat ? -3.4 : closeIn ? 3.5 + level * 1.18 : 0,
    strafe = (a.tactic % 2 ? 1 : -1) * Math.min(1.2 + level * 0.38, d * 0.33);
  a.v.x = dir.x * speed + dir.z * strafe;
  a.v.z = dir.z * speed - dir.x * strafe;
}
