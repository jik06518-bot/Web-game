/** Frontage is measured from the road, facing south, east, north or west. */
export type Block = {
  x: number;
  z: number;
  w: number;
  d: number;
  levels: number;
  face: number;
  district: number;
};
export const blocks: Block[] = [];
function row(
  district: number,
  z: number,
  d: number,
  face: number,
  xs: number[],
  w = 10,
  low = 2,
) {
  for (const [i, x] of xs.entries()) {
    const levels = low + (Math.abs(13 * x + 7 * z + i) % 3);
    blocks.push({ x, z, w, d, levels, face, district });
  }
}
// Willow Walk. Leave both approaches to the teahouse open.
row(0, -71, 15, 1, [-113], 12, 3);
row(0, -60, 10, 1, [-82], 11);
row(0, -19, 10, 3, [-82, -66, -55], 9);
row(0, -3, 11, 0, [-79], 14);
row(0, 25, 11, 3, [-82], 11, 3);
row(0, 39, 12, 2, [-81], 12);
// Hilltop campus and the row of villas facing the northern avenue.
row(
  1,
  -100,
  8,
  0,
  [-111, -78, -66, -51, -25, -12, 1, 19, 32, 55, 67, 80, 101, 113, 125, 150],
  10,
);
row(1, -61, 11, 1, [75], 13, 3);
row(1, -74, 14, 3, [152], 13, 3);
row(1, -59, 8, 3, [152], 12);
// Dockside pastel tenements and warehouse lanes.
row(2, -20, 9, 0, [57, 73, 106, 120], 11);
row(2, 5, 12, 3, [78, 105, 124], 12);
row(2, 17, 9, 1, [76], 10, 3);
row(2, 37, 12, 3, [76, 106, 122], 12, 3);
// The southern streets flank the summer fair.
row(3, 65, 10, 2, [-111, -82, -68, -33, -19, 34, 58, 72, 106, 121, 151], 10);
row(3, 88, 9, 0, [-111, -81, -68, -35, 34, 59, 78, 108, 124, 151], 10);
row(
  3,
  109,
  8,
  2,
  [
    -97, -83, -70, -54, -40, -27, -14, 0, 16, 30, 44, 58, 72, 86, 101, 115, 130,
    145,
  ],
  11,
);
