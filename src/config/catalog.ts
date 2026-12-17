import { t } from "../save/profile";
export const roster = [
  ["KAEL", "کائل", "Skybreaker", "آسمان‌شکن", 1, 1, 1, 0x24ecff],
  ["RYN", "رین", "Scarlet Fang", "نیش سرخ", 1.14, 0.88, 1.08, 0xff395d],
  ["SORA", "سورا", "Lunar Echo", "پژواک ماه", 0.94, 1.2, 0.9, 0xc283ff],
  ["IRIS", "آیریس", "Mage", "جادوگر", 1, 1.08, 0.96, 0xd78dff],
  ["NOVA", "نوا", "Robot", "ربات", 1.08, 0.92, 1.04, 0x4bddff],
  ["BRAN", "بران", "Brawler", "جنگجوی تنومند", 1.13, 0.91, 1.06, 0xff8844],
  ["REX", "رکس", "Knight", "شوالیه", 1.05, 0.95, 1.08, 0xffd341],
  [
    "MIRA",
    "میرا",
    "Royal investigator",
    "بازرس دربار",
    0.96,
    1.12,
    1,
    0xbe91ff,
  ],
  ["LYRA", "لیرا", "Sky courier", "پیک آسمان", 0.95, 1.18, 0.97, 0x4af5ae],
  ["NELL", "نل", "Time weaver", "زمان‌باف", 1.01, 1.03, 1.07, 0xff806b],
] as const;
export const humanoidIds = [0, 1, 2, 7, 8, 9, 3, 5, 6];
export const isHumanoid = (id: number) => humanoidIds.includes(id);
export const defaultJobs = [0, 2, 4, 1, 3, 5, 6, 6, 2, 1];
export const names = (i: number) => t(roster[i][0], roster[i][1]);
export const forms = [
  ["Base", "پایه", 0x1cecff, 1, 1, 1, 0],
  ["Golden Awakening", "بیداری طلایی", 0xffd21a, 1.22, 1.12, 0.91, 1],
  ["Azure Awakening", "بیداری آبی", 0x269dff, 1.32, 1.38, 0.86, 2],
  ["Crimson Awakening", "بیداری سرخ", 0xff2653, 1.68, 1.18, 0.79, 3],
  ["Silver Instinct", "غریزه نقره‌ای", 0xcfe8ff, 1.47, 1.51, 0.71, 4],
  ["Ultimate Ascension", "عروج نهایی", 0xed61ff, 2, 1.7, 0.58, 6],
] as const;
export const modes = () => [
  [
    t("Campaign", "داستان"),
    t("Reclaim the three sky gates.", "سه دروازهٔ آسمان را پس بگیر."),
  ],
  [
    t("Free Roam", "گشت آزاد"),
    t(
      "Fly across the bay. Seek the lost shards.",
      "بر فراز خلیج، تکه‌های گمشده را پیدا کن.",
    ),
  ],
  [
    t("Arcade", "آرکید"),
    t("Beat five rivals in succession.", "پنج رقیب را پشت سر هم شکست بده."),
  ],
  [
    t("Versus", "دوئل"),
    t("One rival. One deciding round.", "یک رقیب و یک نبرد سرنوشت‌ساز."),
  ],
  [
    t("Training", "تمرین"),
    t(
      "Infinite energy. Practice with a sparring partner.",
      "انرژی نامحدود برای تمرین با حریف.",
    ),
  ],
  [
    t("Survival", "بقا"),
    t("Endless waves. One life.", "موج‌های بی‌پایان با یک جان."),
  ],
  [
    t("Boss Rush", "نبرد غول‌ها"),
    t("Defeat the three ascended guardians.", "سه نگهبان قدرتمند را شکست بده."),
  ],
  [
    t("Time Attack", "نبرد زمانی"),
    t("Three rivals. Ninety seconds.", "سه رقیب در نود ثانیه."),
  ],
  [
    t("Sandbox", "آزمایشگاه"),
    t("Set your own rules. Spar at will.", "قوانین را خودت انتخاب کن و بجنگ."),
  ],
  [
    t("The Silver Hour", "راز ساعت نقره‌ای"),
    t(
      "Mira investigates the missing passengers.",
      "میرا ناپدیدشدن مسافران را پیگیری می‌کند.",
    ),
  ],
  [
    t("Clock City", "شهر ساعت"),
    t(
      "Explore the palace, duel locals and drive.",
      "قصر را بگرد، دوئل کن و رانندگی کن.",
    ),
  ],
  [
    t("Foundry Quarter", "محلهٔ ریخته‌گری"),
    t(
      "Explore the workshops and return through the Clock City gate.",
      "کارگاه‌ها را بگرد و از دروازه به شهر ساعت برگرد.",
    ),
  ],
];
export const areas = () => [
  t("Sunspire Plaza", "میدان خورشید"),
  t("Neon Heights", "بلندای نئون"),
  t("Sky Sanctuary", "معبد آسمان"),
  t("Frostwatch · Snow", "دژ سپید · برفی"),
];
export const levels = () => [
  t("Easy", "آسان"),
  t("Normal", "عادی"),
  t("Hard", "سخت"),
  t("EX", "ویژه"),
];
export const bindings = () => [
  [
    "M / 1–8 / Enter",
    t("Clock City map / stop / guide", "نقشهٔ شهر ساعت / مقصد / مسیریابی"),
  ],
  ["B / 1–6", t("Backpack / Quick swap", "کوله‌پشتی / تعویض سریع")],
  ["P", t("Free Roam • parkour tower", "گشت آزاد • تمرین پارکور برج")],
  ["H", t("Toggle actions", "باز و بسته کردن دکمه‌ها")],
  ["Shift + W", t("Run up a wall", "دویدن روی دیوار")],
  [
    "WASD",
    t(
      "Move · hold C to walk in Free Roam",
      "حرکت · در گشت برای قدم زدن C را نگه دار",
    ),
  ],
  ["Mouse", t("Drag to orbit", "چرخش با کشیدن")],
  ["Shift", t("Sprint / Boost", "شتاب")],
  ["Space", t("Jump / Ascend", "پرش / صعود")],
  ["F / C", t("Fly / Descend", "پرواز / فرود")],
  ["Q", t("Target lock", "قفل هدف")],
  ["J / LMB", t("Strike • chain ×4", "ضربه • زنجیره ۴تایی")],
  [
    "J J K",
    t("Ground finisher after two hits", "ضربهٔ نهایی پس از دو برخورد زمینی"),
  ],
  ["K / RMB", t("Launch / Slam", "پرتاب / کوبش")],
  ["L", t("Energy volley", "رگبار انرژی")],
  ["E", t("Hold & release beam", "نگه‌داشتن و رها کردن پرتو")],
  ["R", t("Awaken • cycle form", "بیداری • تغییر فرم")],
  ["X", t("Ultimate burst", "انفجار نهایی")],
  ["V", t("Guard / Parry", "دفاع / دفع")],
  ["Z", t("Dash / Evade", "جهش / جاخالی")],
  ["T", t("Blink", "انتقال سریع یا پشت حریف")],
  ["G", t("Talk / enter or exit car", "گفتگو / سوار و پیاده شدن")],
  [
    "Q",
    t(
      "Free roam • challenge nearby resident",
      "گشت آزاد • دوئل با شهروند نزدیک",
    ),
  ],
  [
    "K → J → K",
    t("Launch • aerial chase • slam", "پرتاب • تعقیب هوایی • کوبش"),
  ],
  ["Esc", t("Pause", "توقف")],
];
