// The rig controls the skeleton, proportions and sole measurements. The role
// still owns combat, equipment, the default palette and the name in saves.
export const bodies = ["male", "female", "robot"] as const;
export type Body = (typeof bodies)[number];
export const hats = [0, 7, 3, 6, 5] as const;
export type Look = {
  body: Body;
  coat: number;
  hair: number;
  hat: (typeof hats)[number];
};
const male = [0, 6, 0, 6, 0, 5, 6, 6, 0, 5];
const female = [2, 1, 2, 3, 8, 1, 8, 7, 8, 9];
export function rigFor(id: number, body: Body) {
  return body === "robot" && id === 4
    ? 4
    : body === "male"
      ? male[id]
      : female[id];
}
// Zero retains each artist palette. Keep visual overrides separate from elemental effects.
export const fabrics = [
  0, 0x1f87ff, 0x17dbab, 0xff3d60, 0xffa523, 0xab65ff, 0xe9f1fb,
];
export const pigments = [
  0, 0x14182f, 0x743c2e, 0xe6452e, 0xffc97a, 0xb290ff, 0xd7eeff,
];
function index(table: number[], value = 0) {
  return Number.isInteger(value) && value >= 0 && value < table.length
    ? value
    : 0;
}
export function appearance(id: number, input?: Partial<Look> | null): Look {
  const preferred = id === 4 ? "robot" : male[id] === id ? "male" : "female";
  const body = input?.body;
  const hat = input?.hat;
  return {
    body:
      body === "male" || body === "female" || (body === "robot" && id === 4)
        ? body
        : preferred,
    coat: index(fabrics, input?.coat),
    hair: index(pigments, input?.hair),
    hat:
      hat !== undefined && hats.includes(hat)
        ? hat
        : id === 3
          ? 3
          : id === 6
            ? 6
            : id === 7
              ? 7
              : id === 5
                ? 5
                : 0,
  };
}
