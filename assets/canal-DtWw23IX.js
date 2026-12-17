import{F as e,Ut as t,Wt as n,b as r,ft as i,g as a,on as o,ot as s,qt as c,v as l,x as u}from"./pose-DARIHNY-.js";import{n as d}from"./scenery-Ctk2qmPG.js";function f(e=!1){let t={value:0},i=new n({color:0xffffff,fog:!e});return i.customProgramCacheKey=()=>e?`ocean`:`river`,i.onBeforeCompile=n=>{n.uniforms.waterClock=t,n.vertexShader=`varying vec3 shore;
`+n.vertexShader.replace(`#include <project_vertex>`,`
        shore=(modelMatrix*vec4(transformed,1.)).xyz;
        #include <project_vertex>`),n.fragmentShader=`uniform float waterClock; varying vec3 shore;
`+n.fragmentShader.replace(`#include <color_fragment>`,`
        vec2 p=shore.xz;
        float tm=waterClock;
        vec3 eye=normalize(cameraPosition-shore);
        float edge=pow(1.-abs(eye.y),3.);
        float swash=sin(p.x*1.13+tm+sin(p.y*6.1+tm*.34))+sin(p.y*4.12-tm);
        float sparkle=sin(p.y*9.2+tm+2.1*sin(p.x*1.7))+cos(p.x*2.3-p.y*7.9+tm*1.9);
        vec3 sea=mix(vec3(.015,.203,.29),vec3(.047,.48,.54),.63+.16*swash);
        vec3 reflectSky=vec3(.34,.75,.89);
        ${e?`
          sea=mix(sea,vec3(.024,.35,.58),smoothstep(109.,210.,length(p)));
        `:`
          float bank=abs(p.y+32.);
          float viaduct=500.;
          ${r.map(e=>`viaduct=min(viaduct,abs(p.x - (`+e.toFixed(1)+`)));`).join(`
`)}
          float under=smoothstep(6.1,8.3,viaduct);
          sea*=mix(.49,1.,under)*mix(.44,1.,1.-smoothstep(2.8,4.65,bank));
          float reflected=step(.36,sin(p.x*1.48+swash*.49+sin(1.1*p.y)));
          reflectSky=mix(vec3(.03,.11,.24),vec3(.96,.63,.38),reflected);
          sea=mix(sea,reflectSky,(.25+.055*swash)*smoothstep(.7,4.7,bank));
          reflectSky=vec3(.58,.76,.97);
        `}
        sea=mix(sea,reflectSky,edge*.79);
        sea+=vec3(.10,.19,.17)*smoothstep(1.22,1.55,swash);
        sea+=vec3(.64,.78,.67)*smoothstep(1.77,1.93,sparkle);
        ${e?`sea=mix(sea,vec3(.46,.67,.94),smoothstep(129.,370.,distance(cameraPosition,shore)));`:``}
        diffuseColor.rgb=sea;
      `)},{material:i,clock:t}}var p=9983544,m=0xf6c279,h=2440018;function g(n,r,a,o){let l=new i,u=new d;l.position.set(r,0,a);let f=[],g=[[-2.12,.41,.46],[-1.63,.72,.39],[.54,.81,.38],[1.71,.61,.54],[2.52,.025,.85]];for(let e of[-1,1]){let t,n;for(let[r,i,a]of g){let o=[r,a,e*i],s=[r*.86,-.13,e*i*.76];t&&n&&(f.push(...t,...n,...o,...o,...n,...s),u.beam(m,t,o,.114)),t=o,n=s}}let _=new e;_.setAttribute(`position`,new s(f,3)),_.computeVertexNormals(),l.add(new t(_,new c({color:o,side:2}))),u.box(p,[-.4,.136,0],[2.94,.11,1.09]),u.box(o,[-1.977,.19,0],[.19,.47,.83]);for(let e of[-1.3,-.14,1.17])u.box(p,[e,.32,0],[.41,.12,1.37]);u.box(h,[1.55,.51,0],[.22,.17,.33]),u.pipe(m,[1.55,.74,0],.073,.48),u.pipe(h,[-1.37,.98,.49],.077,1.52),u.box(h,[-1.14,1.72,.49],[.55,.064,.065]),u.pipe(0xffb448,[-.96,1.42,.49],.33,.47,!0),u.pipe(h,[-.96,1.21,.49],.36,.074);for(let e=0;e<2;e++)u.box(e?5532774:0xb56544,[-.62,.54,e*.56-.28],[.56,.62,.49]),u.box(m,[-.62,.57,e*.56-.28],[.58,.06,.52]);return u.flush(l),n.add(l),l}function _(e,n){let{material:i,clock:s}=f(),c=new t(new o(u.east-u.west+8,9.2).rotateX(-Math.PI/2),i);c.position.set((u.west+u.east)*.5,-.34,-32),e.add(c);let d=[g(e,-13.3,-30.1,2317689),g(e,16,-34.5,0xb7354b)];for(let e=0;e<l.length;e+=2){let t=l[e],r=l[e+1],i=r-t,o=(t+r)*.5;for(let e of[-1,1]){let s=-32+4.46*e;n.box(h,[o,-.31,s],[i,.94,.53]),n.box(0xe5be9c,[o,.23,s],[i,.22,.62]),n.box(h,[o,.81,s],[i,.088,.11]),n.box(m,[o,.91,s],[i,.082,.133]),a.push({x:o,z:s,y:.92,w:i*.5,d:.22});for(let e=t+.12;e<r;e+=1.61)n.box(h,[e,.53,s],[.116,.92,.115]),n.pipe(m,[e,.99,s],.18,.115)}}for(let e of r){n.box(6375776,[e,-.31,-32],[12.94,.565,9.18]);for(let t=0;t<27;t++){let r=-36.5+(t+.5)/3;n.box(t%2?0xad7966:0xb77e65,[e,-.029,r],[12.94,.077,.321]);for(let t of[-1,1])n.box(h,[e+t*5.61,.015,r],[.076,.013,.08])}for(let t of[-1,1]){let r=e+6.28*t;a.push({x:r,z:-32,y:1.12,w:.124,d:4.57}),n.box(h,[r,.39,-32],[.17,.12,9.28]),n.box(m,[r,1.12,-32],[.23,.14,9.49]);for(let e=0;e<11;e++){let t=-36.5+e*.9;n.box(h,[r,.58,t],[.147,1.13,.15]),e%5==0&&(a.push({x:r,z:t,y:2.29,w:.26,d:.26}),n.box(h,[r,.69,t],[.36,1.47,.38]),n.pipe(m,[r,1.44,t],.44,.15),n.pipe(0xffedb5,[r,1.73,t],.35,.46,!0),n.part(`crown`,h,[r,2.14,t],[.72,.37,.72]))}}}for(let e of[-1,1]){let t=e*12,r=-32-e*3.41;for(let i=0;i<12;i++)n.box(p,[t+i*.38*e,.036,r],[.36,.095,1.91]);for(let i of[t,t+4.23*e])n.pipe(h,[i,.025,r+.89*e],.36,1.21),n.pipe(m,[i,.54,r+.89*e],.38,.12)}return e=>{s.value=e,d.forEach((t,n)=>{let r=e*1.67+n*2.41;t.position.y=-.32+.061*Math.sin(r),t.rotation.z=.038*Math.cos(r),t.rotation.x=.096*Math.sin(r*.72)})}}export{f as n,_ as t};