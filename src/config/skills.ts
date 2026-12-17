import { t } from "../save/profile";
import { defaultJobs } from "./catalog";
import { gear, jobs, startGear } from "./kit";

// Indexing remains compatible with existing profiles and the six inventory slots.
// Each fighter's native class has its own technique. Changing class still works.
const techniques = [
  [
    "Pulse cuffs",
    "دستکش موج",
    "Sky drive",
    "شتاب آسمان",
    "Rush forward and sprint freely for four seconds",
    "هجوم و چهار ثانیه دویدن بدون مصرف توان",
  ],
  [
    "Ember talon",
    "چنگ اخگر",
    "Red echo",
    "پژواک سرخ",
    "Blink through and strike again with two echoes",
    "انتقال به پشت حریف و دو ضربهٔ پژواکی",
  ],
  [
    "Moon halo",
    "حلقهٔ ماه",
    "Lunar tide",
    "جزر ماه",
    "Lift the rival and chase with J",
    "حریف را بالا ببر و با J تعقیب کن",
  ],
  [
    "Bloom staff",
    "عصای شکوفه",
    "Star garden",
    "باغ ستاره",
    "Heal and refill your energy while rising",
    "هنگام صعود جان و انرژی بگیر",
  ],
  [
    "Flux coil",
    "سیم‌پیچ شار",
    "Mirror field",
    "میدان آینه",
    "Return incoming bolts for three seconds",
    "تا سه ثانیه پرتابه‌ها را بازگردان",
  ],
  [
    "Meteor",
    "شهاب",
    "Fault line",
    "گسل",
    "Send the rival up in a heavy shock wave",
    "با موج زمین‌لرزه حریف را به هوا بفرست",
  ],
  [
    "Dawn edge",
    "تیغ سپیده",
    "Royal arc",
    "هلال شاهانه",
    "Break the rival’s guard and regain stamina",
    "دفاع حریف را بشکن و توان بگیر",
  ],
  [
    "Verdict fan",
    "بادبزن داوری",
    "Royal seal",
    "مهر دربار",
    "Seal the rival’s energy for three seconds",
    "انرژی حریف را سه ثانیه مهر کن",
  ],
  [
    "Jet feather",
    "پر باد",
    "Tailwind",
    "باد موافق",
    "Blink and chain free dashes for four seconds",
    "انتقال و چهار ثانیه جهش آزاد",
  ],
  [
    "Hour hand",
    "عقربه",
    "Stolen moment",
    "لحظهٔ ربوده",
    "Suspend the rival briefly in time",
    "زمان حریف را برای لحظه‌ای متوقف کن",
  ],
] as const;
export function gearName(id: number, job: number, slot: number) {
  const spec = techniques[id];
  return job === defaultJobs[id] && slot === startGear[job]
    ? t(spec[0], spec[1])
    : gear()[slot][0];
}
export function skill(id: number, job: number) {
  const spec = techniques[id];
  return job === defaultJobs[id]
    ? [t(spec[2], spec[3]), t(spec[4], spec[5])]
    : jobs()[job];
}

// A custom loadout retains the basic third hit without inheriting a different
// hero's class effects. The same names appear in practice and in the duel HUD.
const finishers = [
  ["Pulse drive", "مشت تپنده"],
  ["Twin fang", "نیش دوقلو"],
  ["Moonrise", "طلوع ماه"],
  ["Lifebloom", "شکوفهٔ جان"],
  ["Ion shield", "سپر یونی"],
  ["Aftershock", "پس‌لرزه"],
  ["Shield split", "سپرشکن"],
  ["Silence", "خاموشی"],
  ["Crosswind", "تندباد"],
  ["Still hour", "توقف زمان"],
] as const;
export function finisherName(index: number) {
  const name = finishers[index];
  return name ? t(name[0], name[1]) : t("Finisher", "ضربهٔ نهایی");
}
