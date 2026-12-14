import type { Fighter } from "../characters/fighter";
import { MathUtils as M } from "three";

// Strike timing is driven by the combat clock so hit stop freezes the contact pose.
export function extension(elapsed: number, wind: number, duration: number) {
  if (!wind) return Math.sin((Math.PI * elapsed) / (duration || 1));
  const contact = M.smoothstep(elapsed, wind * 0.18, wind * 0.91);
  const recover = M.smoothstep(
    elapsed,
    wind + (duration - wind) * 0.16,
    duration * 0.96,
  );
  return (
    contact -
    recover -
    0.19 * Math.sin(Math.PI * Math.min(1, elapsed / (wind * 0.48)))
  );
}
export function pose(a: Fighter, time: number, dt: number) {
  const { bones: b, action: key, guard, stun, dead, flight } = a;
  const speed = a.wall ? a.v.length() : Math.hypot(a.v.x, a.v.z);
  a.pace = M.damp(a.pace, Math.min(1, speed * 0.14), 12, dt);
  a.hover = M.damp(a.hover, flight ? 1 : 0, 10, dt);
  a.gait.advance(a, speed, dt);
  if (!b.Hips) {
    a.avatar?.update(time, dt);
    return;
  }
  const elapsed = a.duration - a.timer,
    strike = extension(elapsed, a.wind, a.duration);
  const casting = a.charge > 0 || key === "beam" || key === "orb",
    dash = key === "dash" || key === "pursue",
    kick = key === "kick" || key === "slam",
    punch = key === "left" || key === "right" || key === "launch",
    rise = key === "form" || key === "burst" || key === "win";
  const airborne = (!a.ground || flight) && !a.wall;
  const run = a.pace,
    fly = a.hover,
    sprint = M.smoothstep(speed, 9, 20),
    land = key === "land" ? strike : a.ground && !a.busy ? a.compression : 0;
  const gait = M.smoothstep(speed, 2.2, 6);

  const swing = Math.cos(a.stride + 0.31) * run * (1 - fly) * a.gait.forward;
  const breath = Math.sin(time * 2.7 + a.id),
    shift = Math.sin(time * 1.72 + a.id * 0.6);
  const ready =
    a.npc || airborne || dead || a.wall ? 0 : 1 - M.smoothstep(run, 0, 0.31);
  const magic = a.job === 1 || a.job === 4;
  const braced = guard || punch || kick || casting;
  const stance = braced && !airborne ? 1 : ready;
  const twist = (key === "left" || kick ? -1 : 1) * strike;
  const blend = 1 - Math.exp(-dt * (a.busy ? 33 : guard ? 26 : 15));
  function turn(name: string, x = 0, y = 0, z = 0) {
    const r = b[name].rotation;
    r.x += (x - r.x) * blend;
    r.y += (y - r.y) * blend;
    r.z += (z - r.z) * blend;
  }
  const lean = dead
    ? -1.42
    : stun
      ? -0.31
      : dash
        ? 1.05
        : a.wall
          ? 0.065 + (a.wall.mantle ? 0.49 : 0)
          : run * (0.18 + 0.86 * fly + 0.13 * sprint) * a.gait.forward +
            a.gait.pitch +
            land * 0.37;
  const pelvis = kick ? twist * 0.73 : -0.16 * stance + swing * 0.15;
  const torso = punch
    ? twist * 0.85
    : kick
      ? -0.52 * twist
      : guard
        ? -0.23
        : casting
          ? a.charge
            ? 0.78
            : -0.29
          : -0.26 * ready - swing * 0.4 + 0.045 * shift;
  b.Hips.position.y = M.lerp(
    b.Hips.position.y,
    1.04 +
      0.009 * breath +
      fly * breath * 0.056 +
      M.lerp(
        run * (0.044 * Math.abs(swing) - 0.066),
        -0.118 - gait * 0.032 + (0.016 + 0.029 * gait) * Math.cos(2 * a.stride),
        a.gait.weight,
      ) -
      0.075 * stance -
      (guard ? 0.08 : 0) -
      (dead ? 0.79 : 0) -
      0.17 * land,
    blend,
  );
  b.Hips.position.x =
    ready * (0.034 * shift - 0.026) + run * 0.031 * Math.cos(a.stride);
  turn(
    "Hips",
    lean,
    pelvis,
    -swing * 0.045 - a.gait.bank - 0.08 * a.gait.side * run,
  );
  turn(
    "Spine",
    stun
      ? -0.32
      : kick
        ? -0.32 * strike
        : guard
          ? 0.21
          : punch
            ? 0.16
            : 0.06 * ready + breath * 0.027,
    torso,
    stun ? 0.22 : ready * (0.045 + 0.02 * shift) - swing * 0.034,
  );
  turn(
    "Head",
    rise ? -0.2 : guard ? 0.08 : -0.86 * lean - 0.06 * ready + breath * 0.019,
    -(torso + pelvis) * 0.83 + 0.047 * shift,
    -0.04 * ready,
  );

  for (const s of [-1, 1]) {
    const side = s === 1 ? "L" : "R";
    const fist =
      (key === "left" && s > 0) ||
      ((key === "right" || key === "launch") && s < 0);
    // Opposite arm swing and a delayed heel lift keep the recovery foot clear.
    let arm = s * swing * (1.46 - 0.42 * gait) + 0.18,
      elbow = -0.34 - run * 0.86,
      spread = 0.13 + 0.028 * breath,
      inward = 0;
    let leg = -s * swing * 1.02 - 0.07 - 0.18 * run,
      knee = 0.11 + run * (0.21 + Math.max(0, -s * Math.cos(a.stride)) * 1.26),
      apart = 0.085 - run * 0.047;
    if (airborne) {
      const lift = M.clamp(a.v.y / 10, -1, 1);
      const drift = Math.sin(time * 2.7 + s) * 0.105;
      arm = 0.42 + run * 0.48 + drift - lift * 0.22;
      elbow = -0.26;
      spread = 0.58 - run * 0.35 + drift + 0.18 * Math.abs(lift);
      leg = s === 1 ? -0.78 + run * 0.81 - lift * 0.26 : 0.08 + drift;
      knee = s === 1 ? 1.14 - run * 0.65 : 0.55;
    }
    if (airborne && !flight && !dash && !stun && !dead) {
      // Lead with one knee at takeoff, open out in free fall and prepare to land.
      const rise = M.smoothstep(a.v.y, -6, 8),
        lead = s === 1;
      leg = lead ? -0.42 - 0.82 * rise : 0.12 - 0.23 * (1 - rise);
      knee = lead ? 0.65 + 0.71 * rise : 0.42 + 0.5 * rise;
      arm = lead ? 0.18 + 0.64 * rise : 0.12 - 1.42 * rise;
      spread = 0.33 + 0.52 * (1 - rise);
      elbow = -0.3 - 0.72 * rise;
    }
    if (a.npc && !airborne) {
      // Civilian steps have a shorter reach and less elbow flexion.
      const walk = 1 - gait;
      arm -= s * swing * 0.46 * walk;
      elbow += 0.32 * run * walk;
      leg += s * swing * 0.32 * walk;
      knee *= 1 - 0.44 * walk;
    }
    if (stance > 0) {
      const bend = (guard ? 0.89 : magic ? 0.37 : 0.65) + 0.047 * breath;
      knee = M.lerp(knee, bend + s * 0.07, stance);
      leg = M.lerp(leg, -0.5 * knee - s * (magic ? 0.18 : 0.265), stance);
      apart = M.lerp(apart, magic ? 0.19 : 0.285, stance);
    }
    if (ready > 0 || braced) {
      const w = braced ? 1 : ready;
      const left = s > 0;
      const loose = magic || (a.gear && !left);
      arm = M.lerp(
        arm,
        loose ? 0.16 : left ? -0.53 + 0.045 * shift : 0.03 + 0.06 * shift,
        w,
      );
      elbow = M.lerp(
        elbow,
        loose ? -0.58 : left ? -1.74 - 0.045 * breath : -2.24 - 0.07 * breath,
        w,
      );
      spread = M.lerp(spread, loose ? 0.34 : left ? 0.25 : 0.31, w);
      inward = loose ? 0 : (left ? 0.12 : 0.34) * w;
    }
    if (guard) {
      arm = -0.66;
      elbow = -1.98;
      spread = 0.18;
      inward = 0.49;
    }
    if (fist) {
      arm = -0.04 - strike * (key === "launch" ? 2.48 : 1.75);
      elbow = -1.92 * (1 - strike) - 0.05;
      spread = 0.2;
      inward = 0.26;
    }
    if (kick && s === 1) {
      leg = -2.02 * strike;
      knee = 1.23 * (1 - strike);
      arm = 0.68;
      inward = 0;
    }
    if (casting) {
      arm = a.charge ? (s > 0 ? -0.63 : 0.1) : -1.54;
      elbow = a.charge ? -1.36 : -0.06;
      spread = a.charge ? 0.63 : 0.16;
      inward = a.charge ? 0.45 : 0.31;
    }
    if (rise) {
      arm = -0.36;
      elbow = -0.17;
      spread = key === "win" ? 2.56 : 0.77 + strike;
      inward = 0;
    }
    if (key === "burst") {
      spread = [0.36, 1.63, 0.66, 1.12, 2.4, 0.32, 1.3][a.job];
      arm = -strike * (a.job === 5 ? 2.45 : 1.04);
      elbow = -0.62;
      if (magic) {
        leg = -0.55 + s * 0.34;
        knee = 0.97;
      }
    }
    if (a.wall) {
      inward = 0;
      // Alternating reaches and tucked knees while gripping a facade.
      const reach = 0.5 + 0.5 * s * Math.sin(a.stride);
      const over = a.wall.mantle
        ? M.smoothstep(a.wall.mantle.elapsed, 0, 0.24)
        : 0;
      arm = -0.68 - 1.61 * reach + over * 1.57;
      elbow = -1.8 + 1.4 * reach + 0.3 * over;
      leg = -0.58 - 1.06 * (1 - reach) - over * (s > 0 ? 0.8 : 0.3);
      knee = 0.61 + 1.35 * (1 - reach);
      spread = 0.26;
      apart = 0.33;
    }
    if (key === "vault") {
      leg = -1.05 + s * 0.51;
      knee = 1.48;
      arm = 0.48;
      spread = 0.74;
    }
    if (dash || stun || dead) {
      spread = dash ? 0.46 : 1;
      arm = dash ? 0.94 : 0.48;
      elbow = -0.26;
      inward = 0;
    }
    if (key === "pursue") {
      arm = s > 0 ? -2.69 : 0.72;
      elbow = s > 0 ? -0.2 : -1.12;
      leg = -0.34 + s * 0.45;
      knee = 0.62 - s * 0.39;
    }
    leg -= land * 0.83;
    knee += land * 1.01;
    turn("Arm" + side, arm, -s * inward, s * spread);
    turn("Elbow" + side, elbow, 0, -s * inward * 0.4);
    turn("Hand" + side, 0, guard ? 0.22 : 0, s * -0.07);
    turn("Leg" + side, leg, s * 0.12 * stance, s * apart);
    turn("Knee" + side, knee);
    turn(
      "Foot" + side,
      a.wall
        ? -0.37
        : airborne
          ? 0.54
          : -(leg + knee + lean) * (0.96 - run * 0.44),
      s * 0.08 * stance,
      -s * apart,
    );
  }
  a.avatar?.update(time, dt);
}
