import * as T from "three";

// Taper a strip along a curved path in the actor's +Z frame. The leading
// edge and the two fine trailing strokes share UVs, material and one draw.
export function crescent() {
  const mesh = new T.BufferGeometry(),
    vertices: number[] = [],
    uv: number[] = [],
    index: number[] = [];
  const sides = 48;
  for (let i = 0; i <= sides; i++) {
    const u = i / sides,
      a = (u - 0.5) * 3.65,
      wide = Math.pow(Math.sin(Math.PI * u), 0.69);
    for (const edge of [0, 1]) {
      const r = 1 - (1 - edge) * (0.4 * wide + 0.012);
      vertices.push(Math.sin(a) * r, (u - 0.5) * 0.11, Math.cos(a) * r);
      uv.push(u, edge);
    }
    const v = i * 2;
    if (i < sides) index.push(v, v + 1, v + 2, v + 2, v + 1, v + 3);
  }
  mesh.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  mesh.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  mesh.setIndex(index);
  mesh.computeVertexNormals();
  return mesh;
}

// All pooled particles use this program. Depth still comes from the actual
// geometry, even for the short camera-facing contact marks.
export function inkMaterial() {
  const mat = new T.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
  });
  const layer = { value: 0 },
    age = { value: 0 };
  mat.userData = { layer, age };
  mat.forceSinglePass = true;
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { layer, age });
    const io = "uniform float layer,age; varying vec2 tile; varying vec3 N;\n";
    s.vertexShader =
      io +
      s.vertexShader.replace(
        "#include <project_vertex>",
        `
      #include <project_vertex>
      tile=uv; N=normalMatrix*normal;
      if(layer==5.){
        vec3 axis=normalize(modelViewMatrix[1].xyz);
        vec3 right=normalize(vec3(axis.y+1e-5,-axis.x,0.));
        N=vec3(0.,0.,dot(normalize(N),cross(right,axis)));
      }
      if(layer==7.){
        vec4 center=modelViewMatrix*vec4(0.,0.,0.,1.);
        float radius=length(modelViewMatrix[0].xyz);
        gl_Position=projectionMatrix*(center+vec4(position.xy*radius,0.,0.));
      }
    `,
      );
    s.fragmentShader =
      io +
      `
      float lineInk(float d,float w) {
        float aa=clamp(fwidth(d)*.69,.0008,.035);
        return 1.-smoothstep(w-aa,w+aa,abs(d));
      }
    ` +
      s.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
      vec2 xy=2.*tile-1.;
      if(layer==1.) diffuseColor.a*=pow(max(0.,1.-length(xy)),1.6);
      if(layer==3.) diffuseColor.a*=1.-smoothstep(.16,.96,length(xy));
      if(layer==2.) {
        float f=abs(normalize(N).z);
        outgoingLight=mix(outgoingLight,outgoingLight*1.35+.68,smoothstep(.72,.97,f));
        diffuseColor.a*=smoothstep(.0,.44,f);
      }
      if(layer==4.){
        float u=tile.x,v=tile.y;
        float gate=smoothstep(.0,.05,u)*(1.-smoothstep(.91,1.,u));
        float taper=smoothstep(0.,.26,u+.35-age*.86);
        float stroke=lineInk(v-.88,.071)+lineInk(v-.56,.014)+lineInk(v-.245-.17*u,.009);
        float body=smoothstep(.22,.96,v)*(1.-smoothstep(.95,1.,v));
        outgoingLight=mix(outgoingLight*.77,vec3(1.,.992,.98),.95*lineInk(v-.88,.053));
        diffuseColor.a*=gate*taper*min(1.,stroke+body);
      }
      if(layer==5.){
        // Front-facing luminous core and two independent bands winding around it.
        float f=abs(N.z);
        float phase=tile.x*12.566+tile.y*62.-age*22.;
        float coil=smoothstep(.96,.995,sin(phase));
        float coil2=smoothstep(.985,.999,sin(phase+1.25));
        float core=smoothstep(.90,.974,f);
        float rim=smoothstep(.0,.12,f)*(1.-smoothstep(.17,.3,f));
        outgoingLight=mix(outgoingLight,vec3(1.),min(.96,core+coil*.64));
        diffuseColor.a*=min(1.,core+.22*f+rim*.47+coil+coil2*.56)*(1.-age*.37);
      }
      if(layer==6.){
        // Nested compass marks, a faceted seal and six diamond inlays.
        float r=length(xy),a=atan(xy.y,xy.x);
        float sector=mod(a+.523599,1.047198)-.523599;
        float hex=r*cos(sector),side=abs(r*sin(sector));
        float rim=lineInk(r-.943,.015)+lineInk(r-.873,.005);
        float gem=lineInk(abs(hex-.728)+side-.083,.017);
        float spoke=lineInk(side,.009)*smoothstep(.34,.59,r)*(1.-smoothstep(.59,.87,r));
        float ticks=step(.24,cos(36.*a))*lineInk(r-.906,.019);
        float mark=lineInk(hex-.54,.012)+lineInk(hex-.506,.005)+lineInk(r-.782,.006);
        float bands=clamp(rim+mark+gem+spoke+ticks,0.,1.);
        outgoingLight=mix(outgoingLight,vec3(1.),min(.87,gem+.58*rim+.44*mark));
        diffuseColor.a*=min(1.,bands+.115*(1.-smoothstep(.61,.95,r)));
      }
      if(layer==7.){
        float r=length(xy),a=atan(xy.y,xy.x)-.185-age*.11;
        float spike=pow(abs(cos(a*3.)),32.)*(.46+.33*sin(2.*a));
        float reach=.13+spike+.19*pow(abs(cos(5.*a+.5)),12.);
        float flash=1.-smoothstep(.015,.06,r-reach);
        float paper=1.-smoothstep(.38,.57,r/max(.1,reach));
        outgoingLight=mix(outgoingLight,vec3(1.,1.,.89),paper);
        diffuseColor.a*=max(flash,.31*(1.-smoothstep(.21,.76,r)));
      }
      if(layer==8.){
        float f=abs(normalize(N).z);
        diffuseColor.a*=.043+.55*pow(1.-f,2.)+.35*(1.-smoothstep(.06,.23,f));
      }
      if(layer==9.){
        float r=length(xy),a=atan(xy.y,xy.x);
        float outer=lineInk(r-.924,.018);
        float inner=lineInk(r-.788+.018*sin(a*12.),.007);
        float e=smoothstep(.62,.95,r)*(1.-smoothstep(.94,.97,r));
        diffuseColor.a*=min(1.,e*.56+outer+inner*step(-.64,cos(a*8.)));
        outgoingLight=mix(outgoingLight,vec3(1.),outer*.73);
      }
      #include <opaque_fragment>
    `,
      );
  };
  return mat;
}
