import * as T from "three";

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

export class RoadCar extends T.Mesh<T.BufferGeometry, T.MeshLambertMaterial> {
  readonly motion: T.Vector4;
  protected pass = { value: 1 };
  readonly patch: ReturnType<typeof contactPatch>;
  readonly halfLength: number;
  constructor(
    geometry: T.BufferGeometry,
    material: T.MeshLambertMaterial,
    name: string,
    id: number,
  ) {
    super(geometry, material);
    this.name = name;
    this.castShadow = this.receiveShadow = true;
    const bounds = geometry.boundingBox!;
    this.halfLength = Math.max(bounds.max.z, -bounds.min.z);
    this.patch = contactPatch(this.halfLength * 2);
    this.add(this.patch);
    this.motion = new T.Vector4(0, 0, 0, id);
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
