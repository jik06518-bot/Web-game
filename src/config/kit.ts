import { t } from "../save/profile";
export const jobs = () => [
  [
    t("Runner", "عادی"),
    t(
      "Supersonic rush • short dash recovery",
      "هجوم برق‌آسا و بازیابی سریع جهش",
    ),
  ],
  [
    t("Mage", "جادوگر"),
    t(
      "Healing nova • cast while floating",
      "موج شفابخش و شناوری هنگام اجرای آن",
    ),
  ],
  [
    t("Cyborg", "سایبورگ"),
    t("Phase ambush • rapid blink", "حمله از پشت و انتقال سریع"),
  ],
  [
    t("Robot", "ربات"),
    t("Aegis field • reinforced body", "میدان محافظ و بدنهٔ مقاوم"),
  ],
  [
    t("Conduit", "انرژی‌دار"),
    t("Solar flare • energy regeneration", "شرارهٔ خورشیدی و بازسازی انرژی"),
  ],
  [
    t("Brawler", "بدن‌ساز"),
    t("Seismic slam • heavy strikes", "ضربهٔ زمین‌لرزه و مشت قوی‌تر"),
  ],
  [
    t("Knight", "شوالیه"),
    t("Royal arc • armored guard", "هلال شاهانه و دفاع زرهی"),
  ],
];
export const gear = () => [
  [t("Fists", "مشت"), t("Four-hit combo", "زنجیرهٔ چهار ضربه")],
  [t("Lightblade", "شمشیر نور"), t("Wide slash", "برش گسترده")],
  [t("Spark", "تپانچهٔ جرقه"), t("Rapid bolts", "شلیک پیاپی")],
  [t("Pulsar", "تفنگ پالس"), t("Piercing pulse", "پرتو متمرکز")],
  [t("Scepter", "عصای جادو"), t("Homing star", "ستارهٔ تعقیب‌گر")],
  [t("Gravity", "چکش جاذبه"), t("Stagger strike", "ضربهٔ سنگین")],
];
export const startGear = [0, 4, 2, 3, 2, 5, 1];
export const jobColor = [
  0xffcd28, 0xcf83ff, 0x24f7ff, 0xff784d, 0x51fff3, 0xfd4568, 0xffdd73,
];
