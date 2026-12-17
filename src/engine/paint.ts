// Vertex steering stays independent from the suspended shell. The inner hub
// turns further into the corner than the outer hub (Ackermann geometry).
export const strut = /*glsl*/ `
  attribute vec2 part;
  attribute vec4 hub;
  varying vec2 vPart;
  varying vec3 vCoach;
  uniform vec4 uMotion;
  uniform vec3 uRide;
  mat3 spinX(float a){
    float c=cos(a),s=sin(a);
    return mat3(1.,0.,0.,0.,c,s,0.,-s,c);
  }
  mat3 wheelOrBody(){
    if(hub.y>0.){
      float rack=tan(uMotion.y);
      float steer=hub.z>0.?atan(rack/(1.-rack*(hub.x/12000.)/(hub.w/10000.))):0.;
      float c=cos(steer),s=sin(steer);
      return mat3(c,0.,-s,0.,1.,0.,s,0.,c)*spinX(uMotion.x*12000./hub.y);
    }
    float c=cos(uRide.y),s=sin(uRide.y);
    return mat3(c,s,0.,-s,c,0.,0.,0.,1.)*spinX(uRide.x);
  }
`;

// One material covers all 19 baked surface codes. Environment bands are
// evaluated in world space, avoiding reflection cube captures on mobile.
export const enamel = /*glsl*/ `
  if(uPass<1.){
    float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    if(uPass<=noise)discard;
  }
  int m=int(vPart.x+.5);
  float occlusion=clamp(vPart.y/255.,.09,1.);
  vec3 eye=normalize(vViewPosition);
  vec3 n=normalize(vNormal);
  vec3 ray=transformDirectionByInverseViewMatrix(reflect(-eye,n),viewMatrix);
  float rim=pow(1.-clamp(dot(n,eye),0.,1.),3.);
  vec3 tint=vec3(.008,.010,.018);
  vec3 glint=vec3(0.);
  if(m==0) tint=uBody;
  if(m==1) tint=vec3(.006,.021,.054);
  if(m==3) tint=vec3(.002,.003,.006);
  if(m==4) tint=vec3(.38,.4,.45);
  if(m==5) tint=vec3(.69,.75,.84);
  if(m==6) tint=vec3(.013,.015,.022);
  if(m==7) tint=vec3(.26,.001,.012);
  if(m==8 || m==9){
    tint=vec3(.41,.002,.005);
    float gain=(m==8?.09:.49)+uMotion.z*(m==8?3.6:1.04);
    glint=vec3(1.,.026,.018)*gain;
  }
  if(m==10){
    tint=vec3(.52,.72,.91);
    glint=vec3(.56,.82,1.)*1.35;
  }
  if(m==11) tint=vec3(.85,.78,.62);
  if(m==12) tint=vec3(.015,.058,.33);
  if(m==13) tint=vec3(.98,.34,.018);
  if(m==14) tint=vec3(.022,.026,.037);
  if(m==15) tint=vec3(.068,.086,.117);
  if(m==16) tint=vec3(.72,.02,.004);
  if(m==17) tint=vec3(.13,.135,.17);
  if(m==18) tint=vec3(.055,.058,.065);
  if(m==0||m==1||m==2||m==4||m==5||m==7||m==15||m==17){
    float h=ray.y+.066*vCoach.y;
    float horizon=smoothstep(.02,.095,h);
    vec3 sky=mix(vec3(.78,.89,1.),vec3(.142,.38,.76),smoothstep(.10,.94,h));
    float high=pow(max(0.,dot(ray,vec3(-.41,.84,.354))),75.);
    float streak=1.-smoothstep(.018,.083,abs(h-.59+.20*ray.x));
    float facade=fract((ray.x+.52*ray.z+.035*vCoach.z)*5.);
    float pane=smoothstep(.31,.36,facade)*(1.-smoothstep(.85,.89,facade));
    sky*=1.-.53*pane*(1.-smoothstep(.17,.57,h));
    vec3 env=mix(vec3(.048,.048,.077),sky,horizon);
    float coat=m==0?.147:m==1?.38:m==2?.04:m==5?.66:.24;
    if(m==7)coat=.055;
    glint=env*(coat+rim*.57)+vec3(1.,.91,.73)*high*1.52;
    glint+=vec3(.86,.95,1.)*streak*coat*.78;
  }
  diffuseColor.rgb=tint*occlusion;
  glint*=occlusion;
`;
