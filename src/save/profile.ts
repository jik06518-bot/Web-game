import { appearance, type Look } from "./appearance.ts";
const key = "astral-break-v1";
export const defaults = {
  fa: true,
  looks: {} as Record<number, Look>,
  job: 0,
  gear: 0,
  layout: 0,
  parkour: true,
  sound: true,
  music: 35,
  sfx: 60,
  ambient: 15,
  flash: 45,
  shake: 55,
  quality: 5,
  distance: 100,
  view: 1,
  sensitivity: 100,
  fov: 49,
  caseStep: 0,
  mercy: false,
  lostMail: false,
  stamps: 0,
  lessons: 0,
  size: 100,
  opacity: 80,
  offset: 8,
  difficulty: 1,
  character: 0,
  foe: 1,
  arena: 0,
  infinite: true,
  dusk: false,
  chapter: 0,
  started: false,
  records: {} as Record<string, { score: number; time: number; rank: string }>,
  done: false,
};
function load() {
  try {
    return JSON.parse(localStorage.getItem(key) || "{}");
  } catch {
    return {};
  }
}
export const cfg: typeof defaults = { ...defaults, ...load() };
export const playerLook = (id: number) => appearance(id, cfg.looks?.[id]);
export function saveLook(id: number, look: Look) {
  cfg.looks = { ...cfg.looks, [id]: appearance(id, look) };
  save();
}
export function save() {
  try {
    localStorage.setItem(key, JSON.stringify(cfg));
  } catch {
    console.warn("Storage unavailable");
  }
}
export const t = (en: string, fa: string) => (cfg.fa ? fa : en);
