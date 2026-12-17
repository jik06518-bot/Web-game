import { fabrics, pigments } from "../save/appearance";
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

  private lens = new T.Mesh(
    new T.SphereGeometry(0.093, 16, 10),
    new T.MeshBasicMaterial({ color: 0x5dffff }),
  );
  meshes: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>[] = [];
  constructor(
    private a: Fighter,
    src: GLTF,
  ) {
    const model = clone(src.scene);

    model.traverse((o) => {
      if (!(o instanceof T.Mesh)) return;

      o.frustumCulled = false;
      o.material = o.material.clone();
      o.material.onBeforeCompile = (
        shader: T.WebGLProgramParametersWithUniforms,
      ) => {
        shader.uniforms.shellColor = {
          value: new T.Color(fabrics[a.look.coat]),
        };
        shader.fragmentShader =
          "uniform vec3 shellColor;\n" +
          shader.fragmentShader.replace(
            "#include <opaque_fragment>",
            `
          vec3 paint=outgoingLight;
          float teal=smoothstep(.004,.075,paint.g-paint.r);
          float orange=smoothstep(.008,.18,paint.r-paint.g);
          outgoingLight=mix(paint*vec3(.71,.97,1.27),vec3(.011,.104,.35)+vec3(.02,.48,.82)*paint.g,teal);
          outgoingLight=mix(outgoingLight,vec3(.4,.142,.006)+paint*vec3(1.2,.84,.36),orange);
          if(length(shellColor)>.001){
             float bright=dot(paint,vec3(.29,.58,.13));
             outgoingLight=mix(outgoingLight,shellColor*(.23+bright*1.1),max(teal,orange*.6));
          }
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
    // Measure Nova in the same idle pose used by the mixer, not the wide bind pose.
    this.mixer.clipAction(this.clips.get("Idle")!).play();
    this.mixer.update(0);
    const bbox = new T.Box3();
    model.updateMatrixWorld(true);
    model.traverseVisible((o) => {
      if (o instanceof T.Mesh) bbox.union(new T.Box3().setFromObject(o, true));
    });
    const size = 2.01 / (bbox.max.y - bbox.min.y);
    const pivot = new T.Group();
    pivot.scale.setScalar(size);
    pivot.position.y = -bbox.min.y * size;
    pivot.rotation.y = Math.PI;
    pivot.add(model);
    this.root.add(pivot);
    this.root.rotation.y = Math.PI;
    a.root.add(this.root);
    const hand = model.getObjectByName("PalmIR");
    if (!hand) throw Error("Missing grip on character " + a.id);
    this.lens.position.set(0, 0.34, 0.296);
    this.lens.scale.z = 0.55;
    model.getObjectByName("Head")!.add(this.lens);
    this.kit = new Kit(a, { J_Bip_R_Hand: hand });
    this.update(0, 0.01);
  }
  update(_time: number, dt: number) {
    const a = this.a,
      k = a.action;
    let name = "Idle",
      loop = true;
    if (a.dead) {
      name = "Death";
      loop = false;
    } else if (a.stun) {
      name = a.v.y > 2 ? "HitRecieve_2" : "HitRecieve_1";
      loop = false;
    } else if (k === "win") name = "Dance";
    else if (a.guard || a.charge) name = "Shoot";
    else if (k === "form") name = "Yes";
    else if (k === "finish") name = "Punch";
    else if (k === "orb" || k === "beam") name = "Shoot";
    else if (k === "kick" || k === "slam") name = "Kick";
    else if (k === "burst" || k === "launch" || k === "left")
      name = "SwordSlash";
    else if (k === "right") name = "Punch";
    else if (
      k === "pursue" ||
      k === "dash" ||
      k === "vault" ||
      a.flight ||
      (!a.ground && !a.wall)
    )
      name = "Jump";
    else if (a.pace > 0.16) name = a.pace < 0.52 ? "Walk" : "Run";
    if (k && k !== "win") loop = false;
    const clip = this.clips.get(name)!;
    const next = this.mixer.clipAction(clip);
    const restart =
      k && (this.previousKey !== k || a.timer > this.previousTimer);
    this.previousKey = k;
    this.previousTimer = a.timer;
    if (next === this.current && (restart || (loop && next.paused)))
      next.reset().play();
    if (next !== this.current) {
      const fade = k ? Math.min(0.09, a.duration * 0.3) : 0.19;
      next.reset().play();
      next.setEffectiveWeight(1);
      if (this.current) next.crossFadeFrom(this.current, fade, false);

      this.current = next;
    }
    next.setLoop(loop ? T.LoopRepeat : T.LoopOnce, loop ? Infinity : 1);
    next.clampWhenFinished = !loop;
    next.timeScale = k && a.duration ? clip.duration / a.duration : 1;
    if (name === "Walk" || name === "Run") {
      // Time-lock the artist's clip to terrain displacement. The source left
      // foot lands half way through Walk and at 62% of Run.
      const landing = name === "Walk" ? 0.5 : 0.62;
      const direction = a.movement.forward < -0.28 ? -1 : 1;
      next.timeScale = 0;
      next.time =
        ((1 + landing + direction * a.movement.cycle) % 1) * clip.duration;
    }
    this.mixer.update(dt);
    for (const m of this.meshes)
      if (m.material.emissive)
        m.material.emissive
          .set(a.color)
          .multiplyScalar(a.flash * 5 + a.form * 0.033);
    this.lens.material.color.set(
      a.form
        ? a.color
        : a.strike
          ? 0xff4466
          : pigments[a.look.hair] || 0x56ffff,
    );
    this.lens.scale.y = 0.79 + 0.14 * Math.sin(_time * 3.7);
    this.kit.update(dt);
  }
  dispose() {
    this.lens.geometry.dispose();
    this.lens.material.dispose();
    this.mixer.stopAllAction();
    this.mixer.uncacheRoot(this.mixer.getRoot());
    for (const m of this.meshes) {
      if (m instanceof T.SkinnedMesh) m.skeleton.dispose();
      m.material.dispose();
    }
  }
}
