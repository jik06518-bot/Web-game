export const attacks = {
  left: [10, 0.29, 0.098, 2.7],
  right: [12, 0.31, 0.11, 2.8],
  kick: [17, 0.41, 0.145, 3.15],
  launch: [21, 0.55, 0.21, 3.3],
  slam: [25, 0.49, 0.18, 3.55],
  orb: [13, 0.33, 0.13, 49],
  beam: [20, 0.54, 0.12, 29],
  burst: [62, 0.83, 0.33, 13],
} as const;
export type Attack = keyof typeof attacks;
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
