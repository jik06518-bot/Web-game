import { LoadFailure, readAsset } from "../engine/loading";
import { disposeRegion } from "../engine/region";
import { appearance, rigFor, type Look } from "../save/appearance";
import { motionReady } from "../animation/library";
import { Footwork } from "../animation/footwork";
import type { Wall } from "../physics/parkour";
import { Avatar } from "./avatar";
import * as T from "three";
import { startGear } from "../config/kit";
import { defaultJobs, forms, roster, isHumanoid } from "../config/catalog";
import { Companion } from "./companion";
import type { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
const files = [
  "kael",
  "ryn",
  "sora",
  "mage",
  "robot",
  "barbarian",
  "knight",
  "mira",
  "lyra",
  "nell",
];
const models: GLTF[] = [];
export async function fightersReady(...ids: number[]) {
  const { GLTFLoader } =
    await import("three/examples/jsm/loaders/GLTFLoader.js");
  await Promise.all([
    motionReady(),
    ...[...new Set(ids)].map(async (id) => {
      if (models[id]) return;
      const name = files[id];
      try {
        const loader = new GLTFLoader();
        const url = "./assets/" + name + ".glb";
        models[id] = await readAsset(url, (bytes) =>
          loader.parseAsync(bytes, ""),
        );
      } catch (error) {
        throw new LoadFailure("character", error, id);
      }
    }),
  ]);
}
// Every skin clone shares its geometry and texture with its GLB. Only
// discard templates after the previous scene's actors are no longer live.
export function trimModels(keep: number[]) {
  for (const [id, model] of models.entries()) {
    if (!model || keep.includes(id)) continue;
    disposeRegion(model.scene);
    delete models[id];
  }
}

export class Fighter {
  avatar?: Avatar | Companion;
  job = 0;
  gear = 0;
  wall: Wall | null = null;
  pace = 0;
  roaming = false;
  hover = 0;
  readonly bodyScale: number;
  readonly rig: number;
  root = new T.Group();
  p = this.root.position;
  v = new T.Vector3();
  bones: Record<string, T.Object3D> = {};
  hot = { value: 0 };
  hp: number;
  max: number;
  form = 0;
  energy = 100;
  stamina = 100;
  meter = 0;
  flight = false;
  ground = true;
  airJump = true;
  tactic = 0;
  dodgeDelay = 0;
  action = "";
  timer = 0;
  duration = 0;
  wind = 0;
  strike = false;
  inv = 0;
  guard = false;
  blockTime = 0;
  dash = 0;
  blink = 0;
  auto = 0;
  stun = 0;
  flash = 0;
  recoil = 0;
  impactSide = 0;
  impactRise = 0;
  chain = 0;
  combo = 0;
  link = 0;
  charge = 0;
  special = 0;
  seal = 0;
  stasis = 0;
  cool = 0;
  think = 1;
  phase = 0;
  dead = false;
  stride = 0;
  movement = new Footwork();
  constructor(
    public id: number,
    public npc = false,
    public boss = false,
    job = 0,
    gear = 0,
    readonly look: Look = appearance(id),
  ) {
    const rig = (this.rig = rigFor(id, look.body));
    this.bodyScale = [
      1.16, 1.21, 1.16, 1.12, 1.09, 1.16, 1.16, 1.19, 1.14, 1.15,
    ][rig];
    this.job = job;
    this.gear = gear;
    if (isHumanoid(rig)) {
      for (const name of [
        "Hips",
        "Head",
        "Spine",
        ...["Arm", "Elbow", "Leg", "Knee", "Hand", "Foot"].flatMap((x) => [
          x + "L",
          x + "R",
        ]),
      ])
        this.bones[name] = new T.Object3D();
      this.avatar = new Avatar(this, models[rig].scene);
    } else this.avatar = new Companion(this, models[rig]);
    this.root.traverse((o) => {
      if (o instanceof T.Mesh && o.material.side !== T.BackSide)
        o.castShadow = true;
    });
    this.hp = this.max = Math.round(
      120 *
        roster[id][6] *
        (job === 3 ? 1.32 : job === 5 ? 1.22 : 1) *
        (boss ? 1.65 : 1),
    );
    this.root.scale.setScalar((boss ? 1.13 : 1) * (npc ? 1 : this.bodyScale));
    this.setForm(boss ? (id % 3) + 1 : 0);
  }
  setForm(f: number) {
    this.form = f;
  }
  get style() {
    return forms[this.form];
  }
  get color() {
    return this.form ? this.style[2] : roster[this.id][7];
  }
  face(pt: T.Vector3) {
    this.root.rotation.y = Math.atan2(pt.x - this.p.x, pt.z - this.p.z);
  }
  act(key: string, time: number, wind = 0) {
    this.action = key;
    this.timer = this.duration = time;
    this.wind = wind;
    this.strike = wind > 0;
  }
  get finisher() {
    return this.job === defaultJobs[this.id] &&
      this.gear === startGear[this.job]
      ? this.id
      : -1;
  }
  get busy() {
    return this.timer > 0 || this.stun > 0 || this.dead;
  }
  tick(dt: number) {
    for (const k of [
      "special",
      "seal",
      "stasis",
      "timer",
      "dodgeDelay",
      "inv",
      "blink",
      "dash",
      "auto",
      "stun",
      "flash",
      "recoil",
      "link",
      "cool",
      "think",
    ] as const)
      this[k] = Math.max(0, this[k] - dt);
    if (!this.link) this.combo = this.chain = 0;
    if (!this.timer) this.action = "";
    this.hot.value = Math.min(0.85, this.flash * 8);
    this.stamina = Math.min(
      100,
      this.stamina +
        (this.guard || this.dash || this.wall
          ? 0
          : (this.id === 4 ? 26 : 19) * dt),
    );
    this.energy = T.MathUtils.clamp(
      this.energy +
        dt *
          ((this.charge ? 0 : this.job === 4 ? 13 : 5) - this.style[6] * 1.7),
      0,
      100,
    );
    if (this.seal > 0) this.energy = 0;
    if (this.energy === 0 && this.form) this.setForm(0);
  }
}
