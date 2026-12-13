import * as T from "three";
import { forms } from "../config/catalog";
const schemes = [
  [
    0x070d22, 0x1b2b51, 0xf5faff, 0xffcf0c, 0xffcfac, 0x101a3c, 0x14eafa,
    0x00d6ea, 0x8292bf, 0xffffff, 0x263571,
  ],
  [
    0x12091d, 0x35203f, 0x292039, 0xff314c, 0xffbe93, 0xd3c6d6, 0xff1844,
    0xe7192f, 0x847b9f, 0xffffff, 0xf9e6d9,
  ],
  [
    0x100b23, 0x312365, 0xc0adff, 0x35ffee, 0xdf9e80, 0x672cb7, 0xfdb6ff,
    0xffd207, 0xb98eff, 0xffffff, 0xbd62f8,
  ],
];
export function palette(id: number, f: number) {
  const p = schemes[id].map((c) => new T.Color(c));
  if (f) {
    p[5] = new T.Color(forms[f][2]);
    p[6] = p[9];
    p[10] = p[5].clone().lerp(p[9], 0.5);
    p[7] = p[5];
  }
  return p;
}
export function ink(id: number) {
  return new T.ShaderMaterial({
    uniforms: { colors: { value: palette(id, 0) }, hot: { value: 0 } },
    vertexShader: `
 varying vec3 N,V; varying float slot;
 void main(){
 vec4 pt=modelViewMatrix*vec4(position,1.);
 N=normalize(normalMatrix*normal);
 V=-pt.xyz;slot=uv.x*32.;
 gl_Position=projectionMatrix*pt;
 }`,
    fragmentShader: `
 uniform vec3 colors[11];uniform float hot;
 varying float slot; varying vec3 N,V;
 void main(){
 int k=int(slot+.5);vec3 c=colors[k];
 vec3 n=normalize(N);float l=dot(n,normalize(vec3(.6,.9,.42)));
 float rim=1.-max(0.,dot(n,normalize(V)));
 vec3 lit=mix(c*vec3(.39,.42,.64),c*1.03,step(k==4?-.24:.06,l));
 lit+=step(.81,l)*c*.12+step(.7,rim)*vec3(.1,.18,.27);
 if(k==7||k==6)lit=c*1.4;
 if(rim>.87)lit=vec3(.003,.006,.02);
 gl_FragColor=vec4(mix(lit,vec3(1.,.88,.56),hot),1.);
 #include <colorspace_fragment>
 }`,
  });
}
