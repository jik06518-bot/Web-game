import type { Fighter } from "../characters/fighter";
import { defaultJobs } from "../config/catalog";

// Called once on the release tick. Effects on the rival are separate so a miss,
// invulnerable target or successful parry never applies a status.
export function release(a: Fighter) {
  const job = a.job,
    personal = job === defaultJobs[a.id];
  if (job === 1) a.hp = Math.min(a.max, a.hp + (a.id === 9 ? 16 : 37));
  if (job === 3) a.inv = 3;
  if (personal) {
    a.special = [4, 0.82, 1.17, 2, 3, 0.9, 1.18, 1.2, 4, 1.5][a.id];
    if (a.id === 3) a.energy = 100;
    if (a.id === 6 || a.id === 8) a.stamina = 100;
    if (a.id === 8) a.dash = a.blink = 0;
  }
  return {
    range: [13, 17, 14, 9, 24, 10, 16][job],
    damage: personal
      ? [62, 46, 48, 47, 44, 90, 77, 64, 55, 48][a.id]
      : [62, 47, 70, 44, 74, 95, 78][job],
  };
}
export function status(a: Fighter, b: Fighter) {
  if (b.dead || a.job !== defaultJobs[a.id]) return;
  switch (a.id) {
    case 2:
      b.flight = false;
      b.v.multiplyScalar(0.36);
      b.v.y = 12;
      b.stun = 0.92;
      break;
    case 5:
      b.flight = false;
      b.v.y = 16;
      b.stun = 0.79;
      break;
    case 6:
      b.stamina = 0;
      b.stun = Math.max(0.87, b.stun);
      break;
    case 7:
      b.seal = 3;
      b.energy = 0;
      b.setForm(0);
      break;
    case 9:
      b.stasis = 1.48;
      b.stun = 1.52;
      b.v.setScalar(0);
      break;
  }
}

// Smaller than X powers. These only take effect on a confirmed finishing hit.
export function finishHit(a: Fighter, b: Fighter) {
  switch (a.finisher) {
    case 0:
      a.meter = Math.min(100, a.meter + 18);
      break;
    case 2:
      b.v.multiplyScalar(0.32);
      b.v.y = 12;
      b.stun = 0.82;
      break;
    case 3:
      a.hp = Math.min(a.max, a.hp + 10);
      break;
    case 4:
      a.inv = Math.max(a.inv, 0.58);
      break;
    case 5:
      b.v.y = 8;
      b.stun = 0.69;
      break;
    case 6:
      a.stamina = Math.min(100, a.stamina + 24);
      b.stamina = 0;
      b.stun = 0.77;
      break;
    case 7:
      b.energy = 0;
      b.seal = 1.15;
      b.setForm(0);
      break;
    case 8:
      a.blink = a.dash = 0;
      a.stamina = Math.min(100, a.stamina + 16);
      b.v.multiplyScalar(1.62);
      break;
    case 9:
      b.stasis = 0.63;
      b.stun = 0.74;
      b.v.setScalar(0);
      break;
  }
}
