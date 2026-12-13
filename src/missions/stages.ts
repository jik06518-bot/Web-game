import { areas, modes } from "../config/catalog";
import { t } from "../save/profile";
export const stages = () => [
  [
    t("First light", "نخستین نور"),
    t("Stop Ryn at the east gate", "رین را در دروازهٔ شرقی متوقف کن"),
  ],
  [
    t("The relay", "ایستگاه انتقال"),
    t("Break the rooftop blockade", "محاصرهٔ بام را بشکن"),
  ],
  [
    t("Last horizon", "آخرین افق"),
    t("Defeat the guardian of the rift", "نگهبان شکاف را شکست بده"),
  ],
];
export const waves = (mode: number, chapter: number) =>
  mode === 0
    ? chapter + 1
    : [0, 0, 5, 1, Infinity, Infinity, 3, 3, Infinity][mode];
export function objective(
  mode: number,
  chapter: number,
  wave: number,
  n: number,
) {
  if (mode === 1)
    return t("Collect sky shards", "جمع‌آوری تکه‌ها") + " · " + n + "/5";
  if (mode === 4 || mode === 8)
    return t("G • Toggle sparring", "G • تغییر حالت حریف");
  const max = waves(mode, chapter);
  return (
    (mode === 0 ? stages()[chapter][1] : modes()[mode][0]) +
    " · " +
    (wave + 1) +
    (isFinite(max) ? " / " + max : "")
  );
}
