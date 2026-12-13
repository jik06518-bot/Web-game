import { Kit } from "./gear";
import * as T from "three";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import type { Fighter } from "./fighter";

const zAxis = new T.Vector3(0, 0, 1);
const q = new T.Quaternion(),
  rest = new T.Quaternion();
const accent = [0xffbd12, 0xff6533, 0x18e8ff];
const hair = [0x172b56, 0xef431a, 0xc0adff];
const trim = [0xecf5ff, 0x182446, 0x5550b8];
function paint(m: T.MeshStandardMaterial, a: Fighter) {
  const name = m.name;
  const kind = name.includes("HAIR")
    ? 1
    : name.includes("Iris")
      ? 2
      : name.includes("Tops")
        ? 3
        : name.includes("Neck")
          ? 4
          : /Bottoms|Shoes/.test(name)
            ? 5
            : name.includes("SKIN")
              ? 6
              : 0;
  const mat = new T.MeshBasicMaterial({
    map: m.map,
    alphaTest: m.alphaTest ? 0.32 : 0,
    side: T.DoubleSide,
  });
  mat.onBeforeCompile = (s) => {
    s.uniforms.slot = { value: kind };
    s.uniforms.dye = {
      value: new T.Color(
        [
          0xffffff,
          hair[a.id],
          a.color,
          trim[a.id],
          accent[a.id],
          0x192442,
          0xffffff,
        ][kind],
      ),
    };
    s.uniforms.hot = a.mat.uniforms.hot;
    s.uniforms.power = a.avatar!.power;
    s.uniforms.awakened = a.avatar!.awakened;
    s.vertexShader =
      "varying vec3 N,V;\n" +
      s.vertexShader.replace(
        "#include <project_vertex>",
        "#include <project_vertex>\n N=transformedNormal;V=-mvPosition.xyz;",
      );
    s.fragmentShader =
      "varying vec3 N,V;uniform vec3 dye,power;uniform float hot,awakened,slot;\n" +
      s.fragmentShader.replace(
        "#include <color_fragment>",
        `
 vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
 float l=dot(n,normalize(vec3(.64,.62,.48)));
 float edge=1.-abs(dot(n,normalize(V)));
 vec3 tex=diffuseColor.rgb;
 float val=dot(tex,vec3(.29,.58,.13));
 vec3 base=tex;
 if(slot==1.){
    base=mix(dye,power,awakened)*(.29+val*1.1);
    base+=mix(vec3(.04,.077,.155),vec3(.24,.18,.1),awakened)*smoothstep(.54,.91,val);
 }else if(slot==2.)base=power*(.08+val*2.35);
 else if(slot==3.)base=mix(tex, mix(vec3(.009,.02,.066),dye,pow(val,.68)),.57);
 else if(slot==4.)base=dye*(.25+val);
 else if(slot==5.)base=dye*(.48+val*2.);
 else if(slot==6.)base*=vec3(1.04,.91,.85);
 float threshold=slot==6.?-.27:.04;
 vec3 shade=mix(vec3(.45,.46,.70),vec3(1.06,1.,.98),smoothstep(threshold-.045,threshold+.045,l));
 vec3 lit=base*shade;
 if(slot==6.)lit=mix(base,lit,.64);
 if(slot==0.||slot==2.)lit=base;
 else{
 lit+=smoothstep(.68,.95,edge)*mix(vec3(.12,.25,.44),vec3(.74,.37,.11),step(.0,n.x))*.53;
 lit+=step(.88,l)*base*.11;
 }
 diffuseColor.rgb=mix(lit,vec3(1.,.88,.59),hot);
 `,
      );
  };
  return mat;
}

/** Retarget the +Z action rig to the VRoid -Z T-pose without modifying bind matrices. */
export class Avatar {
  root: T.Object3D;
  joint: Record<string, T.Object3D> = {};
  faces: T.SkinnedMesh[] = [];
  meshes: T.SkinnedMesh[] = [];
  locks: T.Object3D[] = [];
  power = { value: new T.Color() };
  awakened = { value: 0 };
  height: number;
  kit: Kit;
  constructor(
    public actor: Fighter,
    template: T.Group,
  ) {
    const model = (this.root = clone(template));
    model.rotation.y = Math.PI;
    model.traverse((o) => {
      this.joint[o.name] = o;
      if (o.name.startsWith("HairJoint") && o.parent?.name === "J_Bip_C_Head")
        this.locks.push(o);
      if (o instanceof T.SkinnedMesh) {
        this.meshes.push(o);
        o.frustumCulled = false;
        o.material = paint(o.material, actor);
        if (o.morphTargetInfluences) this.faces.push(o);
      }
    });
    const hip = this.joint.J_Bip_C_Hips;
    this.height = hip.position.y;
    model.scale.setScalar([1.13, 1.004, 1.073][actor.id] / this.height);
    actor.root.add(model);
    // Attach the five-link silk tail to the animated collar.
    const collar = new T.Group();
    this.joint.J_Bip_C_Neck.add(collar);
    collar.rotation.y = Math.PI;
    const scarf = actor.bones.Scarf0;
    collar.add(scarf);
    scarf.position.set(0.047, 0, -0.072);
    scarf.scale.set(0.73, 0.71, 0.75);
    if (actor.id !== 2) {
      const band = new T.Mesh(
        new T.TorusGeometry(0.086, 0.026, 8, 24),
        new T.MeshStandardMaterial({ color: accent[actor.id] }),
      );
      band.rotation.x = Math.PI / 2 - 0.16;
      band.scale.set(1, 0.9, 1.27);
      band.position.y = -0.009;
      collar.add(band);
    } else scarf.visible = false;
    this.kit = new Kit(actor, this.joint);
    this.update(0, 1);
  }
  update(time: number, dt: number) {
    const a = this.actor,
      b = a.bones,
      j = this.joint;
    this.power.value.set(a.color);
    this.awakened.value = a.form ? 1 : 0;
    const alpha = 1 - Math.exp(-dt * 17);
    const hip = j.J_Bip_C_Hips;
    hip.position.y +=
      ((b.Hips.position.y - 1.04) / this.root.scale.x +
        this.height -
        hip.position.y) *
      alpha;
    function rotate(name: string, source: string, s = 0, local = false) {
      const r = b[source].rotation;
      q.setFromEuler(new T.Euler(-r.x, r.y, -r.z));
      if (s) {
        rest.setFromAxisAngle(zAxis, (s * Math.PI) / 2);
        if (local) q.premultiply(rest.clone().invert());
        q.multiply(rest);
      }
      j["J_Bip_" + name].quaternion.copy(q);
    }
    rotate("C_Hips", "Hips");
    rotate("C_Spine", "Spine");
    rotate("C_Head", "Head");
    for (const s of [-1, 1]) {
      const side = s === 1 ? "L" : "R",
        prefix = side + "_";
      rotate(prefix + "UpperArm", "Arm" + side, s);
      rotate(prefix + "LowerArm", "Elbow" + side, s, true);
      rotate(prefix + "Hand", "Hand" + side, s, true);
      rotate(prefix + "UpperLeg", "Leg" + side);
      rotate(prefix + "LowerLeg", "Knee" + side);
      rotate(prefix + "Foot", "Foot" + side);
      for (const digit of ["Index", "Middle", "Ring", "Little"])
        for (let i = 1; i <= 3; i++) {
          const phalanx = j["J_Bip_" + prefix + digit + i];
          if (phalanx)
            phalanx.rotation.z +=
              ((a.guard || a.action === "left" || a.action === "right"
                ? 1.26
                : 0.28) *
                s -
                phalanx.rotation.z) *
              alpha;
        }
    }
    this.locks.forEach((o, i) => {
      o.rotation.x =
        0.044 * Math.sin(time * 4 + i * 0.5) +
        0.07 * a.form +
        Math.min(0.19, a.v.length() * 0.011);
      o.rotation.z = 0.034 * Math.sin(time * 3 + i);
    });
    this.kit.update(dt);
    const blink = Math.max(
      0,
      1 - Math.abs(((time + 1.23 * a.id) % 3.52) - 2.1) * 12,
    );
    for (const m of this.faces) {
      const f = m.morphTargetInfluences!;
      f[0] = a.dead ? 1 : blink;
      f[1] += ((a.busy || a.guard ? 0.86 : 0.22) - f[1]) * alpha;
      f[2] += ((a.action === "burst" || a.stun ? 0.67 : 0) - f[2]) * alpha;
    }
  }
  dispose() {
    const skeletons = new Set<T.Skeleton>();
    this.meshes.forEach((m) => {
      skeletons.add(m.skeleton);
      (m.material as T.Material).dispose();
    });
    skeletons.forEach((s) => s.dispose());
    this.root.traverse((m) => {
      if (m instanceof T.Mesh && m.geometry.type === "TorusGeometry") {
        m.geometry.dispose();
        m.material.dispose();
      }
    });
  }
}
