/** Shared coordinates for physics, roads, navigation, parked vehicles and the canal. */
export type Bounds = {
  west: number;
  east: number;
  north: number;
  south: number;
};
export const clockCity: Bounds = {
  west: -124,
  east: 164,
  north: -105,
  south: 115,
};
export const forge: Bounds = { west: -72, east: 72, north: -89, south: 49 };
export const frost: Bounds = { west: -52, east: 81, north: -55, south: 48 };
export const bay: Bounds = { west: -105, east: 105, north: -115, south: 85 };
export const bridges = [-96, -39, 0, 39, 92, 137];
export const banks = [
  clockCity.west - 3,
  ...bridges.flatMap((x) => [x - 6.46, x + 6.46]),
  clockCity.east + 3,
];
export function includes(area: Bounds, x: number, z: number, gap = 0) {
  return (
    x >= area.west + gap &&
    x <= area.east - gap &&
    z >= area.north + gap &&
    z <= area.south - gap
  );
}
export function onBridge(x: number, z: number) {
  return Math.abs(z + 32) > 4.8 || bridges.some((b) => Math.abs(x - b) < 6.08);
}
export const places = [
  { x: 0, z: 10, en: "Clock Lane", fa: "گذر ساعت", color: "#79e6eb" },
  {
    x: -38,
    z: -10,
    en: "Silver Station",
    fa: "ایستگاه نقره",
    color: "#b7d0fb",
  },
  { x: 0, z: -49, en: "Bell Court", fa: "میدان ناقوس", color: "#ffca72" },
  { x: 36, z: -9, en: "Fountain Square", fa: "میدان آب‌نما", color: "#97b3ff" },
  { x: -96, z: 8, en: "Tea Garden", fa: "باغ چای", color: "#b6ee89" },
  { x: 137, z: -9, en: "Azure Quay", fa: "بندر لاجورد", color: "#6ae3ff" },
  { x: 92, z: -74, en: "Observatory", fa: "رصدخانه", color: "#c8adff" },
  { x: 0, z: 84, en: "Festival Square", fa: "میدان جشن", color: "#ffa6cc" },
] as const;
export type Avenue = readonly [
  x: number,
  z: number,
  endX: number,
  endZ: number,
];
// Stations are on the same road graph used to paint the street grid and plot a route.
export const avenues: Avenue[] = [
  [-96, -92, -96, 99],
  [-39, -89, -39, -9],
  [0, -55, 0, 99],
  [39, -89, 39, -9],
  [92, -90, 92, 99],
  [137, -92, 137, 99],
  [-109, -89, 147, -89],
  [-114, -48, -39, -48],
  [39, -48, 153, -48],
  [-39, -9, 151, -9],
  [-112, 53, 151, 53],
  [-112, 99, 150, 99],
  [-96, 12, -46, 12],
  [-46, 12, -46, 99],
  [45, -9, 45, 99],
  [92, 23, 137, 23],
  [-96, 77, -46, 77],
  [45, 77, 137, 77],
];
