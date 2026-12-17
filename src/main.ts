import { LoadFailure } from "./engine/loading";
import { gearName, skill } from "./config/skills";
import { trait } from "./characters/traits";
import { jobs, gear, startGear } from "./config/kit";
import "@fontsource/anton/latin-400.css";
import "@fontsource/barlow-condensed/latin-700.css";
import "@fontsource/barlow-condensed/latin-700-italic.css";
import "@fontsource-variable/vazirmatn";
import "./ui/style.css";
import { bodyName, changeLook, wardrobe } from "./ui/wardrobe";
import { cfg, save, saveLook, playerLook, t } from "./save/profile";
import {
  areas,
  bindings,
  levels,
  modes,
  names,
  roster,
  defaultJobs,
  isHumanoid,
} from "./config/catalog";
import { audio, fx, track } from "./audio/sound";
import { icon, modeIcons, type Icon } from "./ui/icons";
import { logo } from "./ui/logo";
import type { Game } from "./core/game";
const ui = document.querySelector<HTMLElement>("#ui")!,
  modal = document.querySelector<HTMLElement>("#modal")!;
const screen = document.querySelector<HTMLCanvasElement>("#screen")!;
let game: Game | undefined,
  page = "home",
  mode = 0,
  busy = false,
  previous = "home",
  showing = false,
  retryAction = "characters";

// Repair only invalid selection fields from previous versions. Keep progress,
// unlocked items and every valid appearance, including non-default equipment.
function validIndex(value: number, size: number) {
  return Number.isInteger(value) && value >= 0 && value < size;
}
if (!validIndex(cfg.character, roster.length)) cfg.character = 0;
if (!validIndex(cfg.foe, roster.length)) cfg.foe = 1;
if (!validIndex(cfg.job, jobs().length)) cfg.job = defaultJobs[cfg.character];
if (!validIndex(cfg.gear, gear().length)) cfg.gear = startGear[cfg.job];
if (!validIndex(cfg.arena, areas().length)) cfg.arena = 0;
if (!validIndex(cfg.quality, 6)) cfg.quality = 5;
document.querySelector("#dust")!.innerHTML = Array.from(
  { length: 35 },
  () =>
    `<i style="left:${Math.random() * 100}%;top:${Math.random() * 100}%;animation-delay:-${Math.random() * 9}s"></i>`,
).join("");
const btn = (a: string, i: Icon, label = "", cl = "", title = label) =>
  `<button data-a="${a}" class="${cl}" aria-label="${title}">${icon(i)}${label ? "<span>" + label + "</span>" : ""}</button>`;
const row = (a: string, i: Icon, label: string, primary = false) =>
  `<button data-a="${a}" class="row ${primary ? "primary" : ""}">${icon(i)}<span>${label}</span>${icon(primary ? "ChevronsRight" : "ChevronRight")}</button>`;
const zoomButton = (full: boolean) =>
  btn(
    "zoom",
    full ? "UserRound" : "ScanLine",
    full ? t("Portrait", "نمای نزدیک") : t("Full view", "تمام‌قد"),
    "tool zoom",
  );
const toolbar = () =>
  `<aside>${btn("lang", "Globe", t("EN", "فا"), "tool")}${btn("sound", cfg.sound ? "Volume2" : "VolumeX", "", "tool", t("Sound", "صدا"))}${btn("settings", "Settings", "", "tool", t("Settings", "تنظیمات"))}</aside>`;
const range = (key: keyof typeof cfg, label: string, min = 0, max = 100) =>
  `<label>${label}<input type="range" min="${min}" max="${max}" value="${cfg[key]}" data-key="${key}"><output>${cfg[key]}</output></label>`;
function pick(
  key: keyof typeof cfg,
  label: string,
  options: readonly string[],
) {
  return `<label>${label}<select data-key="${key}">${options.map((o, i) => `<option value="${i}" ${Number(cfg[key]) === i ? "selected" : ""}>${o}</option>`).join("")}</select></label>`;
}
const difficulty = () => pick("difficulty", t("Difficulty", "سختی"), levels());
function dialog(title: string, html: string, cls = "") {
  modal.innerHTML = `<div class="veil"><article class="${cls}"><header><h2>${title}</h2>${btn("back", "X", "", "tool", t("Close", "بستن"))}</header>${html}</article></div>`;
}
function home() {
  document.body.className = "home";
  page = "home";
  track(0);
  modal.innerHTML = "";
  ui.innerHTML = `${toolbar()}<div class="title">${logo}<nav>
 ${row("duel", "Swords", t("Duel", "دوئل"), true)}
 ${row("campaign", "Swords", cfg.started && !cfg.done ? t("Continue", "ادامه") : t("Campaign", "داستان"))}
 ${row("roam", "Compass", t("Free Roam", "گشت آزاد شهر"))}
 ${row("modes", "LayoutGrid", t("Game Modes", "حالت‌های بازی"))}
 ${row("characters", "UserRound", t("Characters", "شخصیت‌ها"))}
 </nav></div><footer>${btn("controls", "Gamepad2", t("Controls", "راهنمای بازی"))}<b></b>${btn("credits", "Info", t("Credits", "سازندگان"))}<small dir="ltr">V 0.5.1 &nbsp; <em></em></small></footer>`;
}
async function engine() {
  if (!game) {
    const { Game } = await import("./core/game");
    game = new Game(
      screen,
      ui,
      () => render("pause"),
      (result) => {
        render("result");
        dialog(result.title, result.html);
      },
    );
  }
  return game;
}
function render(next: string) {
  if (next === "home") {
    home();
    return;
  }
  if (next === "settings" || next === "controls" || next === "credits")
    previous = page;
  page = next;
  const toggle = [t("Off", "خاموش"), t("On", "روشن")];
  if (page === "settings")
    dialog(
      t("Settings", "تنظیمات"),
      pick("quality", t("Graphics", "گرافیک"), [
        t("Battery saver", "کم‌مصرف"),
        t("Low", "پایین"),
        t("Medium", "متوسط"),
        t("High", "بالا"),
        t("Ultra", "فوق‌العاده"),
        t("Auto", "خودکار"),
      ]) +
        pick("layout", t("Controls", "نمای کنترل‌ها"), [
          t("Compact", "خلوت"),
          t("Full", "کامل"),
          t("Minimal", "حداقلی"),
        ]) +
        pick("parkour", t("Wall run", "پارکور روی دیوار"), toggle) +
        difficulty() +
        range("music", t("Music", "موسیقی")) +
        range("sfx", t("Effects", "جلوه‌های صوتی")) +
        range("ambient", t("Ambience", "صدای محیط")) +
        range("flash", t("Flash", "نور ضربه")) +
        range("shake", t("Camera shake", "لرزش دوربین")) +
        pick("view", t("Camera", "دوربین"), [
          t("Manual", "دستی"),
          t("Hybrid", "ترکیبی"),
          t("Follow gaze", "دنبال کردن نگاه"),
        ]) +
        range("sensitivity", t("Turn speed", "سرعت چرخش"), 35, 180) +
        range("fov", t("Field of view", "زاویهٔ دید"), 42, 72) +
        range("distance", t("Camera distance", "فاصلهٔ دوربین"), 85, 150) +
        range("size", t("Touch size", "اندازه دکمه‌ها"), 65, 120) +
        range("opacity", t("Touch opacity", "شفافیت"), 30) +
        range("offset", t("Touch inset", "فاصله از لبه"), 3, 80) +
        btn(
          "sound",
          cfg.sound ? "Volume2" : "VolumeX",
          t("Toggle sound", "قطع و وصل صدا"),
          "tool",
        ),
    );
  if (page === "credits")
    dialog(
      t("Credits", "سازندگان"),
      `<h3>Astral Break</h3><p>${t("CC0 characters by pixiv Inc. and Quaternius. Sound effects and vehicles by Kenney (CC0) and Strada by Leonxlnx and contributors (MIT). Frostwatch uses Kenney Starter Kit FPS level data (MIT), models (CC0) and Strada scenery (MIT). Illustrations created with OpenAI.", "نقشهٔ دژ سپید از Kenney Starter Kit FPS و مناظر Strada با مجوز MIT و مدل‌های CC0 است. مدل‌های شخصیت از پیکسیو و کواترنیوس و افکت‌های صوتی و خودروها از کنِی با مجوز CC0 و Strada اثر Leonxlnx و همکاران با مجوز MIT دریافت شده‌اند. تصویرسازی با OpenAI.")}</p><p>Three.js · Lucide<br>Anton · Barlow Condensed · Vazirmatn</p><p><a target="_blank" href="./licenses.txt">${t("Open source licenses", "مجوزها")}</a></p>`,
    );
  if (page === "controls")
    dialog(
      t("Controls", "راهنمای بازی"),
      `<p>${t("In Free Roam use the pause menu to change cities. Tap the map in Clock City to plan a route. Visit stops 5–8 to unlock fast travel. Use G beside a parked car or Q near a citizen. In training, switch lessons with Y and retry with U. Chain K, J and K, time V to catch then counter with J, or hold and release E to clash. Use G to toggle sparring. Drag during lock to orbit.", "در گشت آزاد از منوی توقف بین شهرها سفر کن. در شهر ساعت با لمس نقشه مقصد انتخاب کن. با دیدن مقصدهای ۵ تا ۸ سفر سریع باز می‌شود. با تعامل کنار ماشین پارک‌شده سوار یا پیاده شو. کنار شهروند قفل هدف را بزن تا دوئل شروع شود. در تمرین، با Y درس را عوض کن و با U تکرار کن. سنگین، ضربه و سنگین را به ترتیب بزن. برای مهار دست، لحظهٔ برخورد دفاع کن و بعد ضربه بزن. در تقابل، پرتو را شارژ کن و با دیدن علامت رها کن. با G حریف را فعال یا غیرفعال کن. برای چرخیدن دور حریف قفل‌شده، روی تصویر بکش.")}</p><p>${t("Drag the left pad to move, extend to sprint. Swipe the view to look around. Tap the chevron for more actions. Open the backpack to switch gear. Sprint into a tower to run up it, jump to leap off.", "با دایرهٔ چپ حرکت کنید و برای دویدن آن را تا لبه بکشید. با کشیدن روی تصویر دوربین را بچرخانید. فلش کنار دکمه‌ها کنترل‌های بیشتر را باز می‌کند. با کوله‌پشتی تجهیزات را عوض کنید. به‌سمت برج بدوید تا روی دیوار حرکت کنید و با پرش جدا شوید.")}</p><p>${t("J uses your equipped item. Land two ground strikes on the same opponent, then press K while it glows. Use your original class and gear for your unique finisher. Fill the purple bar to use your class skill with X. Free Roam has unlimited energy.", "با دکمهٔ حمله یا J از وسیلهٔ انتخابی استفاده کنید. روی زمین دو ضربه به یک حریف بزنید و وقتی K روشن شد آن را بزنید. برای ضربهٔ اختصاصی از کلاس و سلاح اصلی شخصیت استفاده کنید. با پر شدن نوار بنفش، مهارت کلاس را با X اجرا کنید. در گشت آزاد انرژی نامحدود دارید.")}</p><div class="bindings">${bindings()
        .map(([k, v]) => `<div><kbd dir="ltr">${k}</kbd>${v}</div>`)
        .join(
          "",
        )}</div><p>${t("Gamepad • Move / look with sticks. X strike, Y heavy, A jump, B dodge, triggers guard / beam, bumpers lock / blast.", "دسته • حرکت و نگاه با استیک‌ها. X ضربه، Y سنگین، A پرش، B جاخالی، ماشه‌ها دفاع و پرتو، دکمه‌های بالا قفل و انرژی.")}</p>`,
      "wide",
    );
  if (page === "modes")
    dialog(
      t("Game Modes", "حالت‌های بازی"),
      '<div class="modes">' +
        modes()
          .map(
            ([n, h], i) =>
              `<button data-a="mode${i}">${icon(modeIcons[i])}<strong>${n}</strong><small>${h}</small>${cfg.records[i] ? "<b>" + cfg.records[i].rank + "</b>" : ""}</button>`,
          )
          .join("") +
        "</div>",
      "wide",
    );
  if (page === "setup")
    dialog(
      modes()[mode][0],
      `<p>${modes()[mode][1]}</p>` +
        (mode === 9
          ? ""
          : pick(
              "character",
              t("Fighter", "مبارز"),
              roster.map((_, i) => names(i)),
            )) +
        (mode !== 1 ? difficulty() : "") +
        (mode === 0 || mode >= 9
          ? ""
          : pick(
              "arena",
              t("Starting area", "منطقه شروع"),
              mode === 1 ? areas().slice(0, 3) : areas(),
            )) +
        ([3, 4, 8].includes(mode)
          ? pick(
              "foe",
              t("Opponent", "حریف"),
              roster.map((_, i) => names(i)),
            )
          : "") +
        (mode === 8
          ? pick("infinite", t("Infinite energy", "انرژی بی‌پایان"), toggle) +
            pick("dusk", t("Sunset", "غروب"), toggle)
          : "") +
        (mode === 0 && cfg.started && !cfg.done
          ? row("new", "RotateCcw", t("New Game", "بازی جدید"))
          : "") +
        row(
          "start",
          "Play",
          mode === 0 && cfg.started && !cfg.done
            ? t("Continue", "ادامه")
            : t("Start", "شروع"),
          true,
        ),
    );
  if (page === "pause" && game) {
    mode = game.mode;
    dialog(
      t("Paused", "توقف"),
      row("resume", "Play", t("Resume", "ادامه"), true) +
        row("photo", "ScanLine", t("Photo mode", "حالت عکاسی")) +
        (mode === 1 && cfg.parkour
          ? row("park", "Wind", t("Parkour tower", "تمرین پارکور برج"))
          : "") +
        ([1, 10].includes(mode)
          ? row(
              "travel",
              "Compass",
              mode === 1
                ? t("Visit Clock City", "سفر به شهر ساعت")
                : t("Visit Astral Bay", "سفر به خلیج اختری"),
            )
          : "") +
        row(
          "restart",
          "RotateCcw",
          mode === 9
            ? t("Retry checkpoint", "تکرار از آخرین نشان")
            : t("Restart", "شروع دوباره"),
        ) +
        row("controls", "Gamepad2", t("Controls", "راهنمای بازی")) +
        row("settings", "Settings", t("Settings", "تنظیمات")) +
        row("home", "House", t("Main Menu", "منوی اصلی")),
    );
  }
}
function titleFor(id: number) {
  const r = roster[id],
    { body } = playerLook(id);
  return t(r[2], r[3]) + (body === "robot" ? "" : " · " + bodyName(body));
}
function loadError(error: unknown, preview: boolean) {
  const kind = error instanceof LoadFailure ? error.kind : "other";
  const message =
    kind === "graphics"
      ? t(
          "WebGL 2 could not start. Close other graphics-heavy tabs and reload.",
          "WebGL 2 راه‌اندازی نشد. تب‌های سنگین دیگر را ببند و بازی را دوباره بارگذاری کن.",
        )
      : kind === "character"
        ? t(
            "The fighter model didn’t load. Retry or pick another fighter.",
            "مدل مبارز بارگذاری نشد. دوباره تلاش کن یا مبارز دیگری انتخاب کن.",
          )
        : kind === "motion"
          ? t(
              "The animation file didn’t load. Check the connection and retry.",
              "فایل حرکات بارگذاری نشد. اتصال را بررسی کن و دوباره تلاش کن.",
            )
          : t(
              "The game didn’t finish loading. Retry or reload for the latest version.",
              "بارگذاری بازی کامل نشد. دوباره تلاش کن یا صفحه را برای دریافت نسخهٔ تازه بارگذاری کن.",
            );
  const recovery =
    kind === "character" || (preview && kind === "other")
      ? row(
          "choose-model",
          "Users",
          t("Choose another fighter", "انتخاب مبارز دیگر"),
        )
      : "";
  page = "error";
  dialog(
    t("Unable to load", "بارگذاری ناموفق"),
    "<p>" +
      message +
      "</p>" +
      row("retry-load", "RotateCcw", t("Retry", "تلاش دوباره"), true) +
      recovery +
      row("reload", "Globe", t("Reload game", "بارگذاری دوبارهٔ بازی")),
  );
}
async function action(a: string) {
  if (busy) return;
  audio();
  fx("ui");
  if (a === "reload") {
    location.reload();
    return;
  }
  if (a === "retry-load") a = retryAction;
  if (a === "choose-model") {
    dialog(
      t("Choose a fighter", "انتخاب مبارز"),
      '<div class="jobs models">' +
        roster
          .map((_, id) => `<button data-a="model-${id}">${names(id)}</button>`)
          .join("") +
        "</div>",
    );
    return;
  }
  if (a === "back" && page === "error" && showing && game?.show) {
    modal.innerHTML = "";
    page = "characters";
    return;
  }
  if (a === "photo" && game) {
    busy = true;
    try {
      const { studioPhoto } = await import("./engine/photo");
      page = "photo";
      studioPhoto(game, modal, () => render("pause"));
    } finally {
      busy = false;
    }
    return;
  }
  if (a === "sound") {
    cfg.sound = !cfg.sound;
    save();
    document
      .querySelectorAll("[data-a=sound]")
      .forEach(
        (x) =>
          (x.querySelector("svg")!.outerHTML = icon(
            cfg.sound ? "Volume2" : "VolumeX",
          )),
      );
    return;
  }
  if ((a === "move" || a === "air-demo" || a === "ground-demo") && game?.show) {
    game.demonstrate(a === "ground-demo" ? "ground" : a === "air-demo");
    ui.querySelector<HTMLElement>("[data-a=zoom]")!.outerHTML =
      zoomButton(true);
    return;
  }
  if (a === "zoom" && game?.show) {
    const s = game.studio;
    s.full = !s.full;
    s.compose(game.p.rig);
    ui.querySelector<HTMLElement>("[data-a=zoom]")!.outerHTML = zoomButton(
      s.full,
    );
    return;
  }
  if (
    game?.show &&
    (a === "wardrobe" ||
      a.startsWith("look-") ||
      (a === "back" && page === "wardrobe"))
  ) {
    const id = cfg.character;
    const selection = ui.querySelector<HTMLElement>(".select:not(.wardrobe)")!;
    const open = ui.querySelector<HTMLButtonElement>(".open-looks")!;
    const editor = ui.querySelector<HTMLElement>(".wardrobe");
    if (a === "wardrobe") {
      page = "wardrobe";
      selection.hidden = open.hidden = true;
      selection.insertAdjacentHTML("afterend", wardrobe(id, game.p.look));
      return;
    }
    if (!editor) return;
    busy = true;
    try {
      const close = a === "back" || a === "look-cancel" || a === "look-save";
      if (a === "look-save") saveLook(id, game.p.look);
      else {
        const draft = close
          ? playerLook(id)
          : changeLook(id, game.p.look, a.slice(5));
        const active = document.activeElement?.getAttribute("data-a");
        const scroll = editor.scrollTop;
        await game.preview(draft, true);
        ui.querySelector<HTMLElement>("[data-a=zoom]")!.outerHTML = zoomButton(
          game.studio.full,
        );
        if (!close) {
          editor.outerHTML = wardrobe(id, draft);
          ui.querySelector<HTMLElement>(".wardrobe")!.scrollTop = scroll;
          if (active === a)
            ui.querySelector<HTMLElement>(`[data-a="${a}"]`)?.focus({
              preventScroll: true,
            });
        }
      }
      if (close) {
        editor.remove();
        selection.hidden = open.hidden = false;
        selection.querySelector("h3")!.textContent = titleFor(id);
        page = "characters";
        open.focus({ preventScroll: true });
      }
    } catch (error) {
      console.error(error);
      editor.querySelector(".look-feedback")!.textContent = t(
        "Could not load this model. Try again.",
        "مدل بارگذاری نشد. دوباره تلاش کن.",
      );
    } finally {
      busy = false;
    }
    return;
  }
  if (a === "lang") {
    cfg.fa = !cfg.fa;
    save();
    dir();
    home();
    return;
  }
  if (a === "back") {
    a =
      page === "result"
        ? "home"
        : page === "pause"
          ? "resume"
          : page === "setup"
            ? "modes"
            : ["settings", "controls", "credits"].includes(page)
              ? previous
              : "home";
  }
  if (a === "park") {
    game?.park();
    a = "resume";
  }
  if (a === "resume") {
    modal.innerHTML = "";
    page = "play";
    game?.resume();
    return;
  }
  if (a === "home") {
    game?.stop();
    showing = false;
    home();
    return;
  }
  if (a === "travel") {
    if (!game) return;
    busy = true;
    await game.travel(mode === 1 ? 10 : 1);
    mode = game.mode;
    busy = false;
    modal.innerHTML = "";
    page = "play";
    return;
  }
  if (a === "roam") {
    mode = 1;
    a = "start";
  }
  if (a === "campaign") {
    mode = 0;
    a = "start";
  }
  if (a === "duel") a = "mode3";
  if (/^mode\d/.test(a)) {
    mode = Number(a.slice(4));
    a = "setup";
  }
  if (a === "new") {
    cfg.chapter = 0;
    cfg.done = false;
    a = "start";
  }
  const lastPick = { character: cfg.character, job: cfg.job, gear: cfg.gear };
  const requested = a;
  if (a.startsWith("model-")) {
    cfg.character = Number(a.slice(6));
    cfg.job = defaultJobs[cfg.character];
    cfg.gear = startGear[cfg.job];
    a = "characters";
  }
  if (a.startsWith("job-")) {
    cfg.job = Number(a.slice(4));
    cfg.gear = startGear[cfg.job];
    a = "characters";
  }
  if (["start", "restart", "next", "characters", "cycle"].includes(a)) {
    busy = true;
    try {
      if (!showing)
        modal.innerHTML =
          '<div class="veil"><h2 class="loading">' +
          t("Loading…", "در حال بارگذاری…") +
          "</h2></div>";
      const g = await engine();
      if (a === "characters" || a === "cycle") {
        if (a === "cycle") {
          cfg.character = (cfg.character + 1) % roster.length;
          cfg.job = defaultJobs[cfg.character];
          cfg.gear = startGear[cfg.job];
        }
        document.body.className = "showroom";
        await g.preview();
        showing = true;
        page = "characters";
        modal.innerHTML = "";
        ui.innerHTML = `<div class="select">${btn("home", "ArrowLeft", t("Back", "بازگشت"), "tool")}<h2>${names(cfg.character)}</h2><h3>${titleFor(cfg.character)}</h3>
<div class="jobs models">${roster.map((r, i) => `<button data-a="model-${i}" aria-pressed="${cfg.character === i}">${isHumanoid(i) ? names(i) : t(r[2], r[3])}</button>`).join("")}</div><strong class="subtitle">${t("Class", "کلاس مبارزه")}</strong><div class="jobs">${jobs()
          .map(
            ([n], i) =>
              `<button data-a="job-${i}" aria-pressed="${cfg.job === i}">${n}</button>`,
          )
          .join("")}</div>
<p class="tech"><strong>${gearName(cfg.character, cfg.job, cfg.gear)} · ${skill(cfg.character, cfg.job)[0]}</strong><br>${skill(cfg.character, cfg.job)[1]} · ${trait(cfg.character)}</p>${row("cycle", "Users", t("Next fighter", "مبارز بعدی"))}${row("select", "Check", t("Select", "انتخاب"), true)}</div>${zoomButton(g.studio.full)}<div class="turntable">${btn("move", "Sparkles", t("Special", "قدرت ویژه"))}${btn("ground-demo", "Swords", t("J J K", "J J K"))}${btn("air-demo", "Wind", t("Air combo", "کمبوی هوایی"))}</div>${btn("wardrobe", "Palette", t("Wardrobe", "کمد لباس"), "tool open-looks")}`;
      } else {
        if (!mode) {
          if (cfg.done) {
            cfg.chapter = 0;
            cfg.done = false;
          }
          cfg.started = true;
          save();
        }
        page = "play";
        document.body.className = "playing";
        ui.innerHTML = "";
        await g.start(mode);
        modal.innerHTML = "";
      }
    } catch (err) {
      console.error(err);
      // Never strand the menu on a failed model. Keep the last working
      // preview and roll back the temporary selection, including its gear.
      retryAction = requested;
      const preview = a === "characters" || a === "cycle";
      if (preview) Object.assign(cfg, lastPick);
      loadError(err, preview);
    } finally {
      busy = false;
    }
    return;
  }
  if (a === "select") {
    save();
    game?.stop();
    showing = false;
    home();
    return;
  }
  render(a);
}
function dir() {
  document.documentElement.dir = cfg.fa ? "rtl" : "ltr";
  document.documentElement.lang = cfg.fa ? "fa" : "en";
}
document.addEventListener("click", (e) => {
  const a = (e.target as Element).closest<HTMLElement>("[data-a]")?.dataset.a;
  if (a) void action(a);
});
document.addEventListener("input", (e) => {
  const el = e.target as HTMLInputElement;
  const key = el.dataset.key as keyof typeof cfg;
  if (key) {
    Object.assign(cfg, {
      [key]: typeof cfg[key] === "boolean" ? !!+el.value : +el.value,
    });
    if (key === "character") {
      cfg.job = defaultJobs[cfg.character];
      cfg.gear = startGear[cfg.job];
    }
    if (el.nextElementSibling) el.nextElementSibling.textContent = el.value;
    save();
  }
});
document.addEventListener("keydown", (e) => {
  if (page === "photo") {
    if (e.key === "Escape") document.getElementById("leave")?.click();
    return;
  }
  if (page === "play" || busy) return;
  if (e.key === "Escape" && page !== "home") void action("back");
  if (
    (e.key === "ArrowDown" || e.key === "ArrowUp") &&
    !(
      e.target instanceof HTMLSelectElement ||
      e.target instanceof HTMLInputElement
    )
  ) {
    const bs = Array.from(
      document.querySelectorAll<HTMLButtonElement>(
        page === "home"
          ? "nav button"
          : page === "wardrobe"
            ? ".wardrobe button"
            : page === "characters"
              ? ".select button, .open-looks"
              : "article button",
      ),
    );
    const idx = bs.indexOf(document.activeElement as HTMLButtonElement);
    bs[
      (idx + (e.key === "ArrowDown" ? 1 : -1) + bs.length) % bs.length
    ]?.focus();
    e.preventDefault();
  }
  if (
    e.key === "Enter" &&
    page === "home" &&
    !(e.target instanceof HTMLButtonElement)
  )
    void action("duel");
});
dir();
home();
if (
  import.meta.env.PROD &&
  import.meta.env.MODE !== "portable" &&
  "serviceWorker" in navigator
) {
  window.addEventListener("load", () =>
    navigator.serviceWorker
      .register("./sw.js", { updateViaCache: "none" })
      .catch((error) => console.warn("Offline cache unavailable", error)),
  );
}
