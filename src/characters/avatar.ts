import { fabrics, pigments } from "../save/appearance";
import { Motion } from "../animation/library";
import { costume } from "./atelier";
import { Regalia } from "./regalia";
import { Mantle } from "./mantle";
import { cfg } from "../save/profile";
import { Kit } from "./gear";
import * as T from "three";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import type { Fighter } from "./fighter";

const zAxis = new T.Vector3(0, 0, 1);
const q = new T.Quaternion(),
  rest = new T.Quaternion();
// Indexed by roster id. Hip and neck coordinates are in each source rig's bind pose.
const accent = [
  0xffbe09, 0xff442a, 0x20eeff, 0x68ffef, 0x4bddff, 0xff7334, 0xffbc47,
  0x9561ef, 0x23deb2, 0xff8e64,
];
const hair = [
  0x192f63, 0xea3215, 0xc3acff, 0x7e49af, 0x18449a, 0xa63328, 0xb8daee,
  0xe0e0ff, 0xd7e6ff, 0x793e44,
];
const neckHeight = [
  1.595, 1.343, 1.421, 1.35, 0, 1.595, 1.456, 1.317, 1.472, 1.18,
];
const hipHeight = [1.13, 1.004, 1.073, 1.04, 0, 1.12, 1.13, 1.018, 1.105, 0.99];
const ink = new T.Color(0x101b38);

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
    alphaTest: m.alphaTest ? 0.34 : 0,
    side: T.DoubleSide,
  });
  mat.onBeforeCompile = (s) => {
    s.uniforms.slot = { value: kind };
    s.uniforms.dye = {
      value: new T.Color(pigments[a.look.hair] || hair[a.id]),
    };
    s.uniforms.accent = {
      value: new T.Color(accent[a.id]),
    };
    s.uniforms.neck = { value: neckHeight[a.rig] };
    s.uniforms.custom = { value: Number(!!a.look.coat) };
    s.uniforms.recolor = { value: Number(!!a.look.hair) };
    s.uniforms.cloth = { value: new T.Color(fabrics[a.look.coat]) };
    s.uniforms.costume = { value: a.id };
    s.uniforms.hero = { value: a.npc ? 0 : 1 };
    s.uniforms.hot = a.hot;
    s.uniforms.power = (a.avatar as Avatar).power;
    s.uniforms.awakened = (a.avatar as Avatar).awakened;
    s.vertexShader =
      "varying vec3 N,V,bind;\n" +
      s.vertexShader.replace(
        "#include <project_vertex>",
        "#include <project_vertex>\n N=transformedNormal;V=-mvPosition.xyz;bind=position;",
      );
    s.fragmentShader =
      "varying vec3 N,V,bind; uniform vec3 dye,power,accent,cloth; uniform float custom,recolor,hot,awakened,slot,neck,hero,costume;\n" +
      s.fragmentShader.replace(
        "#include <color_fragment>",
        `
 vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
 float l=dot(n,normalize(vec3(.64,.72,.48)));
 float edge=1.-abs(dot(n,normalize(V)));
 vec3 tex=diffuseColor.rgb;
 float val=dot(tex,vec3(.29,.58,.13));
 vec3 base=tex;
 vec3 midnight=vec3(.008,.015,.046), ice=vec3(.88,.96,1.);
 // Anchor panels to the bind pose, keeping the embroidery attached through
 // skinning. Normalize for different limb lengths on the three skeletons.
 vec3 p=bind*(1.595/neck);
 float x=abs(p.x), y=1.595-p.y;
 bool skin=slot==6.;
 if(slot==1.){
    base=mix(dye,power,awakened)*(.16+val*1.42);
    float band=1.-smoothstep(.0,.034,abs(y+.20+p.x*.15+.012*sin(47.*p.x)));
    base+=mix(vec3(.034,.083,.194),vec3(.24,.18,.1),awakened)*(smoothstep(.43,.88,val)+band*val*.56);
 }else if(slot==2.)base=power*(.08+val*2.35);
 else if(slot==3.){
    base=mix(tex,midnight,.56);
    if(hero<.5)base=mix(midnight,accent,.13+.68*val);
    if(hero>.5) {
      float v=y+x*.72;
      base=midnight*1.7;
      if(v<.306 || x>.19) base=ice;
      if(v<.115) base=midnight*1.4;
      if(abs(v-.325)<.009 || abs(v-.12)<.007)base=accent;
      if(x>.235 && x<.35) {
        float cuff=x-y*.32;
        base=cuff<.235?ice:midnight;
        if(abs(cuff-.259)<.016)base=accent;
      }
      if(y>.424 && x<.225)base=midnight;
      if(abs(y-.46)<.012 && x<.225)base=accent;
      if(abs(y-.489)<.006 && x<.225)base=ice;
      if(p.z<-.018 && y>.1 && abs(x-.115)+abs(y-.213)*.61<.032)base=accent;
      if(p.z>.018 && y>.1){
        float h=abs(y-.234);
        float diamond=x+h*.73;
        if(diamond<.119)base=midnight;
        if(abs(diamond-.096)<.005)base=accent;
        if(x*1.27+h<.116 && min(x,h)<.038-.23*max(x,h))base=ice;
        if(diamond<.025)base=accent;
      }
      if(neck<1.33) {
        base=mix(midnight,accent*.52,step(.314,v)*.62);
        if(abs(v-.272)<.009 || abs(y-.426)<.013 || abs(x-.09+y*.13)<.006)base=vec3(1.,.62,.15);
        if(x>.24 && x<.28)base=accent;
      }
      base*=.43+.75*sqrt(val);
    }
 }else if(slot==4.)base=accent*(.31+val);
 else if(slot==5.){
    base=midnight*(.66+val*2.6);
    if(hero>.5 && y>.5) {
      if(x>.154 || (y>1.3 && x>.124))base=mix(midnight,ice,.13);
      if(abs(y-x*.43-.61)<.015 || abs(y-1.36)<.019)base=accent;
      if(y>1.45 && y<1.53) base=mix(midnight,ice,.44+val*.48);
    }
 }else if(skin){
    base*=vec3(1.05,.935,.91);
    if((y>.36 && x<.235)||(y>.055 && x>.145 && x<.56)){base=midnight*(.66+val*1.6);skin=false;}
    if(hero>.5 && x>.433 && x<.732 && y<.27){
      skin=false;
      base=midnight*(.8+val);
      if(x>.542 && x<.642)base=ice*(.5+val*.4);
      if(abs(x-.645)<.015 || abs(x-.502)<.008)base=accent;
    }
 }
 // Class-specific cloth is painted in the rest pose. Keep panels fixed while bending.
 if(hero>.5 && slot==3.){
   vec3 gold=vec3(1.,.52,.085);
   if(costume==3.){
     float fan=sin(atan(p.z,p.x)*12.);
     base=mix(vec3(.048,.016,.135),vec3(.23,.07,.44),smoothstep(.2,.9,y));
     if(x>.22 && y<.24)base=mix(ice,vec3(.35,.64,1.),smoothstep(.24,.68,x));
     if(y>.43)base*=.93+fan*.24;
     if(y>.74+.045*fan)base=vec3(.026,.011,.073);
     if(abs(y-.71-.045*fan)<.012 || abs(y-.81)<.018 || abs(y-.32)<.014)base=gold;
     if(y>.343&&y<.41)base=midnight;
     if(abs(x-.086+y*.18)<.009 && y<.36)base=gold;
     if(abs(y-.56)<.027 && fan>.92)base=accent;
     if(x>.45 && y<.28 && abs(x-.543)<.018)base=gold;
   }
   if(costume==6.){
     base=vec3(.017,.049,.157)*(.72+val*.49);
     float edge=.58-.46*x;
     if(y<.39&&x<.21)base=vec3(.223,.37,.57);
     if(y>.36&&y<.43)base=midnight;
     if(abs(y-edge)<.011||abs(y-.413)<.014||abs(x-.115)<.008)base=gold;
     if(abs(x-.308)<.024)base=ice;
   }
   if(costume==5.){
     base=mix(vec3(.049,.061,.114),vec3(.135,.025,.045),step(.23,y));
     float slope=y+x*.68;
     if(slope<.328)base=vec3(.77,.065,.014);
     if(slope<.229)base=vec3(1.,.251,.033);
     if(abs(slope-.315)<.012||abs(y-.412)<.01)base=ice;
     if(abs(x-.09)<.011 || y>.46)base=midnight;
     if(abs(x-.094)+abs(y-.233)*.73<.046)base=gold;
   }
 }
 if(costume==5. && slot==6. && skin)base*=vec3(.95,.66,.46);
 // Preserve metal and embroidery. Dye the dark and light panels separately.
 if(custom>.5 && (slot==3. || slot==4. || slot==5. || (slot==6.&&!skin))){
   float lum=dot(base,vec3(.29,.58,.13));
   float metal=step(.7,base.r)*step(.32,base.g)*(1.-step(.32,base.b));
   float strength=slot==5. ? .15 : slot==6. ? .32 : .85;
   vec3 tint=cloth*(.066+min(1.05,lum*2.95));
   tint=mix(tint,ice,smoothstep(.48,1.15,lum)*.61);
   base=mix(base,tint,strength*(1.-metal));
 }
 if(costume==5. && slot==1. && recolor<.5)base*=vec3(2.65,.83,.49);
 if(costume==6. && slot==1. && recolor<.5)base+=vec3(.27,.43,.62)*(.43+val);
 float threshold=skin?-.25:.09;
 float day=smoothstep(threshold-.025,threshold+.025,l);
 vec3 shadow=skin?vec3(.94,.69,.72):vec3(.32,.39,.61);
 vec3 lit=base*mix(shadow,vec3(1.06,1.,.98),day);
 if(slot==0.||slot==2.)lit=base;
 else{
    lit+=smoothstep(.66,.93,edge)*mix(vec3(.09,.24,.46),vec3(.86,.43,.13),smoothstep(-.4,.4,n.x))*.48;
    lit+=smoothstep(.83,.86,l)*base*.11;
    lit=mix(lit,midnight,smoothstep(.935,.999,edge)*.79);
 }
 diffuseColor.rgb=mix(lit,vec3(1.,.88,.59),hot);
 `,
      );
  };
  return mat;
}

// Back faces of the same skinned surface supply a fine ink edge.
function outline(m: T.SkinnedMesh) {
  const mat = new T.MeshBasicMaterial({ color: ink, side: T.BackSide });
  mat.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace(
      "#include <project_vertex>",
      "transformed += normalize(objectNormal)*0.0031;\n#include <project_vertex>",
    );
  };
  const shell = new T.SkinnedMesh(m.geometry, mat);
  shell.bind(m.skeleton, m.bindMatrix);
  shell.frustumCulled = false;
  m.add(shell);
  return shell;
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
  motion: Motion;
  kit?: Kit;
  armor?: ReturnType<typeof costume>;
  scarf?: Mantle;
  regalia?: Regalia;
  baseAnkle = 0;
  sole = new T.Vector3();
  lift = 0;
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
    this.motion = new Motion(this.joint);
    this.height = hip.position.y;
    model.scale.setScalar(hipHeight[actor.rig] / this.height);
    if (actor.rig === 5) {
      model.scale.x *= 1.18;
      model.scale.z *= 1.16;
    }
    actor.root.add(model);
    this.baseAnkle = this.joint.J_Bip_L_Foot.getWorldPosition(this.sole).y;
    if (!actor.npc) {
      this.kit = new Kit(actor, this.joint);
      const { hat, coat } = actor.look,
        fabric = fabrics[coat];
      if (hat || [3, 5, 6].includes(actor.id))
        this.armor = costume(actor.id, this.meshes[0], hat, fabric, actor.rig);
      if ([3, 6, 7].includes(actor.id))
        this.regalia = new Regalia(this.joint.J_Bip_C_Neck, actor.id, fabric);
      else if (actor.id !== 5)
        this.scarf = new Mantle(actor, this.joint.J_Bip_C_Neck);
      if (cfg.quality >= 2)
        for (const m of this.meshes.slice()) {
          const mat = m.material as T.MeshBasicMaterial;
          if (!m.morphTargetInfluences && !mat.alphaTest)
            this.meshes.push(outline(m));
        }
    }
    actor.bones.Hips.position.y = 1.04;
    this.update(0, 1);
  }
  update(time: number, dt: number) {
    const a = this.actor,
      b = a.bones,
      j = this.joint;
    this.motion.reset();
    this.power.value.set(a.color);
    this.awakened.value = a.form ? 1 : 0;
    const alpha = 1 - Math.exp(-dt * 17);
    const hip = j.J_Bip_C_Hips;
    hip.position.x = -b.Hips.position.x / this.root.scale.x;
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
      const closed =
        a.guard ||
        a.gear ||
        a.action === "left" ||
        a.action === "right" ||
        a.action === "finish" ||
        (!a.npc &&
          !a.roaming &&
          !a.charge &&
          !a.action &&
          a.job !== 1 &&
          a.job !== 4);
      for (let i = 1; i <= 3; i++) {
        const thumb = j["J_Bip_" + prefix + "Thumb" + i];
        if (!thumb) continue;
        const bend = closed ? 1 : 0.24;
        thumb.rotation.x += (-0.39 * bend - thumb.rotation.x) * alpha;
        thumb.rotation.y +=
          ((i === 1 ? 0.4 : 0.52) * s * bend - thumb.rotation.y) * alpha;
        thumb.rotation.z += (0.24 * s * bend - thumb.rotation.z) * alpha;
      }
      for (const digit of ["Index", "Middle", "Ring", "Little"])
        for (let i = 1; i <= 3; i++) {
          const phalanx = j["J_Bip_" + prefix + digit + i];
          if (phalanx)
            phalanx.rotation.z +=
              ((closed ? (i === 1 ? 1.14 : 1.48) : 0.28) * s -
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
    this.motion.update(a, time);
    // Keep the lowest ankle at the bind-pose height for a grounded stance.
    // Sample just the leg chains. Avoid a full skeleton traversal each frame.
    const planted = !a.dead && !a.wall && a.ground && !a.flight && !a.dash;
    let target = 0;
    if (planted) {
      const ankle = Math.min(
        j.J_Bip_L_Foot.getWorldPosition(this.sole).y,
        j.J_Bip_R_Foot.getWorldPosition(this.sole).y,
      );
      target = T.MathUtils.clamp(
        this.baseAnkle - (ankle - a.p.y) / a.root.scale.y + this.lift,
        -0.2,
        0.19,
      );
    }
    this.lift = T.MathUtils.damp(
      this.lift,
      target * (1 - a.movement.weight),
      planted ? 32 : 16,
      dt,
    );
    this.root.position.y = this.lift;
    a.movement.plant(a, j, this.root, this.baseAnkle);
    this.regalia?.update(time, dt, a.v.length());
    this.scarf?.update(time, dt);
    this.kit?.update(dt);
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
    this.armor?.geometry.dispose();
    this.armor?.material.dispose();
    this.scarf?.dispose();
    this.regalia?.dispose();
    const skeletons = new Set<T.Skeleton>();
    this.meshes.forEach((m) => {
      skeletons.add(m.skeleton);
      (m.material as T.Material).dispose();
    });
    skeletons.forEach((s) => s.dispose());
  }
}
