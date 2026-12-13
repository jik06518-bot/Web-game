import { orient } from "../physics/parkour";
import { Fighter } from "../characters/fighter";
export function pose(a: Fighter, time: number, dt: number) {
  const { bones: b, action: key, guard, stun, dead, flight } = a;
  const speed = a.wall ? a.v.length() : Math.hypot(a.v.x, a.v.z);
  a.pace += (Math.min(1, speed * 0.13) - a.pace) * (1 - Math.exp(-dt * 12));
  a.hover += ((flight ? 1 : 0) - a.hover) * (1 - Math.exp(-dt * 10));
  const run = a.pace,
    fly = a.hover;
  a.stride += dt * (5 + run * 9);
  const swing = Math.sin(a.stride) * run * (1 - fly),
    breath = Math.sin(time * 3.1);
  const blend = 1 - Math.exp(-dt * (a.busy ? 26 : 14));
  function turn(name: string, x = 0, y = 0, z = 0) {
    const r = b[name].rotation;
    r.x += (x - r.x) * blend;
    r.y += (y - r.y) * blend;
    r.z += (z - r.z) * blend;
  }
  const progress = 1 - a.timer / (a.duration || 1),
    strike = Math.sin(Math.PI * Math.min(1, progress * 1.15));
  const casting = a.charge > 0 || key === "beam" || key === "orb",
    dash = key === "dash";
  const kick = key === "kick" || key === "slam",
    punch = key === "left" || key === "right" || key === "launch";
  const twist = (key === "left" || kick ? -1 : 1) * strike;
  const rise = key === "form" || key === "burst" || key === "win";
  b.Hips.position.y =
    1.04 +
    0.013 * breath +
    Math.abs(swing) * 0.06 +
    fly * breath * 0.056 -
    (guard ? 0.09 : 0) -
    (dead ? 0.79 : 0) -
    (key === "land" ? 0.14 * strike : 0);
  turn(
    "Hips",
    dead ? -1.4 : stun ? -0.27 : dash ? 0.93 : run * (0.24 + 0.86 * fly),
    kick ? twist * 0.76 : 0,
  );
  turn(
    "Spine",
    stun
      ? -0.32
      : kick
        ? -0.32 * strike
        : guard
          ? 0.18
          : punch
            ? 0.12
            : breath * 0.022,
    punch ? twist * 0.74 : kick ? -0.5 * twist : guard ? 0.48 : swing * 0.23,
    stun ? 0.22 : 0,
  );
  turn(
    "Head",
    flight ? -run * 0.98 : rise ? -0.2 : guard ? 0.15 : -0.06,
    punch ? -0.38 * twist : -swing * 0.14,
  );
  for (const s of [-1, 1]) {
    const side = s === 1 ? "L" : "R";
    const fist =
      (key === "left" && s > 0) ||
      ((key === "right" || key === "launch") && s < 0);
    let arm = s * swing * 0.89 + 0.12,
      elbow = -0.36 - run * 0.51,
      spread = 0.14 + 0.025 * breath;
    let leg = -s * swing * 0.92 + 0.08,
      knee = 0.09 + Math.max(0, s * swing) * 1.18;
    if ((!a.ground || flight) && !a.wall) {
      arm = 0.42 + run * 0.48;
      elbow = -0.28;
      spread = 0.53 - run * 0.25;
      leg = s === 1 ? -0.61 + run * 0.63 : 0.08;
      knee = s === 1 ? 0.96 - run * 0.54 : 0.45;
    }
    if (guard || punch || kick) {
      arm = -0.44;
      elbow = -1.52;
      spread = 0.37;
      leg = -0.34 + s * 0.24;
      knee = 0.49;
    }
    if (guard) {
      arm = -0.8;
      elbow = -1.7;
      spread = 0.1;
    }
    if (fist) {
      arm = -0.34 - strike * (key === "launch" ? 2.29 : 1.55);
      elbow = -1.6 * (1 - strike);
      spread = 0.13;
    }
    if (kick && s === 1) {
      leg = -2.06 * strike;
      knee = 0.95 * (1 - strike);
      arm = 0.61;
    }
    if (casting) {
      arm = a.charge ? -0.18 : -1.49;
      elbow = a.charge ? -1.5 : -0.08;
      spread = a.charge ? 0.58 : 0.1;
    }
    if (rise) {
      arm = -0.36;
      elbow = -0.17;
      spread = key === "win" ? 2.56 : 0.77 + strike;
    }
    if (stun || dead) {
      spread = 1;
      arm = 0.48;
      elbow = -0.26;
    }
    if (a.gear && s === -1 && !casting && !a.wall) {
      arm -= 0.22;
      spread += 0.21;
    }
    if (key === "burst") {
      spread = [0.36, 1.63, 0.66, 1.12, 2.4, 0.32, 1.3][a.job];
      arm = -strike * (a.job === 5 ? 2.45 : 1.04);
      elbow = -0.62;
      if (a.job === 1 || a.job === 4) {
        leg = -0.55 + s * 0.34;
        knee = 0.97;
      }
    }
    if (key === "vault") {
      leg = -1.05 + s * 0.51;
      knee = 1.48;
      arm = 0.48;
      spread = 0.74;
    }
    turn("Arm" + side, arm, casting ? s * -0.16 : 0, s * spread);
    turn("Elbow" + side, elbow);
    turn("Hand" + side, 0, guard ? 0.22 : 0, s * -0.07);
    turn("Leg" + side, leg, 0, s * (0.105 + (guard || kick ? 0.18 : 0)));
    turn("Knee" + side, knee);
    turn("Foot" + side, flight ? 0.52 : -knee * 0.35);
  }
  for (let i = 0; i < 5; i++)
    turn(
      "Scarf" + i,
      (i === 0 ? 0.81 + run * (flight ? -0.35 : 0.64) : -0.16) +
        0.145 * Math.sin(time * (7 + run * 6) - i),
      0,
      i === 0 ? 0.28 : 0.12 * Math.sin(time * 5 - i),
    );
  b.Hair.rotation.z = 0.028 * Math.sin(time * 5) * (0.36 + run);
  orient(a, dt);
  a.avatar?.update(time, dt);
}
