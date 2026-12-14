import { t } from "../save/profile";
export function trait(id: number) {
  return [
    t("Perfect dodge restores energy", "جاخالی دقیق انرژی می‌دهد"),
    t("Stronger counters", "ضدحملهٔ قوی‌تر"),
    t("Stars fill awakening faster", "بیداری سریع‌تر با ضربه"),
    t("Efficient beam", "پرتوی کم‌مصرف"),
    t("Stamina recharges faster", "بازیابی سریع توان"),
    t("Stronger aerial slam", "کوبش هوایی قوی‌تر"),
    t("Reinforced guard", "سپر مقاوم‌تر"),
    t("Parry restores health", "دفع دقیق جان می‌دهد"),
    t("Half-cost blink", "انتقال با نصف انرژی"),
    t("Extended aerial pursuit", "فرصت بیشتر برای تعقیب"),
  ][id];
}
export function line(id: number) {
  return [
    t("Race you to the top!", "تا بام مسابقه بدهیم؟"),
    t("Go on. Make the first move.", "اولین حرکت با تو."),
    t("Can you catch my echo?", "به پژواکم می‌رسی؟"),
    t("Watch the stars move.", "حواست به ستاره‌ها باشد."),
    t("Calibration complete. Ready.", "تنظیمات کامل شد. آماده‌ام."),
    t(
      "Even the stone here remembers my steps.",
      "سنگ‌فرش اینجا هم قدم‌هایم را به یاد دارد.",
    ),
    t("I gave the court my word.", "به دربار قول داده‌ام."),
    t("A stopped clock is a witness.", "ساعتی که ایستاده هم شاهد است."),
    t("No rooftop is too high.", "هیچ بامی برایم بلند نیست."),
    t(
      "Spare me a second. I can make it last.",
      "یک ثانیه به من بده. طولانی‌اش می‌کنم.",
    ),
  ][id];
}
