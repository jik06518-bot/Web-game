import { orient } from "../physics/parkour.ts";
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
  const feet = a.movement;
  feet.advance(a, dt);
  const speed = a.wall ? a.v.length() : feet.speed;
  a.pace = M.damp(a.pace, Math.min(1, speed * 0.14), 12, dt);
  a.hover = M.damp(a.hover, flight ? 1 : 0, 10, dt);
  if (!b.Hips) {
    orient(a, dt);
    a.avatar?.update(time, dt);
    return;
  }
  const elapsed = a.duration - a.timer,
    strike = extension(elapsed, a.wind, a.duration);
  const finish = key === "finish";
  const rangedFinish = finish && a.gear >= 2 && a.gear <= 4;
  const casting =
      rangedFinish || a.charge > 0 || key === "beam" || key === "orb",
    dash = key === "dash" || key === "pursue",
    kick = key === "kick" || key === "slam",
    punch =
      (finish && !rangedFinish) ||
      key === "left" ||
      key === "right" ||
      key === "launch",
    rise = key === "form" || key === "burst" || key === "win";
  const airborne = (!a.ground || flight) && !a.wall;
  const run = a.pace,
    fly = a.hover,
    sprint = M.smoothstep(speed, 9, 20),
    land = key === "land" ? strike : 0;
  const gait = M.smoothstep(speed, 2.2, 6);

  const forward = M.lerp(1, feet.forward, feet.weight);
  const strafe = feet.side * feet.weight;
  const swing = Math.sin(a.stride) * run * (1 - fly) * forward;
  const breath = Math.sin(time * 2.7 + a.id),
    shift = Math.sin(time * 1.72 + a.id * 0.6);
  const ready =
    a.npc || airborne || dead || a.wall
      ? 0
      : (1 - M.smoothstep(run, 0, 0.8)) *
        (1 - feet.weight) *
        (1 - feet.relaxed);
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
  const linked = key === "deflect" || key === "caught";
  const impact = dead
    ? 0
    : Math.pow(a.recoil / 0.32, 1.44) * (guard ? 0.42 : 1);
  const twistAway = a.impactSide * impact;
  const jolt = a.impactRise * impact;
  const lean = linked
    ? 0.28
    : dead
      ? -1.42
      : stun
        ? -0.31
        : dash
          ? 0.94 * feet.forward
          : run * (0.18 * forward + 0.86 * fly + 0.13 * sprint * forward) +
            land * 0.37;
  const pelvis = linked
    ? 0
    : kick
      ? twist * 0.73
      : -0.16 * stance + swing * 0.15 + strafe * 0.29;
  const torso = linked
    ? 0
    : punch
      ? twist * 0.85
      : kick
        ? -0.52 * twist
        : guard
          ? -0.23
          : casting
            ? a.charge
              ? 0.78
              : -0.29
            : -0.26 * ready - swing * 0.4 + 0.045 * shift - strafe * 0.47;
  b.Hips.position.y = M.lerp(
    b.Hips.position.y,
    1.04 +
      0.009 * breath +
      fly * breath * 0.056 +
      (1 - feet.weight) * run * (0.044 * Math.abs(swing) - 0.066) -
      feet.crouch -
      0.075 * stance -
      (guard ? 0.08 : 0) -
      (dead ? 0.79 : 0) -
      0.17 * land -
      0.076 * impact,
    blend,
  );
  b.Hips.position.x =
    ready * (0.034 * shift - 0.026) +
    run * 0.031 * Math.cos(a.stride) -
    twistAway * 0.066 +
    feet.sway;
  turn(
    "Hips",
    lean - jolt * 0.43,
    pelvis +
      twistAway * 0.11 -
      Math.cos(feet.cycle * Math.PI * 2) * feet.walk * 0.12,
    -swing * 0.045 - strafe * 0.087 - (dash ? feet.side * 0.69 : 0),
  );
  turn(
    "Spine",
    linked
      ? 0.126
      : stun
        ? -0.32
        : kick
          ? -0.32 * strike
          : guard
            ? 0.21
            : punch
              ? 0.16
              : 0.06 * ready + breath * 0.027,
    torso + twistAway * 0.36,
    (stun ? 0.13 : ready * (0.045 + 0.02 * shift) - swing * 0.034) +
      twistAway * 0.25,
  );
  turn(
    "Head",
    rise ? -0.2 : guard ? 0.08 : -0.86 * lean - 0.06 * ready + breath * 0.019,
    -(torso + pelvis) * 0.83 + 0.047 * shift - twistAway * 0.31,
    -0.04 * ready + twistAway * 0.19,
  );

  for (const s of [-1, 1]) {
    const side = s === 1 ? "L" : "R";
    const fist =
      (key === "left" && s > 0) ||
      ((key === "right" || key === "launch") && s < 0);
    // Opposite arm swing and a delayed heel lift keep the recovery foot clear.
    let arm = s * swing * 1.04 + 0.18,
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
    if (a.npc && !airborne) {
      // Civilian steps have a shorter reach and less elbow flexion.
      const walk = 1 - gait;
      arm -= s * swing * 0.46 * walk;
      elbow += 0.32 * run * walk;
      leg += s * swing * 0.32 * walk;
      knee *= 1 - 0.44 * walk;
    }
    if (feet.settle > 0.001 && !airborne) {
      leg -= feet.settle * (0.047 + 0.079 * s);
      knee += feet.settle * (0.059 + 0.036 * s);
      apart += feet.settle * 0.035;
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
    if (ready && !braced && !a.npc && !rise) {
      if (a.id === 6 || a.id === 5) {
        // Guard the breastplate without folding the forearm through the chest.
        arm = M.lerp(arm, s > 0 ? -0.39 : 0.13, ready);
        spread = M.lerp(spread, s > 0 ? 0.55 : 0.48, ready);
        elbow = M.lerp(elbow, s > 0 ? -1.44 : -0.78, ready);
        inward = 0.12;
      }
      if (a.gear === 4 && s < 0) {
        arm = M.lerp(arm, -0.06, ready);
        elbow = M.lerp(elbow, -1.14, ready);
        spread = M.lerp(spread, 0.42, ready);
      }
    }
    if (Math.abs(strafe) > 0.02 && !braced) {
      const cross = Math.sin(a.stride) * strafe;
      arm -= 0.16 + cross * s * 0.21;
      elbow -= 0.26 * Math.abs(strafe);
      spread += Math.abs(strafe) * 0.33 + cross * s * 0.33;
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
    if (finish) {
      // Plant the lead foot through impact. Each hand follows a separate arc.
      const id = a.finisher;
      const lead = s < 0;
      const wind = M.smoothstep(elapsed, 0, a.wind * 0.6) * (1 - strike);
      if (a.gear === 5) {
        arm = lead
          ? -0.31 - 2.42 * wind - 0.96 * strike
          : -0.42 + 0.99 * strike;
        elbow = lead ? -0.87 + 0.65 * strike : -1.02;
        spread = lead ? 0.26 : 0.85;
        knee += 0.43 * strike;
        leg -= 0.25 * strike;
      } else if (rangedFinish) {
        const elevation =
          id === 2 ? 0.82 : id === 9 ? 0.48 : id === 8 ? -0.22 : 0;
        arm = lead
          ? -0.34 - (1.26 + elevation) * strike
          : id === 3
            ? -1.38
            : -0.57 + 0.81 * strike;
        spread = lead
          ? 0.17 + 0.69 * wind
          : id === 1
            ? 1.45
            : id === 8
              ? 1.17
              : 0.66;
        elbow = lead ? -1.43 + 1.32 * strike : -0.46 - 0.61 * wind;
        inward = lead ? 0.15 : 0.1;
        if (id === 8) {
          knee += 0.37 * strike;
          leg -= 0.29 * strike;
        }
      } else if (!a.gear && lead) {
        arm = -0.18 - 1.6 * strike;
        elbow = -1.98 + 1.88 * strike;
        spread = 0.22;
        inward = 0.3;
      }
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
      // Alternating reaches and tucked knees while gripping a facade.
      const reach = 0.5 + 0.5 * s * Math.sin(a.stride);
      arm = -1.75 - 0.91 * reach;
      elbow = -0.24 - 0.75 * (1 - reach);
      leg = -0.44 - 1.08 * (1 - reach);
      knee = 0.64 + 1.01 * (1 - reach);
      spread = 0.42;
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
    if (stun && !dead) {
      arm -= impact * (s === a.impactSide ? 0.54 : 1.04);
      elbow -= impact * (s === a.impactSide ? 1.17 : 0.66);
      spread -= 0.32 * impact;
      if (airborne) {
        leg = -0.61 + jolt * 0.5 + s * 0.32;
        knee = 0.94 - s * 0.28;
      } else {
        leg -= 0.42 * impact;
        knee += 0.65 * impact;
      }
    }
    if (dash) {
      const cross = feet.side * s;
      leg = -0.46 + 0.47 * s * feet.forward - 0.41 * cross;
      knee = 0.85 - s * feet.forward * 0.63 + 0.17 * cross;
      apart = 0.31 + 0.44 * cross;
      arm = 0.77 + 0.34 * cross;
      elbow = -0.66 + 0.39 * cross;
    }
    if (linked) {
      const catching = key === "deflect";
      arm = catching ? -0.86 : -0.58;
      elbow = catching ? -1.38 : -0.58;
      spread = catching ? 0.23 : 0.49;
      leg = -0.44 + s * 0.27;
      knee = 0.74;
      inward = 0.2;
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
      airborne ? 0.54 : -(leg + knee + lean) * (0.96 - run * 0.44),
      s * 0.08 * stance,
      -s * apart,
    );
  }
  orient(a, dt);
  a.avatar?.update(time, dt);
}
