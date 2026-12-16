import { Vector3 } from "three";
import { cfg, t, save } from "../save/profile";
import { places } from "../world/layout";
import { CityRoutes, lengthOf, type Location } from "../world/routes";
import { solids } from "../physics/map";
import type { Hud } from "./hud";
import type { Controls } from "../input/controls";
import { icon } from "./icons";
import { fx } from "../audio/sound";
import { left, top, width, height } from "./streets";
import "./guide.css";

const name = (id: number) => t(places[id].en, places[id].fa);
const stamp = (id: number) => (id >= 4 ? 1 << (id - 4) : 0);
const visited = (id: number) => !!(cfg.stamps & stamp(id));
const total = () => places.reduce((n, _, i) => n + Number(visited(i)), 0);
const locale = (n: number) =>
  cfg.fa ? String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]) : String(n);
const metres = (length: number) => locale(Math.round(length)) + t(" m", " متر");

export class CityGuide {
  open = false;
  selected = -1;
  preview = 4;
  private router?: CityRoutes;
  private panel: HTMLDivElement;
  private radar: HTMLElement;
  private heading = new Vector3();
  private wasFlying = false;
  private activePath: Location[] = [];
  turn: "CornerUpRight" | "CornerUpLeft" | "ArrowUp" = "ArrowUp";
  direction = "";
  label = "";
  get target() {
    return this.selected < 0 ? undefined : this.heading;
  }
  get path() {
    return this.activePath;
  }
  constructor(
    private hud: Hud,
    private input: Controls,
    private position: Vector3,
    private yaw: () => number,
    private canTravel: () => boolean,
    private travel: (id: number) => void,
  ) {
    this.radar = hud.get("map");
    this.radar.onclick = () => this.toggle();
    this.panel = document.createElement("div");
    this.panel.id = "atlas";
    this.panel.hidden = true;
    this.panel.setAttribute("role", "dialog");
    this.panel.setAttribute("aria-modal", "true");
    this.panel.setAttribute("aria-label", t("Clock City map", "نقشهٔ شهر ساعت"));
    hud.get("hud").append(this.panel);
    this.panel.onclick = (event) => {
      const button = (event.target as Element).closest("button");
      if (!button || button.disabled) return;
      if (button.dataset.place !== undefined)
        this.focus(Number(button.dataset.place));
      else if (button.id === "chartGo") this.choose(this.preview);
      else if (button.id === "chartClear") this.choose(-1);
      else if (button.id === "chartClose") this.toggle(false);
      else if (button.id === "chartFast" && this.quick()) {
        this.choose(-1);
        this.travel(this.preview);
      }
    };
  }
  private quick() {
    return total() === 4 && this.preview >= 4 && this.canTravel();
  }
  toggle(force = !this.open) {
    if (force && (!this.input.active || this.hud.wheel)) return;
    this.open = force;
    this.input.reset();
    this.panel.hidden = !this.open;
    this.radar.setAttribute("aria-expanded", String(this.open));
    this.hud.get("hud").classList.toggle("reading", this.open);
    if (!this.open) {
      this.radar.blur();
      this.panel.replaceChildren();
      return;
    }
    const stamps = total();
    const next = places.findIndex((_, i) => i >= 4 && !visited(i));
    this.preview = this.selected >= 0 ? this.selected : next < 0 ? 4 : next;
    const pin = (x: number, z: number) => {
      if (Math.hypot(x - this.position.x, z - this.position.z) < 16) {
        x += x <= this.position.x ? -16 : 16;
        z += z < this.position.z ? -9 : 9;
      }
      return (
        "left:" +
        (100 * (x - left)) / width +
        "%;top:" +
        (100 * (z - top)) / height +
        "%"
      );
    };
    const seal = (i: number) =>
      visited(i) ? "<em>" + icon("Check") + "</em>" : "";
    this.panel.innerHTML = `
    <section class="atlasWindow">
      <div class="chartHead">
        <h2>${icon("Compass")}${t("Clock City", "شهر ساعت")}</h2>
        <span class="chartStamps">${icon("Star")}${t("Stamps", "مُهرهای سفر")} <b dir="ltr">${locale(stamps)} / ${locale(4)}</b></span>
        <button id="chartClose" aria-label="${t("Close map", "بستن نقشه")}">${icon("X")}</button>
      </div>
      <div class="citySheet">
        <div class="cityPaper">
          <canvas aria-hidden="true"></canvas>
          ${places.map(({ x, z, color }, i) => `<button data-place="${i}" aria-label="${name(i)}" style="--hue:${color};${pin(x, z)}">${locale(i + 1)}${seal(i)}</button>`).join("")}
          <span class="north" dir="ltr">▴ N</span>
        </div>
        <div class="chartLegend">
         <span>${t("You", "شما")}</span><span>${t("Route", "مسیر")}</span><span>${t("Gate", "دروازه")}</span>
        </div>
      </div>
      <div class="destinations">
        <div id="chartList">${places.map(({ color }, i) => `<button data-place="${i}" style="--hue:${color}"><b>${locale(i + 1)}</b><span>${name(i)}</span>${seal(i)}</button>`).join("")}</div>
        <div id="chartNote"></div>
        <div class="chartActions">
          <button id="chartClear" ${this.selected < 0 ? "hidden" : ""}>${t("Clear", "لغو مسیر")}</button>
          <button id="chartFast" hidden>${icon("FastForward")}${t("Travel", "سفر سریع")}</button>
          <button id="chartGo"></button>
        </div>
      </div>
    </section>`;
    this.focus(this.preview);
    this.hud.get("chartGo").focus({ preventScroll: true });
  }
  private route(i: number) {
    this.router ??= new CityRoutes(solids);
    return this.router.route(this.position, i);
  }
  private focus(id: number) {
    this.preview = id;
    const path = this.route(id);
    const start = this.hud.get("chartGo");
    const distance = lengthOf(path);
    this.panel
      .querySelectorAll<HTMLElement>("[data-place]")
      .forEach((b) =>
        b.setAttribute("aria-pressed", String(Number(b.dataset.place) === id)),
      );
    this.hud.streets!.overview(
      this.panel.querySelector("canvas")!,
      this.position,
      this.yaw(),
      path,
    );
    start.textContent = t("Guide me", "مسیریابی") + "  ·  " + metres(distance);
    this.hud.get("chartFast").hidden = !this.quick();
    this.hud.get("chartNote").textContent =
      total() < 4
        ? t(
            "Visit stops 5–8 to unlock fast travel.",
            "با دیدن مقصدهای ۵ تا ۸ سفر سریع باز می‌شود.",
          )
        : t(
            "Fast travel to stops 5–8 while on foot.",
            "سفر سریع به مقصدهای ۵ تا ۸ هنگام پیاده‌روی فعال است.",
          );
  }
  private choose(id: number) {
    this.selected = id;
    this.activePath = [];
    this.label = this.direction = "";
    this.toggle(false);
    fx("ui");
  }
  controls() {
    if (this.input.menuKey("KeyM")) {
      this.toggle();
      return true;
    }
    if (!this.open) return false;
    if (this.input.menuKey("Escape")) this.toggle(false);
    else if (this.input.menuKey("Enter") || this.input.menuKey("Space"))
      this.choose(this.preview);
    else if (this.input.menuKey("Backspace")) this.choose(-1);
    else {
      for (let j = 0; j < places.length; j++)
        if (this.input.menuKey("Digit" + (j + 1))) this.focus(j);
      if (this.input.menuKey("ArrowDown") || this.input.menuKey("ArrowRight"))
        this.focus((this.preview + 1) % places.length);
      if (this.input.menuKey("ArrowUp") || this.input.menuKey("ArrowLeft"))
        this.focus((this.preview + places.length - 1) % places.length);
    }
    return true;
  }
  update(flying: boolean, driving: boolean) {
    const p = this.position;
    if (p.y < 4.2) {
      const id = places.findIndex(
        (q, i) =>
          (i === this.selected || (i >= 4 && !visited(i))) &&
          Math.hypot(p.x - q.x, p.z - q.z) < 5.4,
      );
      if (id >= 0) {
        let msg = name(id);
        if (id >= 4 && !visited(id)) {
          cfg.stamps = (cfg.stamps | stamp(id)) & 15;
          save();
          fx("clear");
          msg +=
            "  •  " +
            (total() === 4
              ? t("Fast travel unlocked", "سفر سریع باز شد")
              : t("Stamp ", "مُهر ") + locale(total()) + "/" + locale(4));
        }
        if (id === this.selected) {
          this.selected = -1;
          this.activePath = [];
          this.label = this.direction = "";
        }
        this.hud.say(msg, 2.4);
      }
    }
    if (this.selected < 0) return;
    const from = this.activePath[0];
    if (
      from &&
      this.wasFlying === flying &&
      Math.hypot(from.x - p.x, from.z - p.z) < 0.87
    )
      return;
    const dest = places[this.selected];
    const path = (this.activePath = flying
      ? [{ x: p.x, z: p.z }, dest]
      : this.route(this.selected));
    this.wasFlying = flying;
    const point =
      path.find((q) => Math.hypot(q.x - p.x, q.z - p.z) > (driving ? 6 : 3)) ??
      dest;
    this.heading.set(point.x, 0, point.z);
    const next = path[path.indexOf(point) + 1];
    this.turn = "ArrowUp";
    if (next) {
      const cross =
        (point.x - p.x) * (next.z - point.z) -
        (point.z - p.z) * (next.x - point.x);
      if (Math.abs(cross) > 1.4)
        this.turn = cross > 0 ? "CornerUpRight" : "CornerUpLeft";
    }
    this.direction = metres(Math.hypot(point.x - p.x, point.z - p.z));
    this.label = name(this.selected) + " · " + metres(lengthOf(path));
  }
}
