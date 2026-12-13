import { Fighter } from "../characters/fighter";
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
  const up = blocked(a.p.clone().addScaledVector(dir, 1.1));
  a.flight = up || Math.abs(p.p.y - a.p.y) > 2 || !p.ground;
  if (a.flight)
    a.v.y = up
      ? 9
      : Math.sign(dir.y) * Math.min(10, Math.abs(a.p.y - p.p.y) * 3);
  a.v.x = a.v.z = 0;
  if (passive) {
    a.guard = false;
    return;
  }
  a.guard = a.phase === 1 && a.think > 0;
  if (a.guard) return;
  if (a.think <= 0) {
    a.think = 1.48 - level * 0.26 + Math.random() * 0.44;
    a.phase = Math.random() < 0.14 + 0.025 * level ? 1 : 0;
    if (a.phase) return;
    if (a.boss) a.meter += 34;
    if (a.boss && a.meter >= 100 && d < 9) {
      act(a, "burst");
      a.meter = 0;
    } else if (d < 3.1)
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
    else if (d < 36 && a.energy > 16 && Math.random() < 0.65) {
      act(a, a.id === 2 || Math.random() < 0.28 ? "beam" : "orb");
      a.energy -= 16;
    } else if (d < 6) {
      a.inv = 0.24;
      a.v.set(dir.z * 12, 0, -dir.x * 12);
      a.act("dash", 0.22);
    } else a.think = 0.28;
    return;
  }
  const speed = d > 2.16 ? 3.5 + level * 1.18 : 0,
    strafe =
      Math.sin(a.phase + performance.now() * 0.002) * Math.min(2, d * 0.4);
  a.v.x = dir.x * speed + dir.z * strafe;
  a.v.z = dir.z * speed - dir.x * strafe;
}
