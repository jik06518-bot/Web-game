import { solids } from "../physics/map";
import { linkTime, type GroundChain } from "../combat/chain";
import { finisherName, gearName, skill } from "../config/skills";
import { Streets } from "./streets";
import type { CityGuide } from "./guide";
import { gear } from "../config/kit";
import { icon, type Icon } from "./icons";
import { cfg, t } from "../save/profile";
import { modes, names } from "../config/catalog";
import type { Fighter } from "../characters/fighter";
import type { Camera, Vector3 } from "three";
import "./hud.css";
const buttons: [string, string, Icon, string, string][] = [
  ["KeyJ", "J", "Swords", "Strike", "ضربه"],
  ["KeyK", "K", "Flame", "Heavy", "سنگین"],
  ["KeyL", "L", "Zap", "Blast", "انرژی"],
  ["KeyE", "E", "Orbit", "Beam", "پرتو"],
  ["KeyZ", "Z", "FastForward", "Dash", "جهش"],
  ["KeyV", "V", "Shield", "Guard", "دفاع"],
  ["KeyF", "F", "Rocket", "Fly", "پرواز"],
  ["KeyT", "T", "Wind", "Blink", "انتقال"],
  ["KeyR", "R", "Sparkles", "Form", "فرم"],
  ["KeyX", "X", "Star", "Burst", "انفجار"],
  ["KeyQ", "Q", "Crosshair", "Lock", "قفل"],
  ["Space", "␣", "MoveUp", "Up", "بالا"],
  ["KeyC", "C", "MoveDown", "Down", "پایین"],
  ["KeyG", "G", "Hand", "Use", "تعامل"],
];
export class Hud {
  winter = false;
  guide?: CityGuide;
  streets?: Streets;
  timer = 0;
  wheel = false;
  toggle(force?: boolean) {
    const hud = this.get("hud");
    hud.classList.toggle(
      "expanded",
      force ?? !hud.classList.contains("expanded"),
    );
    this.get("more").setAttribute(
      "aria-expanded",
      String(hud.classList.contains("expanded")),
    );
  }
  constructor(
    public el: HTMLElement,
    public mode: number,
  ) {
    const city = mode === 10;
    if (city || mode === 9) this.streets = new Streets();
    const radar = '<canvas width="180" height="180"></canvas>';
    el.innerHTML = `<div id="hud" data-mode="${mode}">
 <div id="flash"></div><div id="speed"></div>
 <div id="vitals"><div id="name"></div><div class="bar"><i id="hp"></i></div><div class="bar"><i id="energy"></i></div><div class="bar"><i id="stamina"></i></div><div class="bar"><i id="meter"></i></div></div>
 <div id="goal"><b>${modes()[mode][0]}</b><span id="objective"></span><small id="clock"></small></div>
 <div id="enemy"><span></span><div class="bar"><i></i></div></div><div id="aim"></div><div id="count"><span id="hits"></span><div id="link" hidden><kbd>K</kbd><b></b><i></i></div></div>
 <div id="notice"></div>${city ? `<button id="map" aria-label="${t("Clock City map", "نقشهٔ شهر ساعت")}" aria-controls="atlas" aria-expanded="false">${radar}<kbd>${t("Map", "نقشه")} · M</kbd></button>` : `<div id="map">${radar}</div>`}
 ${mode === 4 ? `<div id="coach"><button data-k="KeyY" aria-label="${t("Next lesson", "درس بعد")}"><strong id="lesson"></strong>${icon("ChevronsRight")}<kbd>Y</kbd></button><button data-k="KeyU" aria-label="${t("Retry", "تکرار")}">${icon("RotateCcw")}<kbd>U</kbd></button></div>` : ""}
 <button data-k="pause" aria-label="${t("Pause", "توقف")}" class="tool">${icon("Pause")}</button>
 <button id="bag" aria-label="${t("Backpack", "کوله‌پشتی")}" class="tool">${icon("Backpack")}<kbd>B</kbd></button>
 <div id="wheel" hidden><div class="ring">${gear()
   .map(
     ([label, desc], i) =>
       `<button data-slot="${i}" style="--dx:${Math.sin((i * Math.PI) / 3) * 36}%;--dy:${-Math.cos((i * Math.PI) / 3) * 36}%" title="${desc}">${icon((["Hand", "Sword", "Zap", "ScanLine", "WandSparkles", "Hammer"] as Icon[])[i])}<span>${label}</span><kbd>${i + 1}</kbd></button>`,
   )
   .join(
     "",
   )}<button id="closeBag" aria-label="${t("Close", "بستن")}">${icon("X")}</button></div></div>
 <div id="keys"><button id="more" aria-label="${t("More controls", "دکمه‌های بیشتر")}">${icon("ChevronUp")}</button>${buttons.map(([k, l, i, en, fa]) => `<button data-k="${k}" title="${t(en, fa)}" aria-label="${t(en, fa)}">${icon(i)}<kbd>${l}</kbd><small>${t(en, fa)}</small></button>`).join("")}</div>
 <div data-k="stick"><i></i></div></div>`;
    this.get("more").onclick = () => this.toggle();
    this.scale();
  }
  scale() {
    this.get("hud").dataset.layout = String(cfg.layout);
    this.toggle(cfg.layout === 1);
    const s = this.el.style;
    s.setProperty("--size", String(cfg.size / 100));
    s.setProperty("--op", String(cfg.opacity / 100));
    s.setProperty("--pad", cfg.offset + "px");
  }
  get(id: string) {
    return document.getElementById(id)!;
  }
  say(msg: string, duration = 2) {
    this.get("notice").textContent = msg;
    this.timer = duration;
  }
  update(
    p: Fighter,
    e: Fighter | null,
    cam: Camera,
    dt: number,
    yaw: number,
    lock: boolean,
    time: number,
    goal: string,
    points: Vector3[],
    chain: GroundChain,
  ) {
    const action = this.el.querySelector<HTMLElement>('[data-k="KeyJ"]')!;
    if (action.dataset.gear !== String(p.gear)) {
      action.dataset.gear = String(p.gear);
      action.querySelector("svg")!.outerHTML = icon(
        (
          [
            "Hand",
            "Sword",
            "Zap",
            "ScanLine",
            "WandSparkles",
            "Hammer",
          ] as Icon[]
        )[p.gear],
      );
      action.setAttribute("aria-label", gearName(p.id, p.job, p.gear));
      const burst = this.el.querySelector<HTMLElement>('[data-k="KeyX"]')!;
      burst.title = skill(p.id, p.job).join(" · ");
      burst.setAttribute("aria-label", skill(p.id, p.job)[0]);
      const slot = this.el.querySelector<HTMLElement>(
        '[data-slot="' + p.gear + '"] span',
      );
      if (slot) slot.textContent = gearName(p.id, p.job, p.gear);
    }
    const descend = this.el.querySelector<HTMLElement>('[data-k="KeyC"]')!;
    const label =
      p.roaming && !p.flight ? t("Walk", "قدم") : t("Down", "پایین");
    if (descend.title !== label) {
      descend.title = label;
      descend.setAttribute("aria-label", label);
    }
    this.get("hud").classList.toggle("air", p.flight);
    this.get("hud").classList.toggle("climbing", !!p.wall);
    this.get("hud").dataset.altitude = p.p.y.toFixed(1);
    this.get("hud").dataset.gear = String(p.gear);
    const hp = Math.ceil(p.hp);
    this.get("name").textContent =
      names(p.id) +
      "  /  " +
      t(p.style[0], p.style[1]) +
      "  •  " +
      hp +
      t(" HP", " جان");
    this.get("hp").style.width = (100 * hp) / p.max + "%";
    for (const k of ["energy", "stamina", "meter"] as const)
      this.get(k).style.width = p[k] + "%";
    this.get("objective").textContent = goal;
    this.get("clock").textContent =
      Math.floor(time / 60) +
      ":" +
      String(Math.floor(time % 60)).padStart(2, "0");
    this.get("speed").style.opacity = p.v.length() > 17 ? ".42" : "0";
    const hint = this.get("link");
    const ready = !!e && chain.ready;
    if (hint.hidden === ready) {
      hint.hidden = !ready;
      const heavy = this.el.querySelector<HTMLElement>('[data-k="KeyK"]')!;
      heavy.classList.toggle("primed", ready);
      const label = ready ? finisherName(p.finisher) : t("Heavy", "سنگین");
      heavy.title = label;
      heavy.setAttribute("aria-label", label);
      hint.querySelector("b")!.textContent = label;
    }
    if (ready)
      hint.style.setProperty("--time", String(chain.remaining / linkTime));
    this.get("hits").textContent =
      p.combo > 1 ? p.combo + " " + t("HITS", "ضربه") : "";
    this.get("flash").style.opacity = String(p.flash * cfg.flash * 0.069);
    this.timer -= dt;
    this.get("notice").style.opacity = this.timer > 0 ? "1" : "0";
    const aim = this.get("aim"),
      enemy = this.get("enemy");
    enemy.hidden = !e;
    aim.hidden = true;
    if (e) {
      const q = e.p.clone();
      q.y += 2.8;
      q.project(cam);
      if (q.z < 1 && q.z > 0 && Math.abs(q.x) < 1 && Math.abs(q.y) < 1) {
        aim.hidden = false;
        aim.classList.toggle("windup", e.strike);
        aim.style.left = (q.x + 1) * 50 + "%";
        aim.style.top = (1 - q.y) * 50 + "%";
        aim.style.color = lock ? "#ffde20" : "white";
        aim.textContent = Math.round(e.p.distanceTo(p.p)) + t(" m", " متر");
      }
      enemy.children[0].textContent = names(e.id) + " · " + Math.ceil(e.hp);
      (enemy.querySelector("i") as HTMLElement).style.width =
        (e.hp / e.max) * 100 + "%";
    }
    const ctx = this.get("map").querySelector("canvas")!.getContext("2d")!;
    ctx.clearRect(0, 0, 180, 180);
    ctx.save();
    ctx.translate(90, 90);
    ctx.rotate(yaw);
    if (this.winter) {
      for (const o of solids) {
        ctx.save();
        ctx.translate(o.x - p.p.x, o.z - p.p.z);
        ctx.rotate(-(o.yaw ?? 0));
        ctx.fillStyle = o.base ? "#ffc976" : "#82d6ef55";
        ctx.strokeStyle = "#c6f7ff";
        ctx.lineWidth = 1.5;
        ctx.fillRect(-o.w, -o.d, o.w * 2, o.d * 2);
        ctx.strokeRect(-o.w, -o.d, o.w * 2, o.d * 2);
        ctx.restore();
      }
    } else if (this.streets)
      this.streets.minimap(ctx, p.p, this.guide?.path ?? []);
    else {
      ctx.strokeStyle = "#c2dfef47";
      ctx.lineWidth = 7;
      for (const x of this.mode >= 9 ? [-39, 0, 39] : [-80, -38, 38, 80])
        ctx.strokeRect(x - p.p.x, -115 - p.p.z, 1, 210);
      for (const z of this.mode >= 9 ? [-52, -32, -9, 20] : [-102, -32, 34, 72])
        ctx.strokeRect(-105 - p.p.x, z - p.p.z, 210, 1);
      for (const [x, z] of this.mode >= 9
        ? [
            [0, -62],
            [36, 0],
            [-42, -9],
          ]
        : [
            [0, 0],
            [0, -69],
            [64, -18],
          ]) {
        ctx.beginPath();
        ctx.arc(x - p.p.x, z - p.p.z, 20, 0, 7);
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
    function mark(q: Vector3, c: string) {
      const dx = q.x - p.p.x,
        dz = q.z - p.p.z,
        r = Math.max(1, Math.hypot(dx, dz) / 80);
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(dx / r, dz / r, 6, 0, 7);
      ctx.fill();
    }
    points.forEach((q) => mark(q, "#ffe020"));
    if (e) mark(e.p, "#ff3159");
    ctx.restore();
    ctx.fillStyle = "#56ffff";
    ctx.beginPath();
    ctx.moveTo(90, 76);
    ctx.lineTo(99, 101);
    ctx.lineTo(90, 96);
    ctx.lineTo(81, 101);
    ctx.fill();
    for (const [k, , , en, fa] of buttons) {
      const b = this.el.querySelector<HTMLElement>('[data-k="' + k + '"]')!;
      const cd =
        k === "KeyZ"
          ? p.dash
          : k === "KeyT"
            ? p.blink
            : k === "KeyR"
              ? p.cool
              : 0;
      b.classList.toggle("empty", cd > 0 || (k === "KeyX" && p.meter < 100));
      const text =
        k === "KeyK" && ready
          ? t("Finish", "نهایی")
          : k === "KeyC"
            ? label
            : this.get("hud").classList.contains("driving") && k === "Space"
              ? t("Brake", "ترمز")
              : this.get("hud").classList.contains("driving") && k === "KeyG"
                ? t("Exit", "خروج")
                : this.get("hud").classList.contains("challenge") &&
                    k === "KeyQ"
                  ? t("Duel", "دوئل")
                  : cd > 0
                    ? cd.toFixed(1)
                    : k === "Space" && !p.flight
                      ? t("Jump", "پرش")
                      : k === "KeyJ" && p.gear
                        ? t("Use", "حمله")
                        : t(en, fa);
      const caption = b.querySelector("small")!;
      if (caption.textContent !== text) caption.textContent = text;
    }
  }
}
