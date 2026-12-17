import { LoadFailure } from "../engine/loading";
import { playerLook } from "../save/profile";
import { rigFor, type Look } from "../save/appearance";
import { aimPunch } from "../animation/hands";
import { Showcase } from "../animation/showcase";
import { gearName } from "../config/skills";
import { Practice } from "../missions/practice";
import { CityGuide } from "../ui/guide";
import { prepareSky } from "../world/sky";
import { disposeRegion } from "../engine/region";
import { districtName, gateArrival, gateAt, gateMarkers } from "../world/gates";
import type { District } from "../world/gates";
import { RooftopTrial, instructor, plaza } from "../missions/rooftop";
import { line } from "../characters/traits";
import { defaultJobs, names } from "../config/catalog";
import { startGear } from "../config/kit";
import { FixedClock } from "../engine/clock";
import { prepareVerona } from "../engine/verona";
import { prepareFleet } from "../engine/fleet";
import { Garage } from "../engine/garage";
import type { districtPhysics } from "../engine/physics";
import type { Silver } from "../missions/silver";
import {
  bay as bayBounds,
  clockCity,
  forge,
  frost,
  places,
} from "../world/layout";
import { bounds, solids, loadMap, blocked, mapIsBay } from "../physics/map";
import { gear } from "../config/kit";
import { Studio } from "../rendering/studio";
import { Residents } from "../world/residents";
import * as T from "three";
import { Fighter, fightersReady, trimModels } from "../characters/fighter";
import type { buildBay } from "../world/bay";
import { floor, arenaSite } from "../physics/map";
import { pose } from "../animation/pose";
import { Controls } from "../input/controls";
import { Follow } from "../camera/follow";
import { Effects } from "../vfx/effects";
import { Battle, center } from "../combat/battle";
import { rank } from "../combat/rules";
import { Hud } from "../ui/hud";
import { Quality } from "../rendering/quality";
import { cfg, save, t } from "../save/profile";
import { fx, track, prepareFoley, footfall } from "../audio/sound";
import { objective, stages, waves } from "../missions/stages";
import { areas, isHumanoid, humanoidIds } from "../config/catalog";
import { icon } from "../ui/icons";
const V = T.Vector3;
export class Game {
  renderer: T.WebGLRenderer;
  scene = new T.Scene();
  studio = new Studio();
  camera = new Follow();
  effects = new Effects(this.scene);
  input: Controls;
  quality: Quality;
  world?: ReturnType<typeof buildBay>;
  p!: Fighter;
  hud!: Hud;
  battle!: Battle;
  active = false;
  show = false;
  display?: Showcase;
  time = 0;
  mode = 0;
  wave = 0;
  area = 0;
  last = 0;
  clock = new FixedClock();
  region?: T.Scene;
  garage?: Garage;
  physics?: Awaited<ReturnType<typeof districtPhysics>>;
  story?: Silver;
  get free() {
    return [1, 10, 11].includes(this.mode);
  }
  ward = false;
  private regionKey = "";
  private worldGate?: ReturnType<typeof gateMarkers>;
  private pendingTravel = false;
  between = 0;
  ended = false;
  spar = false;
  residents = new Residents(this.scene);
  shards: T.Mesh[] = [];
  crystal = new T.OctahedronGeometry(0.42);
  gold = new T.MeshStandardMaterial({
    color: 0xffbe13,
    emissive: 0xd67400,
    flatShading: true,
    roughness: 0.25,
  });
  constructor(
    canvas: HTMLCanvasElement,
    private ui: HTMLElement,
    private onPause: () => void,
    private onEnd: (r: { title: string; html: string }) => void,
  ) {
    // A mobile GPU may reject multisampling while supporting WebGL 2.
    const context =
      canvas.getContext("webgl2", {
        antialias: true,
        powerPreference: "high-performance",
      }) ?? canvas.getContext("webgl2", { antialias: false });
    if (!context || context.isContextLost()) throw new LoadFailure("graphics");
    this.renderer = new T.WebGLRenderer({ canvas, context });
    this.input = new Controls(canvas, this.pause);
    this.studio.bind(canvas, () => this.show);
    this.quality = new Quality(this.renderer, this.camera.cam);
    window.addEventListener("resize", () => {
      this.quality.resize(this.show);
      if (this.show) this.studio.frame(this.p.rig);
    });
    this.renderer.setAnimationLoop(this.frame);
  }
  remove(a?: Fighter | null) {
    if (a) {
      a.root.removeFromParent();
      a.avatar?.dispose();
    }
  }
  trial?: RooftopTrial;
  practice?: Practice;
  trainer?: Fighter;
  stop() {
    this.worldGate?.dispose();
    this.worldGate = undefined;
    this.remove(this.trainer);
    this.trainer = undefined;
    this.trial = undefined;
    this.practice = undefined;
    this.active = this.show = this.input.active = false;
    this.input.reset();
    this.remove(this.p);
    this.remove(this.battle?.enemy);
    this.residents.clear();
    this.garage?.dispose();
    this.garage = undefined;
    this.camera.driving = false;
    this.story?.people.forEach((a) => this.remove(a));
    this.story = undefined;
    this.physics?.dispose();
    this.physics = undefined;
    this.shards.forEach((m) => this.scene.remove(m));
    this.shards = [];
    this.effects.tick(999);
    this.display = undefined;
    if (this.effects.root.parent !== this.scene)
      this.scene.add(this.effects.root);
  }
  demonstrate(air: boolean | "ground" = false) {
    if (!this.show) return;
    const a = this.p;
    this.studio.full = true;
    this.studio.compose(a.rig);
    a.p.setScalar(0);
    a.ground = true;
    this.display = new Showcase(a, this.effects, air);
  }
  async preview(look: Look = playerLook(cfg.character), editing = false) {
    // Load before removing the preview so a failed download leaves a usable view.
    await fightersReady(rigFor(cfg.character, look.body));
    const previousAngle = this.studio.angle;
    const previousRig = this.show ? this.p.rig : -1;
    const next = new Fighter(
      cfg.character,
      false,
      false,
      cfg.job,
      cfg.gear,
      look,
    );
    pose(next, 0, 1);
    this.stop();
    trimModels([next.rig, previousRig]);
    this.renderer.shadowMap.enabled = false;
    this.show = true;
    this.active = true;
    this.time = 0;
    this.last = performance.now();
    this.quality.resize(true);
    this.p = next;
    this.studio.add(this.p.root, this.effects.root);
    this.clock.reset();
    this.p.root.rotation.y = this.studio.angle = editing
      ? previousAngle
      : isHumanoid(this.p.rig)
        ? 0.14
        : -0.31;
    this.studio.actionFrame = 0;
    this.studio.hat = look.body === "robot" ? 0 : look.hat;
    if (!editing)
      this.studio.full = [3, 4, 5, 6].includes(this.p.id) || look.hat === 3;
    this.studio.frame(this.p.rig);
  }
  spawn() {
    const m = this.mode;
    this.remove(this.battle.enemy);
    const boss =
      m === 6 ||
      (m === 0 && cfg.chapter === 2 && this.wave === 2) ||
      (m === 5 && this.wave % 4 === 3);
    const id = [3, 4, 8].includes(m)
      ? cfg.foe
      : (this.wave + this.area + 1) % 3;
    const e = new Fighter(
      id,
      false,
      boss,
      boss ? [6, 3, 1][id] : defaultJobs[id],
      boss ? [1, 3, 4][id] : startGear[defaultJobs[id]],
    );
    if (m === 0 && cfg.chapter === 0) e.hp = e.max = 90;
    e.p.copy(arenaSite(this.area));
    e.p.z -= 4;
    e.face(this.p.p);
    if ((m === 4 || m === 8) && !this.spar) e.think = 9999;
    this.battle.enemy = e;
    this.scene.add(e.root);
    this.effects.burst(center(e), e.color);
    this.camera.locked = true;
    track(boss ? 3 : 2);
  }
  async start(mode: number, arrival?: T.Vector3) {
    void prepareFoley();
    const role = mode === 9 ? 7 : cfg.character;
    const look = playerLook(role);
    const ward = mode >= 9;
    const winter = mode >= 2 && mode <= 8 && cfg.arena === 3;
    const regionKey = winter
      ? "frost"
      : mode === 11
        ? "foundry"
        : ward
          ? "ward"
          : "bay";
    const actors =
      mode === 9
        ? [0, 1, 2, 3, 4, 5, 6, 7]
        : [1, 10, 11].includes(mode)
          ? mode === 1
            ? humanoidIds.slice(0, 3)
            : humanoidIds.slice(3, 6)
          : [3, 4, 8].includes(mode)
            ? [cfg.foe]
            : [0, 1, 2];
    const [create, , physics, story, sky] = await Promise.all([
      winter
        ? import("../world/frost").then((m) => m.prepareFrost())
        : regionKey === "foundry"
          ? import("../world/foundry").then((m) => m.buildFoundry)
          : ward
            ? import("../world/ward").then((m) => m.buildWard)
            : import("../world/bay").then((m) => m.buildBay),
      fightersReady(rigFor(role, look.body), ...actors),
      ward || winter ? import("../engine/physics") : undefined,
      mode === 9 ? import("../missions/silver") : undefined,
      prepareSky(),
      winter ? undefined : prepareFleet(),
      [1, 9, 10, 11].includes(mode) ? prepareVerona() : undefined,
    ]);
    const replace = !this.region || regionKey !== this.regionKey;
    const region = replace ? new T.Scene() : this.region!;
    const oldBoxes = [...solids];
    const previousBay = mapIsBay();
    const previousBounds = bounds();
    const territory = winter
      ? frost
      : !ward
        ? bayBounds
        : mode === 11
          ? forge
          : clockCity;
    let nextBoxes = oldBoxes;
    let world = this.world;
    if (replace) {
      loadMap(!ward && !winter, [], territory);
      try {
        world = create(region, sky);
        nextBoxes = [...solids];
      } catch (error) {
        disposeRegion(region);
        throw error;
      } finally {
        loadMap(previousBay, oldBoxes, previousBounds);
      }
    }
    let nextPhysics: Game["physics"];
    // Build the destination before releasing the live region and actor.
    const props = new T.Scene();
    try {
      nextPhysics = await physics?.districtPhysics(
        props,
        nextBoxes,
        !winter && mode !== 11,
        territory,
      );
    } catch (error) {
      if (replace) disposeRegion(region);
      disposeRegion(props);
      throw error;
    }
    this.stop();
    trimModels([rigFor(role, look.body), ...actors]);
    if (replace) {
      if (this.region) disposeRegion(this.region);
      this.region = region;
      this.regionKey = regionKey;
      this.world = world;
      this.scene.add(region);
      this.scene.fog = region.fog;
      this.scene.background = region.background;
    }
    this.ward = ward;
    loadMap(!ward && !winter, nextBoxes, territory);
    this.physics = nextPhysics;
    for (const object of [...props.children]) this.scene.add(object);
    this.mode = mode;
    this.wave = this.time = this.between = 0;
    this.clock.reset();
    this.ended = this.spar = false;
    this.hud = new Hud(this.ui, mode);
    this.input.bind(this.ui);
    this.hud.get("bag").onclick = () => this.backpack();
    this.hud.get("wheel").onclick = (e) => {
      const target = (e.target as Element).closest<HTMLElement>("[data-slot]");
      this.backpack(target ? Number(target.dataset.slot) : undefined);
    };
    this.area = ward
      ? 0
      : !mode
        ? cfg.chapter
        : winter
          ? 3
          : cfg.arena < 3
            ? cfg.arena
            : 0;
    this.hud.winter = winter;
    const p = (this.p = new Fighter(
      role,
      false,
      false,
      mode === 9 ? 6 : cfg.job,
      mode === 9 ? 1 : cfg.gear,
      look,
    ));
    p.p.copy(arenaSite(this.area));
    p.p.z += ward ? 13 : 8;
    if (arrival) p.p.copy(arrival);
    p.root.rotation.y = Math.PI;
    this.scene.add(p.root);
    this.battle = new Battle(
      p,
      mode,
      this.input,
      this.hud,
      this.effects,
      this.camera,
    );
    this.battle.motor = this.physics?.step;
    if (this.free || mode === 9)
      this.garage = new Garage(this.scene, ward, mode === 11);
    if (mode === 10) {
      this.hud.guide = new CityGuide(
        this.hud,
        this.input,
        p.p,
        () => this.camera.yaw,
        () =>
          !this.battle.enemy &&
          !this.garage?.active &&
          !p.flight &&
          p.ground &&
          !p.wall &&
          !p.busy &&
          (this.trial?.stage === "invite" || this.trial?.stage === "complete"),
        (id) => {
          const place = places[id];
          p.p.set(place.x, 0, place.z);
          p.v.setScalar(0);
          p.charge = 0;
          p.guard = false;
          const yaw = id === 4 ? Math.PI / 2 : -Math.PI / 2;
          p.root.rotation.y = yaw + Math.PI;
          this.camera.yaw = yaw;
          this.camera.pitch = 0.06;
          this.camera.update(p, null, 1);
          this.hud.say(t(place.en, place.fa));
          this.effects.burst(center(p), 0x6bfdff);
        },
      );
      this.trial = new RooftopTrial();
      this.trainer = new Fighter(
        7,
        false,
        false,
        defaultJobs[7],
        startGear[defaultJobs[7]],
      );
      this.trainer.p.copy(instructor);
      this.trainer.root.rotation.y = Math.PI / 3;
      this.scene.add(this.trainer.root);
    }
    if (mode === 9 || mode === 10)
      this.hud
        .get("hud")
        .insertAdjacentHTML("beforeend", '<div id="waypoint" hidden></div>');
    if (mode === 9) {
      this.story = new story!.Silver(this.scene);
    } else if (!this.free) this.spawn();
    else if (mode === 1) {
      track(1);
      for (const [x, y, z] of [
        [0, 2, 0],
        [10, 6, -23],
        [0, 13, -69],
        [40, 20, -42],
        [64, 25, -18],
      ]) {
        const m = new T.Mesh(this.crystal, this.gold);
        m.position.set(x, y, z);
        m.scale.y = 1.6;
        this.shards.push(m);
        this.scene.add(m);
      }
    }
    if (mode === 4)
      this.practice = new Practice(
        this.battle,
        this.area,
        this.input,
        this.hud,
      );
    if (this.free) {
      this.worldGate = gateMarkers(mode);
      this.scene.add(this.worldGate.group);
    }
    this.camera.yaw = 0;
    this.camera.pitch = ward ? 0.054 : mode === 1 ? 0.044 : 0.13;
    this.camera.shake = 0;
    this.camera.update(p, this.battle.enemy, 1);
    this.hud.say(
      mode === 3
        ? names(cfg.foe) + " • " + line(cfg.foe)
        : mode === 0
          ? "0" + (cfg.chapter + 1) + "   /   " + stages()[cfg.chapter][0]
          : mode === 11
            ? districtName(11)
            : mode === 10
              ? t("Tap the map or press M", "نقشه را لمس کن یا M را بزن")
              : ward
                ? t("Clock City • Silver Ward", "شهر ساعت • محلهٔ نقره‌ای")
                : areas()[this.area],
      2.35,
    );
    this.resume();
  }
  async travel(to: District) {
    if (!this.free || this.pendingTravel || this.mode === to) return false;
    this.pendingTravel = true;
    this.active = this.input.active = false;
    this.input.reset();
    try {
      const { hp, energy, stamina, meter, gear, form } = this.p;
      await this.start(to, gateArrival(this.mode, to));
      Object.assign(this.p, {
        hp: Math.min(hp, this.p.max),
        energy,
        stamina,
        meter,
        gear,
      });
      this.p.setForm(form);
      return true;
    } catch (error) {
      console.error("District unavailable", error);
      this.hud.say(
        t(
          "Gate unavailable. Try again.",
          "دروازه در دسترس نیست. دوباره امتحان کن.",
        ),
        4,
      );
      this.resume();
      return false;
    } finally {
      this.pendingTravel = false;
    }
  }

  pause = () => {
    if (!this.active || this.show || this.ended) return;
    if (this.hud.guide?.open) {
      this.hud.guide.toggle(false);
      return;
    }
    if (this.hud.wheel) {
      this.backpack();
      return;
    }
    this.active = this.input.active = false;
    this.input.reset();
    track(-1);
    this.onPause();
  };
  resume() {
    this.renderer.shadowMap.enabled = cfg.quality >= 2;
    this.quality.resize();
    this.active = this.input.active = true;
    this.last = performance.now();
    this.hud.scale();
    track(!this.battle.enemy ? 1 : this.battle.enemy?.boss ? 3 : 2);
  }
  finish(win: boolean) {
    this.battle.resetChain();
    this.ended = true;
    this.input.active = false;
    track(-1);
    if (win) {
      fx("clear");
      this.p.act("win", 1.22);
    }
    const s = this.battle.stats,
      r = rank(this.time, s.max, s.hits, s.attempts, s.damage, s.dodges);
    const next = win && !this.mode && cfg.chapter < 2;
    const id = String(this.mode);
    if (win || this.mode === 5) {
      const old = cfg.records[id];
      if (!old || old.score < r.score) cfg.records[id] = r;
      if (next) cfg.chapter++;
      else if (!this.mode) cfg.done = true;
      save();
    }
    const title = win
      ? next
        ? t("Gate restored", "دروازه باز شد")
        : this.mode === 9
          ? cfg.mercy
            ? t("The passengers return", "مسافران به خانه برگشتند")
            : t("The palace falls silent", "زمان در قصر ایستاد")
          : t("Mission clear", "مأموریت کامل شد")
      : t("Defeated", "شکست");
    this.hud.say(title);
    this.between = 1.25;
    this.result = {
      title,
      html: `<h2>${r.rank} · ${r.score}</h2><p>${t("Time", "زمان")} ${r.time}s &nbsp; / &nbsp; ${t("Best combo", "بهترین زنجیره")} ${s.max} &nbsp; / &nbsp; ${t("Damage taken", "آسیب دریافتی")} ${Math.round(s.damage)}<br>${t("Rivals defeated", "حریفان شکست‌خورده")} ${this.wave}</p>
 <button class="row primary" data-a="${next ? "next" : "restart"}">${icon("Play")}${next ? t("Next chapter", "فصل بعد") : t("Play again", "دوباره")}</button>
 <button class="row" data-a="home">${icon("House")}${t("Main menu", "منوی اصلی")}</button>`,
    };
  }
  result = { title: "", html: "" };
  step(dt: number) {
    const b = this.battle,
      e = b.enemy,
      p = this.p;
    if (b.freeze > 0) {
      b.freeze -= dt;
      return;
    }
    this.effects.tick(dt);
    if (this.ended) {
      p.tick(dt);
      e?.tick(dt);
      this.between -= dt;
      if (this.between <= 0) {
        this.active = false;
        this.onEnd(this.result);
      }
      return;
    }
    this.time += dt;
    if (this.practice) {
      const advance = this.input.edge("KeyY");
      if (advance || this.input.edge("KeyU")) {
        this.spar = false;
        this.between = 0;
        this.effects.tick(999);
        this.camera.locked = true;
        this.practice.reset(advance);
        return;
      }
    }
    const interact = this.input.tap("KeyG");
    const gate =
      this.free && !e && !this.garage?.active && gateAt(this.mode, p.p);
    if (interact && gate) {
      this.hud.say(t("Opening gate…", "دروازه در حال باز شدن است…"), 3);
      void this.travel(gate.to);
      return;
    }
    if (interact && e && [4, 8].includes(this.mode)) {
      this.spar = !this.spar;
      e.think = this.spar ? 0.3 : 9999;
      e.phase = 0;
      if (this.practice) {
        this.hud.get("hud").classList.toggle("sparring", this.spar);
        if (!this.spar) this.practice.reset();
      }
      this.hud.say(
        this.spar
          ? t("Rival active", "حریف فعال")
          : t("Rival passive", "حریف غیرفعال"),
      );
    }
    const trial = this.trial;
    if (trial && !e && !this.garage?.active) {
      const transition = trial.update(p.p, p.ground && !p.wall, interact);
      if (transition === "spawn") {
        const partner = new Fighter(7, false, false, defaultJobs[7], 0);
        partner.p.copy(plaza).add(new V(0, 0, -3));
        partner.hp = partner.max = 9999;
        this.scene.add(partner.root);
        this.challenge(partner);
        partner.think = 9999;
        b.comboGuide = true;
        return;
      }
      if (transition) this.hud.say(trial.prompt(0), 2);
      if (transition === "climb") return;
    }
    if (!e && this.garage?.use(p, interact, this.camera)) {
      if (this.garage.active) {
        this.garage.drive(p, this.input, this.camera, dt);
        if (this.free)
          this.residents.update(
            p,
            dt,
            this.time,
            false,
            this.hud,
            this.ward,
            true,
            this.mode === 10,
          );
        else this.story?.tick(p, dt, this.time, false, this.hud, true);
      }
      return;
    }
    if (this.free) {
      this.residents.update(
        p,
        dt,
        this.time,
        interact,
        this.hud,
        this.ward,
        !!e,
        this.mode === 10,
      );
      const r = this.residents.rival;
      if (r && !e && this.input.tap("KeyQ")) {
        const id = [...this.residents.people].find(([, a]) => a === r)![0];
        this.residents.rest.set(id, this.time + 30);
        this.residents.people.delete(id);
        const challenger = new Fighter(
          r.id,
          false,
          false,
          defaultJobs[r.id],
          startGear[defaultJobs[r.id]],
        );
        challenger.p.copy(r.p);
        this.remove(r);
        this.scene.add(challenger.root);
        this.challenge(challenger);
      }
    }
    if (!this.spar) this.practice?.step(dt);
    b.step(dt);
    if (trial?.stage === "combo" && b.tutorial === 3 && b.enemy?.ground) {
      trial.stage = "complete";
      b.comboGuide = false;
      this.remove(b.enemy);
      b.enemy = null;
      b.shots = [];
      track(1);
      this.hud.say(trial.prompt(3), 3);
    }
    if (p.dead || (this.mode === 7 && this.time >= 90)) {
      this.finish(false);
      return;
    }
    if (this.story || this.free) {
      const foe = this.story?.tick(
        p,
        dt,
        this.time,
        interact,
        this.hud,
        !!b.enemy,
      );
      if (foe === -1) {
        this.finish(true);
        return;
      }
      if (foe !== undefined) {
        const rival = new Fighter(
          foe,
          false,
          foe === 6,
          [0, 0, 0, 1, 3, 5, 6][foe],
          [0, 0, 0, 4, 3, 5, 1][foe],
        );
        rival.p.copy(this.story!.points[0]);
        rival.p.z -= 4;
        if (blocked(rival.p)) rival.p.z += 8;
        this.scene.add(rival.root);
        this.challenge(rival);
      }
      if (b.enemy) {
        if (b.enemy.dead && (this.between += dt) > 1) {
          this.wave++;
          this.between = 0;
          this.remove(b.enemy);
          b.enemy = null;
          b.shots = [];
          track(1);
          p.hp = p.max;
          if (this.story) this.story.advance(this.hud);
          else
            this.hud.say(
              t("Duel won • full recovery", "پیروزی در دوئل • بازیابی کامل"),
            );
        }
        return;
      }
      if (this.mode === 10 || this.mode === 11) {
        p.energy = p.meter = 100;
      }
      if (this.mode !== 1) return;
      p.energy = 100;
      p.meter = 100;
      this.shards = this.shards.filter((m) => {
        m.rotation.y += dt * 2;
        if (m.position.distanceTo(center(p)) > 2.5) return true;
        this.scene.remove(m);
        this.effects.burst(m.position, 0xffd534);
        fx("form");
        return false;
      });
      if (!this.shards.length && !this.wave) {
        this.wave = 1;
        this.hud.say(
          t(
            "All shards found • Explore freely",
            "همهٔ تکه‌ها پیدا شدند • گشت آزاد ادامه دارد",
          ),
          4,
        );
        p.energy = p.meter = 100;
      }
      return;
    }
    if (e?.dead) {
      this.between += dt;
      if (this.between >= 1.13) {
        this.between = 0;
        this.wave++;
        if (this.wave >= waves(this.mode, cfg.chapter)) {
          this.finish(true);
          return;
        }
        p.hp = Math.min(p.max, p.hp + (this.mode === 5 ? 9 : 35));
        b.shots = [];
        this.spawn();
        this.hud.say(t("Wave ", "موج ") + (this.wave + 1));
      }
    }
  }
  challenge(e: Fighter) {
    this.battle.enemy = e;
    e.face(this.p.p);
    e.think = 1.2;
    this.camera.locked = true;
    this.effects.burst(center(e), e.color);
    track(e.boss ? 3 : 2);
    this.hud.say(
      e.boss
        ? t(
            "Rex • Every stolen hour belongs to me!",
            "رکس • هر ساعت دزدیده‌شده مال من است!",
          )
        : t("Duel • Target locked", "دوئل • هدف قفل شد"),
      1.4,
    );
  }
  drawActor(a: Fighter, dt: number) {
    if (!a.stasis) {
      pose(a, this.time, dt);
      if (a === this.p && a.movement.stepSide)
        footfall(
          a.movement.stepSide,
          a.movement.speed,
          [4, 5, 6].includes(a.id),
        );
    }
    if (a.seal || a.stasis || a.special) {
      const stamp = a.stasis || a.seal;
      const sigil = this.effects.add(
        "disc",
        center(a),
        a.stasis ? 0xff806b : a.seal ? 0xac68ff : a.color,
        stamp ? 1.14 : 0.89,
        1 / 60,
        0.72,
        stamp ? 6 : 9,
      );
      sigil.rotation.x = Math.PI / 2;
      sigil.position.y = a.p.y + (stamp ? 0.94 : 0.058);
      sigil.rotateZ(this.time * (stamp ? -1.5 : 1.32));
      if (a.special && a.id === 4)
        this.effects.add("orb", center(a), a.color, 1.35, 1 / 60, 0.86, 8);
    }
    const pos = a.p.clone();
    pos.y = floor(pos.x, pos.z, pos.y) + 0.043;
    const walking =
      a.movement.weight > 0.01 &&
      a.ground &&
      !a.flight &&
      !a.wall &&
      a.avatar &&
      "joint" in a.avatar
        ? a.avatar
        : undefined;
    this.effects.contact(
      pos,
      a.p.y - pos.y,
      this.renderer.shadowMap.enabled,
      walking ? a.movement.weight : 0,
    );
    if (walking) {
      const surface = pos.y + 0.002;
      const yaw = a.root.rotation.y;
      for (const side of ["L", "R"]) {
        walking.joint["J_Bip_" + side + "_Foot"].getWorldPosition(pos);
        const lift = pos.y - a.p.y - walking.baseAnkle * a.root.scale.y;
        const w =
          a.movement.weight * (1 - T.MathUtils.smoothstep(lift, 0, 0.2));
        if (w < 0.03) continue;
        pos.set(
          pos.x + Math.sin(yaw) * 0.065,
          surface,
          pos.z + Math.cos(yaw) * 0.065,
        );
        this.effects.sole(pos, yaw, w);
      }
    }
    if (a.guard)
      this.effects.guard(
        center(a),
        a.root.getWorldDirection(new V()),
        a.blockTime,
        a.job === 6,
      );
    else if (
      a !== this.p &&
      a.strike &&
      a.wind > 0 &&
      !a.stun &&
      a.action !== "orb"
    ) {
      this.effects.warning(
        center(a),
        a.root.getWorldDirection(new V()),
        (a.duration - a.timer) / a.wind,
        a.action === "beam",
      );
    } else if (a.form) {
      this.effects.add(
        "orb",
        center(a),
        a.color,
        0.86,
        1 / 60,
        0.66,
        8,
      ).scale.y = 1.36;
      if (Math.floor(this.time * 60) % (cfg.quality === 0 ? 8 : 4) === 0) {
        const s = center(a);
        s.x += Math.random() - 0.5;
        s.z += Math.random() - 0.5;
        s.y -= 0.91;
        const m = this.effects.add("spark", s, a.color, 0.032, 0.42, 0.65);
        m.userData.v = new V(0, 6 + Math.random() * 4, 0);
        m.scale.y = 0.25;
      }
    }
  }
  park() {
    if (this.mode !== 1 || !cfg.parkour) return;
    const a = this.p;
    a.wall = null;
    a.flight = false;
    a.ground = true;
    a.timer = a.charge = 0;
    a.strike = false;
    a.stamina = 100;
    a.v.setScalar(0);
    a.p.set(-25, 0, -33);
    a.root.rotation.y = Math.PI;
    this.camera.yaw = 0;
    this.camera.pitch = -0.09;
    this.camera.update(a, null, 1);
    this.hud.say(
      t("Sprint straight up the tower", "مستقیم به طرف برج بدوید"),
      2,
    );
  }
  backpack(slot?: number) {
    if (!this.active || this.ended || this.garage?.active) return;
    const h = this.hud;
    if (slot !== undefined) {
      if (this.p.gear !== slot) this.battle.resetChain();
      this.p.gear = slot;
      if (this.mode !== 9) cfg.gear = slot;
      save();
      fx("ui");
      h.say(
        gearName(this.p.id, this.p.job, slot) + " · " + gear()[slot][1],
        1.1,
      );
    }
    h.wheel = slot === undefined && !h.wheel;
    h.get("wheel").hidden = !h.wheel;
    h.get("wheel")
      .querySelectorAll("button[data-slot]")
      .forEach((b) =>
        b.setAttribute(
          "aria-pressed",
          String(Number((b as HTMLElement).dataset.slot) === this.p.gear),
        ),
      );
    this.input.reset();
    this.ui
      .querySelectorAll(".pressed")
      .forEach((e) => e.classList.remove("pressed"));
    const stick = this.ui.querySelector<HTMLElement>("[data-k=stick]")!;
    stick.style.cssText = "";
  }
  frame = (now: number) => {
    if (!this.active) return;
    const delta = Math.max(0, (now - this.last) * 0.001);
    this.last = now;
    const dt = Math.min(0.1, delta);
    if (!this.show) this.quality.monitor(delta);
    const cam = this.camera.cam;
    if (this.show) {
      this.p.root.rotation.y =
        this.studio.angle + Math.sin(this.time * 0.68) * 0.11;
      this.clock.advance(dt, (step) => {
        this.time += step;
        this.effects.tick(step);
        if (this.display?.step(step)) this.display = undefined;
        this.studio.followAction(this.p.rig, !!this.display, step);
        pose(this.p, this.time, step);
      });
      this.renderer.render(this.studio, this.studio.camera);
      return;
    } else {
      this.input.poll(dt);
      if (this.hud.guide?.controls()) return;
      if (this.input.tap("KeyB")) this.backpack();
      for (let j = 0; j < 6; j++)
        if (this.input.tap("Digit" + (j + 1))) this.backpack(j);
      if (this.input.tap("KeyH")) this.hud.toggle();
      if (this.hud.wheel) return;
      if (this.input.tap("KeyP")) this.park();
      if (this.input.tap("Escape")) {
        this.pause();
        return;
      }
      // Pose and particle emission advance on the simulation clock. A hit stop
      // freezes cloth, IK, mixer clips and the contact pose on every refresh rate.
      this.clock.advance(dt, (step) => {
        if (!this.active) return;
        const frozen = this.battle.freeze > 0;
        this.step(step);
        if (frozen || !this.active) return;
        if (!this.garage?.active) this.drawActor(this.p, step);
        if (this.trainer) pose(this.trainer, this.time, step);
        if (this.battle.enemy) this.drawActor(this.battle.enemy, step);
        if (this.battle.catchPair) this.battle.catchPair.align();
        else if (this.battle.enemy) aimPunch(this.p, this.battle.enemy);
      });
      const e = this.battle.enemy;
      this.camera.update(this.p, e, dt);
      cam.updateMatrixWorld();
      if (this.garage)
        for (const car of this.garage.cars)
          car.clearView(cam, this.garage.active === car);
      this.hud.get("hud").classList.toggle("driving", !!this.garage?.active);
      this.hud
        .get("hud")
        .classList.toggle("challenge", !!this.residents.rival && !e);
      this.hud.get("hud").classList.toggle("fighting", !!e);
      const guide = this.hud.guide;
      if (!e) guide?.update(this.p.flight, !!this.garage?.active);
      const quest = this.story;
      const trial = this.trial;
      if (quest || trial) {
        const mark = this.hud.get("waypoint");
        const target = guide?.target ?? quest?.points[0] ?? trial?.target;
        mark.hidden = !!e || !target || (quest?.points.length ?? 0) > 1;
        if (!mark.hidden && target) {
          const dir = target
            .clone()
            .add(new V(0, 2.4, 0))
            .project(cam);
          const behind = dir.z > 1;
          mark.style.left =
            T.MathUtils.clamp(50 + dir.x * (behind ? -100 : 50), 8, 92) + "%";
          mark.style.top =
            (behind ? 52 : T.MathUtils.clamp(50 - dir.y * 50, 24, 76)) + "%";
          if (guide?.direction) {
            if (
              mark.dataset.turn !== guide.turn ||
              mark.dataset.distance !== guide.direction
            ) {
              mark.dataset.turn = guide.turn;
              mark.dataset.distance = guide.direction;
              mark.innerHTML =
                icon(guide.turn) + "<span>" + guide.direction + "</span>";
            }
          } else {
            if (mark.dataset.turn) {
              delete mark.dataset.turn;
              delete mark.dataset.distance;
            }
            mark.textContent =
              "◆ " + Math.round(target.distanceTo(this.p.p)) + t(" m", " متر");
          }
        }
      }
      const gate =
        this.free && !e && !this.garage?.active && gateAt(this.mode, this.p.p);
      this.hud.update(
        this.p,
        e,
        cam,
        dt,
        this.camera.yaw,
        this.camera.locked,
        this.mode === 7 ? Math.max(0, 90 - this.time) : this.time,
        gate
          ? t("G • Gate to ", "G • دروازهٔ ") + districtName(gate.to)
          : !e &&
              guide?.label &&
              !this.garage?.near &&
              (!this.residents.rival || this.garage?.active)
            ? guide.label +
              (this.garage?.active ? " · " + this.garage.prompt : "")
            : !e &&
                this.free &&
                this.residents.rival &&
                !this.garage?.active &&
                !this.garage?.near &&
                !trial?.close(this.p.p)
              ? t("G Talk · Q Duel", "G گفتگو · Q دوئل")
              : trial && (trial.stage === "combo" || !e) && !this.garage?.active
                ? this.garage?.prompt ||
                  (trial.stage === "invite" && trial.close(this.p.p)
                    ? t("G • ", "G • ")
                    : "") + trial.prompt(this.battle.tutorial)
                : e && (quest || this.free)
                  ? t("Duel • Q Lock", "دوئل • قفل Q")
                  : this.garage?.prompt ||
                    quest?.hint ||
                    (quest
                      ? (quest.close ? "G • " : "") + quest.goal
                      : this.mode === 11
                        ? districtName(11)
                        : this.mode === 10
                          ? t("Clock City • Explore", "گشت در شهر ساعت")
                          : this.p.wall
                            ? t("Wall run", "دیوارنوردی") +
                              " · " +
                              Math.round(this.p.p.y) +
                              t(" m", " متر")
                            : this.mode === 1 && this.residents.near
                              ? t("G • Talk + recharge", "G • گفتگو و شارژ")
                              : this.mode === 1 && !this.shards.length
                                ? t("Explore Astral Bay", "گردش آزاد در شهر")
                                : this.practice
                                  ? this.practice.prompt(this.spar)
                                  : objective(
                                      this.mode,
                                      cfg.chapter,
                                      this.wave,
                                      5 - this.shards.length,
                                    )),
        guide?.target && !e
          ? [guide.target]
          : (quest?.points ??
              (trial?.target
                ? [trial.target]
                : this.shards.map((s) => s.position))),
        this.battle.chain,
      );
    }
    this.world!(this.time, cam, this.mode === 8 && cfg.dusk && !this.show);
    this.renderer.render(this.scene, cam);
  };
}
