import type { Wall } from "../physics/parkour";
import { Avatar } from "./avatar";
import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { forms, roster } from "../config/catalog";
import { ink, palette } from "../shaders/cel";
let models: T.Group[] = [];
export async function fightersReady() {
  if (!models.length)
    models = await Promise.all(
      ["kael", "ryn", "sora", "astral-low"].map(
        async (name) =>
          (await new GLTFLoader().loadAsync("./assets/" + name + ".glb")).scene,
      ),
    );
}
export class Fighter {
  avatar?: Avatar;
  job = 0;
  gear = 0;
  wall: Wall | null = null;
  pace = 0;
  hover = 0;
  root = new T.Group();
  p = this.root.position;
  v = new T.Vector3();
  bones: Record<string, T.Object3D> = {};
  mat: T.ShaderMaterial;
  hp: number;
  max: number;
  form = 0;
  energy = 100;
  stamina = 100;
  meter = 0;
  flight = false;
  ground = true;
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
  chain = 0;
  combo = 0;
  link = 0;
  charge = 0;
  cool = 0;
  think = 1;
  phase = 0;
  dead = false;
  stride = 0;
  constructor(
    public id: number,
    public npc = false,
    public boss = false,
    job = 0,
    gear = 0,
  ) {
    this.job = job;
    this.gear = gear;
    this.mat = ink(id);
    const body = models[3].clone();
    this.root.add(body);
    body.traverse((o) => {
      this.bones[o.name] = o;
      if (o instanceof T.Mesh) o.material = this.mat;
    });
    if (!npc) {
      body.visible = false;
      this.avatar = new Avatar(this, models[id]);
    }
    this.hp = this.max = Math.round(
      120 *
        roster[id][6] *
        (job === 3 ? 1.32 : job === 5 ? 1.22 : 1) *
        (boss ? 1.65 : 1),
    );
    this.root.scale.setScalar(
      boss ? 1.15 : id === 1 ? 1.04 : id === 2 ? 0.96 : 1,
    );
    this.setForm(boss ? id + 1 : 0);
  }
  setForm(f: number) {
    this.form = f;
    this.mat.uniforms.colors.value = palette(this.id, f);
    this.bones.Hair.scale.set(
      1 + 0.045 * this.id + 0.02 * f,
      0.95 + 0.12 * f + 0.09 * this.id,
      1 + 0.065 * f,
    );
    this.bones.Hair.rotation.x = -0.066 * f;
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
  get busy() {
    return this.timer > 0 || this.stun > 0 || this.dead;
  }
  tick(dt: number) {
    for (const k of [
      "timer",
      "inv",
      "blink",
      "dash",
      "auto",
      "stun",
      "flash",
      "link",
      "cool",
      "think",
    ] as const)
      this[k] = Math.max(0, this[k] - dt);
    if (!this.link) this.combo = this.chain = 0;
    if (!this.timer) this.action = "";
    this.mat.uniforms.hot.value = Math.min(0.85, this.flash * 8);
    this.stamina = Math.min(
      100,
      this.stamina + (this.guard || this.dash || this.wall ? 0 : 19 * dt),
    );
    this.energy = T.MathUtils.clamp(
      this.energy +
        dt *
          ((this.charge ? 0 : this.job === 4 ? 13 : 5) - this.style[6] * 1.7),
      0,
      100,
    );
    if (this.energy === 0 && this.form) this.setForm(0);
  }
}
