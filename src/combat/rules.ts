export const attacks = {
  left: [10, 0.265, 0.082, 2.7],
  right: [12, 0.29, 0.098, 2.8],
  kick: [17, 0.38, 0.135, 3.15],
  launch: [21, 0.55, 0.21, 3.3],
  slam: [25, 0.49, 0.18, 3.55],
  orb: [13, 0.31, 0.114, 49],
  beam: [20, 0.54, 0.12, 29],
  finish: [29, 0.54, 0.178, 3.8],
  burst: [62, 0.83, 0.33, 13],
} as const;
export type Attack = keyof typeof attacks;
// Keep anticipation readable on enemies. A fast tap on the hero has a
// shorter lead, with a little more room for the wide weapon arcs.
export function timing(key: Attack, gear: number, player: boolean) {
  const [, length, wind] = attacks[key];
  if (key === "finish" && player) {
    const lead = [0.151, 0.192, 0.144, 0.172, 0.208, 0.247][gear];
    return { wind: lead, length: lead + (gear === 5 ? 0.42 : 0.322) };
  }
  const swing =
    (gear === 1 || gear === 5) && (key === "left" || key === "right");
  const lead = swing ? (key === "right" ? 0.148 : 0.115) : wind;
  const scale = player
    ? key === "orb" && gear === 2
      ? 0.62
      : gear === 5
        ? 1.22
        : 1
    : key === "beam"
      ? 3
      : 1.55;
  return {
    length: length * scale,
    wind: player ? lead * scale : Math.max(0.202, lead * scale),
  };
}
export function beamPower(sec: number) {
  const charge = Math.max(0, Math.min(1, sec / 1.6));
  return {
    energy: 14 + 32 * charge,
    damage: 20 + 49 * charge,
    range: 29 + 51 * charge,
    radius: 0.15 + 0.67 * charge,
  };
}
export function rank(
  time: number,
  combo: number,
  hits: number,
  attempts: number,
  damage: number,
  dodges: number,
) {
  const score = Math.round(
    Math.max(0, 260 - time * 3) +
      Math.min(240, combo * 24) +
      (200 * hits) / Math.max(1, attempts) +
      Math.max(0, 210 - damage * 3) +
      Math.min(130, dodges * 65),
  );
  return {
    score,
    rank: ["D", "C", "B", "A", "S", "SS", "SSS"][
      [290, 430, 560, 680, 790, 910].filter((k) => score >= k).length
    ],
    time: Math.round(time * 10) / 10,
  };
}
