import {
  appearance,
  bodies,
  fabrics,
  pigments,
  hats,
  type Look,
} from "../save/appearance";
import { t } from "../save/profile";
import { names } from "../config/catalog";
import { icon } from "./icons";

export function bodyName(body: Look["body"]) {
  return body === "robot"
    ? t("Robot", "ربات")
    : body === "male"
      ? t("Male", "مرد")
      : t("Female", "زن");
}
function capName(id: number) {
  switch (id) {
    case 3:
      return t("Mage", "جادوگر");
    case 6:
      return t("Wings", "بال");
    case 5:
      return t("Headset", "هدست");
    case 7:
      return t("Top hat", "سیلندر");
    default:
      return t("None", "بدون");
  }
}

export function changeLook(id: number, look: Look, choice: string): Look {
  if (choice === "reset") return appearance(id);
  const [key, value] = choice.split("-");
  return appearance(id, {
    ...look,
    [key]: key === "body" ? value : Number(value),
  });
}

export function wardrobe(id: number, look: Look) {
  const mech = look.body === "robot";
  const choices = (
    key: keyof Look,
    title: string,
    values: readonly (string | number)[],
    labels: string[],
    colors?: number[],
  ) => {
    const selected = values.indexOf(look[key]);
    return `<section class="choice" role="group" aria-label="${title}">
  <div>${title}<span>${colors ? labels[selected] : ""}</span></div>
  <div class="${colors ? "swatches" : "styles"}">${values
    .map((value, i) => {
      const color = colors?.[i];
      const content = !colors
        ? labels[i]
        : !color
          ? icon("RotateCcw")
          : selected === i
            ? icon("Check")
            : "";
      return `<button data-a="look-${key}-${value}" aria-pressed="${selected === i}" title="${labels[i]}" aria-label="${labels[i]}" ${color ? `style="--tone:#${color.toString(16).padStart(6, "0")}"` : ""}>${content}</button>`;
    })
    .join("")}</div></section>`;
  };
  const body = bodies.slice(0, id === 4 ? 3 : 2);
  const base = t("Original", "اصلی");
  const dyes = (
    key: "coat" | "hair",
    title: string,
    colors: number[],
    labels: string[],
  ) =>
    choices(
      key,
      title,
      colors.map((_, i) => i),
      [base, ...labels],
      colors,
    );
  return `<div class="select wardrobe">
 <div class="wardrobe-title"><div>${icon("Palette")}<b>${t("Wardrobe", "کمد لباس")}</b><span>${names(id)}</span></div>
 <button class="tool" data-a="look-cancel" aria-label="${t("Cancel", "لغو")}">${icon("X")}</button></div>
 ${choices("body", t("Model", "مدل"), body, body.map(bodyName))}
 ${dyes("coat", mech ? t("Chassis", "بدنه") : t("Outfit", "لباس"), fabrics, [t("Ocean", "اقیانوسی"), t("Jade", "یشمی"), t("Crimson", "سرخ"), t("Amber", "کهربایی"), t("Violet", "بنفش"), t("Frost", "یخی")])}
 ${dyes("hair", mech ? t("Lens", "لنز") : t("Hair", "مو"), pigments, [t("Midnight", "سرمه‌ای"), t("Chestnut", "بلوطی"), t("Copper", "مسی"), t("Honey", "عسلی"), t("Lilac", "یاسی"), t("Silver", "نقره‌ای")])}
 ${mech ? "" : choices("hat", t("Headwear", "سرپوش"), hats, hats.map(capName))}
 <div class="look-feedback" role="status"></div>
 <div class="wardrobe-actions"><button data-a="look-reset">${icon("RotateCcw")}${t("Reset", "پیش‌فرض")}</button>
 <button data-a="look-save">${icon("Check")}${t("Save look", "ذخیره ظاهر")}</button></div></div>`;
}
