import * as T from "three";

// The same order is used for the parked cars and the traffic lanes.
export const liveries = [
  ["sedan-sports", 0xe4374e, 0xffe6b1],
  ["suv", 0x139992, 0xffc25d],
  ["race-future", 0x455edc, 0x78fff4],
  ["taxi", 0xffba31, 0xfff2d3],
  ["van", 0x466cbe, 0x9ce2ff],
  ["hatchback-sports", 0x9363dc, 0xffca51],
  ["delivery", 0x169479, 0xfdca72],
  ["truck", 0xe25d2a, 0xffdb8d],
] as const;
const templates = new Map<string, T.BufferGeometry>();
let pending: Promise<void> | undefined;

// Cache only CPU templates. Each district owns the copies it uploads and disposes.
export function prepareFleet(binary?: ArrayBuffer) {
  if (!pending)
    pending = import("three/examples/jsm/loaders/GLTFLoader.js")
      .then(async ({ GLTFLoader }) => {
        const loader = new GLTFLoader();
        const { scene } = binary
          ? await loader.parseAsync(binary, "")
          : await loader.loadAsync("./assets/fleet.glb");
        for (const [name] of liveries) {
          const mesh = scene.getObjectByName(name);
          if (!(mesh instanceof T.Mesh) || !mesh.geometry.hasAttribute("_axle"))
            throw Error("Missing vehicle " + name);
          templates.set(name, mesh.geometry);
        }
      })
      .catch((error) => {
        pending = undefined;
        throw error;
      });
  return pending;
}

const varyings = /* glsl */ `
  varying vec4 vFinish;
  varying vec3 vCoach;
  varying vec2 vRim;
  varying vec3 vSide;
  uniform vec4 uMotion;
  uniform float uPass;
  uniform vec3 uCoat;
  uniform vec3 uTrim;
`;
const motion = /* glsl */ `
  attribute vec4 _axle;
  attribute vec4 _paint;
  mat3 wheelFrame(float angle, float yaw) {
    float x = cos(angle), y = sin(angle), c = cos(yaw), s = sin(yaw);
    return mat3(c, 0., -s, s*y, x, c*y, s*x, -y, c*x);
  }
`;
// Paint in the vehicle's local space. The reflections follow the view and light.
const finish = /* glsl */ `
  // Fade the entire passing vehicle together, including the trim and the far side.
  if(uPass<1.) {
    float screenNoise=fract(52.982 * fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    if(uPass<=screenNoise) discard;
  }
  vec3 p = vCoach;
  vec3 V = normalize(vViewPosition);
  vec3 N = normalize(vNormal);
  vec3 ray = transformDirectionByInverseViewMatrix(reflect(-V, N), viewMatrix);
  float edge = pow(1. - clamp(dot(N, V), 0., 1.), 3.);
  float tag = floor(vFinish.a * 255. + .5);
  float model = uMotion.w;
  vec3 ink = vec3(.012,.018,.039);
  vec3 rgb = vFinish.rgb * vFinish.rgb;
  vec3 shine = vec3(0.);
  float gloss = 0.;
  if (model==5. && tag==1. && p.z<-.99 && p.y>1.26 && p.y<1.65 && abs(p.x)<.79) tag=2.;
  if (model==2. && p.z < -1.96 && vSide.z<-.7 && p.y > .99 && abs(p.x)<.56) tag=4.;
  if (tag == 1.) {
    float lightness = max(max(vFinish.r,vFinish.g),vFinish.b);
    rgb = uCoat * (.56 + .49 * lightness);
    float x = abs(p.x);
    bool sport = model == 0. || model == 2. || model == 5.;
    if (sport && x < .31 && abs(vSide.x) < .6 && p.y > .68) {
      if ((x < .20 && x > .046) || abs(x-.261)<.017) rgb = uTrim;
    }
    if (abs(vSide.x) > .74) {
      float sash = p.y - .07 * p.z;
      if (model == 3.) {
        if (abs(p.y-1.07) < .115)
          rgb = mix(ink,uTrim,mod(floor(9.*p.y)+floor(9.*p.z),2.));
      } else {
        if (abs(sash-.91)<.038 || abs(sash-1.00)<.012) rgb=uTrim;
        if (model == 6. && p.y>1.65) rgb=uTrim;
        vec2 crest = vec2(p.z+.095, p.y-1.058);
        if (model == 6.) crest=vec2(p.z+.9, p.y-1.65)*.40;
        float r = length(crest);
        if (r < .17) {
          vec2 mark=abs(crest);
          rgb = r>.145 || max(mark.x,mark.y)+min(mark.x,mark.y)*3.0<.122 ? uTrim : ink;
        }
      }
      if (model != 2. && model != 6.) {
        if (abs(p.z+.29)<.018 && p.y<1.25) rgb*=.48;
        if (abs(p.z+.45)<.10 && abs(p.y-1.17)<.025) rgb=ink;
      }
    }
    gloss = .45;
  } else if (tag == 2.) {
    float h = smoothstep(-.35, .95, ray.y);
    rgb = mix(vec3(.008,.014,.044),vec3(.038,.146,.27),h);
    rgb *= .46+.65*smoothstep(1.2,1.77,p.y);
    float streak = fract(.46*p.z + .75*p.x - .8*p.y + .47*ray.x + .2*ray.z);
    shine = vec3(.22,.43,.51) * (.7*edge+.07+(.42*step(.79,streak)+.18*step(.97,streak)));
    if (vSide.z>.52 && p.y<1.31) {rgb=ink; shine=vec3(0.);}
    if (model==5. && vSide.z<-.4 && abs(p.y-1.34)<.021 && abs(p.x)<.42){
      rgb=ink; shine=vec3(0.);
    }
    if (abs(vSide.x)>.76 && abs(p.z+.21)<.045) { rgb=ink; shine=vec3(0.); }
    gloss = .8;
  } else if (tag == 3.) {
    rgb=vec3(1.,.82,.50);
    shine=vec3(.95,.87,.55);
    if (fract(abs(p.x)*6.)<.12) {rgb*=.48;shine=vec3(0.);}
  } else if (tag == 4.) {
    rgb=vec3(.5,.001,.015);
    shine=vec3(.55,.002,.01)+uMotion.z*vec3(1.8,.082,.027);
    if (fract(p.y*12.)<.22) {rgb*=.18;shine*=.29;}
  } else if (tag == 5. || tag == 7.) {
    rgb = ink * (.56 + vFinish.r);
  } else if (tag == 6.) {
    rgb=rgb*vec3(.32,.39,.48);
    gloss=.38;
  } else if (tag == 8.) {
    float r=length(vRim);
    float spoke=cos(atan(vRim.y, vRim.x+.00001)*7.);
    rgb=mix(ink,vec3(.61,.68,.77),smoothstep(.39,.68,spoke));
    if (r<.18 || r>.52) rgb=uTrim;
    if (r<.065) rgb=ink;
    gloss=.66;
  }
  if (p.z>1.65 && vSide.z>.79 && abs(p.x)<.50 && abs(p.y-.76)<.106 && model!=2.) {
    rgb = ink + vec3(.082)*step(.72,fract(p.y*22.));
    if (abs(p.x)+abs(p.y-.76)<.081) rgb=uTrim;
  }
  if (abs(p.z)>1.78 && abs(vSide.z)>.75 && abs(p.x)<.26 && abs(p.y-.43)<.081 && tag==0.) {
    rgb=mix(ink,uTrim,step(.33,fract(abs(p.x)*14.))*step(abs(p.y-.43),.041));
  }
  float stripe = smoothstep(.58, .67, ray.y) - smoothstep(.73,.78,ray.y);
  shine += (edge*.52+stripe*.25)*gloss*vec3(.68,.86,1.);
  diffuseColor.rgb = rgb;
`;

function contactPatch(length: number) {
  const patch = new T.Mesh(
    new T.PlaneGeometry(2.82, length + 0.77).rotateX(-Math.PI / 2),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `varying vec2 v;
      void main(){v=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 v;
      void main(){
        vec2 d=max(vec2(0.),abs(v)-vec2(.48,.56));
        float a=1.-smoothstep(0.,1.,length(d*vec2(1.98,2.41)));
        gl_FragColor=vec4(.008,.006,.036,.52*a);
        #include <colorspace_fragment>
      }`,
    }),
  );
  patch.position.y = 0.076;
  return patch;
}

export class Vehicle extends T.Mesh<T.BufferGeometry, T.MeshLambertMaterial> {
  readonly motion: T.Vector4;
  private pass = { value: 1 };
  readonly patch: ReturnType<typeof contactPatch>;
  readonly halfLength: number;
  constructor(index: number) {
    const id = index % liveries.length;
    const [name, paint, trim] = liveries[id];
    const base = templates.get(name);
    if (!base)
      throw Error("Call prepareFleet before constructing the district");
    const geometry = base.clone();
    const material = new T.MeshLambertMaterial();
    super(geometry, material);
    this.name = name;
    this.castShadow = this.receiveShadow = true;
    this.halfLength = geometry.boundingBox!.max.z;
    this.patch = contactPatch(this.halfLength * 2);
    this.add(this.patch);
    this.motion = new T.Vector4(0, 0, 0, id);
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uPass = this.pass;
      shader.uniforms.uMotion = { value: this.motion };
      shader.uniforms.uCoat = { value: new T.Color(paint) };
      shader.uniforms.uTrim = { value: new T.Color(trim) };
      shader.vertexShader =
        varyings +
        motion +
        shader.vertexShader
          .replace(
            "#include <beginnormal_vertex>",
            `
          #include <beginnormal_vertex>
          vec4 axle = _axle*4.;
          mat3 rim=mat3(1.);
          vFinish=_paint;
          vCoach=position;
          vSide=normal;
          vRim=vec2(0.);
          if(abs(axle.w)>.01){
            rim=wheelFrame(uMotion.x/abs(axle.w),axle.w>0.?uMotion.y:0.);
            objectNormal=rim*objectNormal;
            vRim=(position.yz-axle.yz)/abs(axle.w);
          }
        `,
          )
          .replace(
            "#include <begin_vertex>",
            `
          vec3 transformed = axle.xyz + rim*(position-axle.xyz);
        `,
          );
      shader.fragmentShader =
        varyings +
        shader.fragmentShader
          .replace("#include <color_fragment>", finish)
          .replace(
            "#include <opaque_fragment>",
            "outgoingLight+=shine;\n#include <opaque_fragment>",
          );
    };
  }
  clearView(camera: T.Camera, driving = false) {
    const { x, y, z } = camera.position;
    const d = Math.hypot(
      x - this.position.x,
      y - 1 - this.position.y,
      z - this.position.z,
    );
    this.pass.value = driving ? 1 : T.MathUtils.smoothstep(d, 3.8, 5.16);
    this.visible = this.pass.value > 0 && d < 92;
    this.patch.visible = this.pass.value > 0.66;
    this.castShadow = this.pass.value > 0.55;
  }
  roll(distance: number, steering: number, braking: boolean) {
    this.motion.set(distance, steering, braking ? 1 : 0, this.motion.w);
  }
  dispose() {
    this.removeFromParent();
    this.geometry.dispose();
    this.material.dispose();
    this.patch.geometry.dispose();
    this.patch.material.dispose();
  }
}
