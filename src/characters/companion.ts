import * as T from "three";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import type { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { Fighter } from "./fighter";
import { Kit } from "./gear";

/** Play the artist-supplied clips. The wrapper preserves the same facing convention as VRM. */
export class Companion {
  root = new T.Group();
  mixer: T.AnimationMixer;
  current?: T.AnimationAction;
  previousKey = "";
  previousTimer = 0;
  clips = new Map<string, T.AnimationClip>();
  kit: Kit;
  robot: boolean;
  meshes: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>[] = [];
  constructor(
    private a: Fighter,
    src: GLTF,
  ) {
    const model = clone(src.scene);
    this.robot = a.id === 4;
    model.traverse((o) => {
      if (!(o instanceof T.Mesh)) return;
      if (!this.robot && !/^(Knight|Barbarian|Mage)_/.test(o.name))
        o.visible = false;
      o.frustumCulled = false;
      o.material = o.material.clone();
      o.material.onBeforeCompile = (
        shader: T.WebGLProgramParametersWithUniforms,
      ) => {
        shader.fragmentShader = shader.fragmentShader.replace(
          "#include <opaque_fragment>",
          `
          float facing=max(0.,dot(normal,normalize(vViewPosition)));
          float key=dot(normal,normalize(vec3(.64,.72,.48)));
          vec3 tone=mix(vec3(.59,.68,.94),vec3(1.11,1.05,1.),smoothstep(.0,.04,key));
          outgoingLight=outgoingLight*tone+vec3(.075,.18,.32)*smoothstep(.57,.94,1.-facing);
          outgoingLight+=vec3(.21,.17,.1)*smoothstep(.95,.974,key);
          outgoingLight*=.35+.65*smoothstep(.02,.13,facing);
          #include <opaque_fragment>
        `,
        );
      };
      this.meshes.push(o);
    });
    this.mixer = new T.AnimationMixer(model);
    for (const clip of src.animations) this.clips.set(clip.name, clip);
    const bbox = new T.Box3();
    model.updateMatrixWorld(true);
    model.traverseVisible((o) => {
      if (o instanceof T.Mesh) bbox.union(new T.Box3().setFromObject(o));
    });
    const size = 2.14 / (bbox.max.y - bbox.min.y);
    const pivot = new T.Group();
    pivot.scale.setScalar(size);
    pivot.position.y = -bbox.min.y * size;
    pivot.rotation.y = Math.PI;
    pivot.add(model);
    this.root.add(pivot);
    this.root.rotation.y = Math.PI;
    a.root.add(this.root);
    const hand = model.getObjectByName(this.robot ? "Palm2R" : "handslotr");
    if (!hand) throw Error("Missing grip on character " + a.id);
    this.kit = new Kit(a, { J_Bip_R_Hand: hand });
    this.update(0, 0.01);
  }
  update(_time: number, dt: number) {
    const a = this.a,
      k = a.action,
      r = this.robot;
    let name =
        r || a.job === 1
          ? "Idle"
          : a.gear === 1
            ? "2H_Melee_Idle"
            : "Unarmed_Idle",
      loop = true;
    if (a.dead) {
      name = r ? "Death" : "Death_A";
      loop = false;
    } else if (a.stun) name = r ? "No" : !a.stamina ? "Block_Hit" : "Hit_A";
    else if (k === "win") name = r ? "Dance" : "Cheer";
    else if (a.guard) name = r ? "Standing" : "Blocking";
    else if (!r && k === "vault") name = "Jump_Full_Long";
    else if (!r && k === "dash") {
      const side =
        a.v.x * Math.cos(a.root.rotation.y) -
        a.v.z * Math.sin(a.root.rotation.y);
      const forward =
        a.v.x * Math.sin(a.root.rotation.y) +
        a.v.z * Math.cos(a.root.rotation.y);
      name =
        Math.abs(side) > Math.abs(forward)
          ? side > 0
            ? "Dodge_Left"
            : "Dodge_Right"
          : forward > 0
            ? "Dodge_Forward"
            : "Dodge_Backward";
    } else if (!r && k === "burst" && (a.job === 5 || a.job === 6))
      name = "2H_Melee_Attack_Spin";
    else if (k === "dash" || k === "vault" || k === "pursue")
      name = r ? "WalkJump" : "Dodge_Forward";
    else if (a.charge || k === "form") name = r ? "Yes" : "Spellcasting";
    else if (k === "beam" || k === "burst")
      name = r ? "Punch" : "Spellcast_Long";
    else if (k === "orb")
      name = r ? "Punch" : a.gear === 4 ? "Spellcast_Shoot" : "1H_Ranged_Shoot";
    else if (["left", "right", "kick", "slam", "launch"].includes(k)) {
      name = r
        ? "Punch"
        : a.gear === 1 || a.gear === 5
          ? k === "left"
            ? "1H_Melee_Attack_Slice_Diagonal"
            : "1H_Melee_Attack_Chop"
          : k === "kick" || k === "slam"
            ? "Unarmed_Melee_Attack_Kick"
            : "Unarmed_Melee_Attack_Punch_" + (k === "left" ? "A" : "B");
    } else if (
      !r &&
      (k === "land" || (a.ground && a.impact > 0.28 && a.impactAge < 0.2))
    )
      name = "Jump_Land";
    else if (!r && !a.wall && !a.flight && !a.ground && a.v.y > 6)
      name = "Jump_Start";
    else if (!a.wall && (a.flight || !a.ground))
      name = r ? "Jump" : "Jump_Idle";
    else if (a.pace > 0.16)
      name = r
        ? a.pace < 0.52
          ? "Walking"
          : "Running"
        : a.pace < 0.52
          ? "Walking_A"
          : a.v.length() > 14
            ? "Running_B"
            : "Running_A";
    if (
      (k && k !== "win" && !a.stun) ||
      name === "Jump_Land" ||
      name === "Jump_Start"
    )
      loop = false;
    const clip = this.clips.get(name)!;
    const next = this.mixer.clipAction(clip);
    const restart =
      k && (this.previousKey !== k || a.timer > this.previousTimer);
    this.previousKey = k;
    this.previousTimer = a.timer;
    if (next === this.current && restart) next.reset().play();
    if (next !== this.current) {
      const fade = k
        ? Math.min(0.09, a.duration * 0.3)
        : name.startsWith("Jump")
          ? 0.068
          : 0.16;
      next.reset().play();
      const previous = this.current?.getClip();
      if (
        previous &&
        /^(Walking|Running)/.test(previous.name) &&
        /^(Walking|Running)/.test(name)
      )
        next.time =
          ((this.current!.time / previous.duration) % 1) * clip.duration;
      next.setEffectiveWeight(1);
      if (this.current) next.crossFadeFrom(this.current, fade, false);
      next.setLoop(loop ? T.LoopRepeat : T.LoopOnce, loop ? Infinity : 1);
      next.clampWhenFinished = !loop;
      this.current = next;
    }
    next.timeScale =
      k && a.duration
        ? Math.min(4, clip.duration / a.duration)
        : name === "Jump_Land"
          ? clip.duration / 0.2
          : name === "Jump_Start"
            ? clip.duration / 0.12
            : name.startsWith("Walking")
              ? T.MathUtils.clamp(a.v.length() / 2, 0.45, 1.52)
              : name.startsWith("Running")
                ? T.MathUtils.clamp(0.56 + a.v.length() * 0.085, 0.62, 1.72)
                : 1;
    this.mixer.update(dt);
    for (const m of this.meshes)
      if (m.material.emissive)
        m.material.emissive
          .set(a.color)
          .multiplyScalar(a.flash * 5 + a.form * 0.033);
    this.kit.update(dt);
  }
  dispose() {
    this.mixer.stopAllAction();
    this.mixer.uncacheRoot(this.mixer.getRoot());
    for (const m of this.meshes) {
      if (m instanceof T.SkinnedMesh) m.skeleton.dispose();
      m.material.dispose();
    }
  }
}
