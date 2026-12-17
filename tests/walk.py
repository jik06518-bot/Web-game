"""Playable walk, stick curve and stride timing. CAPTURE=1 saves side-on frames."""
import os,shutil,base64
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(os.getenv("SHOT_DIR","/tmp/astral/walk"))
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which("chromium"),args=['--no-sandbox','--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={"width":800,"height":420},has_touch=True,is_mobile=True)
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.on("console",lambda m:errors.append(m.text[:550]) if m.type=="error" else None)
    page.goto(os.getenv("DEV_URL","http://localhost:5173/"))
    report=page.evaluate("""async()=>{
      const {Game}=await import('/src/core/game.ts'),{cfg}=await import('/src/save/profile.ts');
      const {defaultJobs,humanoidIds}=await import('/src/config/catalog.ts'),{startGear}=await import('/src/config/kit.ts');
      const {Fighter,fightersReady}=await import('/src/characters/fighter.ts');
      const {pose}=await import('/src/animation/pose.ts');
      Object.assign(cfg,{quality:0,sound:false,character:0,foe:1,gear:0,arena:0});
      document.body.className='playing';
      const g=window.g=new Game(document.querySelector('#screen'),document.querySelector('#ui'),()=>{},()=>{});
      g.renderer.setAnimationLoop(null);
      const dt=1/60;
      window.advance=n=>{
        const render=g.renderer.render;g.renderer.render=()=>{};
        try{for(let i=0;i<n;i++)g.frame(g.last+1000*dt+.001)}finally{g.renderer.render=render}
      };
      await fightersReady(...defaultJobs.keys());
      await g.start(1);advance(40);
      const check=(test,msg)=>{if(!test)throw Error(msg)};

      const run=(n,...keys)=>{
        g.input.down.clear();
        for(const k of keys)g.input.down.add(k);
        advance(n);
        return [+g.p.v.length().toFixed(2),g.p.avatar.motion.clip];
      };
      const paths=[run(1),run(60,'KeyW')];
      g.input.stick.set(0,-.25);paths.push(run(35));
      g.input.stick.set(0,-.90);paths.push(run(35));
      g.input.stick.set(0,0);paths.push(run(30));
      const stroll=run(30,'KeyW','KeyC');
      check(stroll[1]==='Walk_Loop'&&Math.abs(stroll[0]-1.75)<.05,'walk modifier '+stroll);
      paths.push(run(33,'KeyW','ShiftLeft'));
      await g.start(4);paths.push(run(24,'KeyD'));
      g.stop();
      check(paths[0][1]==='Idle_Loop'&&paths[4][1]==='Idle_Loop','did not settle');
      check(paths[1][0]>6.8&&paths[1][0]<7.1&&paths[1][1]==='Jog_Fwd_Loop','keyboard movement');
      check(paths[2][1]==='Walk_Loop'&&paths[3][1]==='Jog_Fwd_Loop','stick curve');
      check(paths[5][0]>15&&paths[5][1]==='Sprint_Loop','fast path');
      check(paths[6][0]>6,'combat speed');
      window.actor=id=>{
        if(window.f){g.studio.remove(f.root);f.avatar.dispose()}
        const job=defaultJobs[id];
        const a=window.f=new Fighter(id,false,false,job,startGear[job]);
        g.studio.add(a.root);a.roaming=true;
        for(let i=0;i<30;i++)pose(a,i*dt,dt);
        window.walk=(frames,speed=1.69)=>{
          a.v.set(0,0,speed);
          for(let n=0;n<frames;n++){
            a.p.addScaledVector(a.v,dt);
            a.tick(dt);pose(a,a.p.z/1.69,dt);
          }
        };
        walk(56);
        return a;
      };
      const rows=[];
      for(const id of humanoidIds){
        const f=actor(id),j=f.avatar.joint,buf=f.p.clone(),left=[],arm=[],hip=[];
        const pos=(key)=>j['J_Bip_'+key].getWorldPosition(buf).sub(f.p);
        for(let i=0;i<112;i++){
          walk(1);
          left.push(pos('L_Foot').z);arm.push(pos('L_Hand').z);hip.push(pos('C_Hips').y)
        }
        const span=v=>Math.max(...v)-Math.min(...v);
        const mean=v=>v.reduce((sum,k)=>sum+k,0)/v.length;
        const x=mean(left),y=mean(arm),avg=mean(left.map((z,i)=>(z-x)*(arm[i]-y)));
        rows.push([id,span(left),span(arm),span(hip),avg].map(n=>+n.toFixed(3)));
      }
      const robot=actor(4);
      for(const speed of [1.69,7,23]){
        walk(42,speed);
        const legs=["FootL","FootR"].map(n=>robot.avatar.root.getObjectByName(n));
        const sides=new Set();
        for(let t=0;t<140;t++){
          walk(1,speed);
          const side=robot.movement.stepSide;
          if(!side)continue;
          sides.add(side);
          const heights=legs.map(leg=>leg.getWorldPosition(robot.p.clone()).y);
          check(heights[side>0?0:1]<.16,'mechanical foot missed contact '+heights);
        }
        check(sides.size===2,'mechanical gait did not alternate');
      }
      const cam=g.studio.camera;
      g.studio.frame(0); g.renderer.setPixelRatio(1);
      g.renderer.setSize(300,392,false);
      cam.clearViewOffset();cam.aspect=300/392;cam.fov=35;cam.updateProjectionMatrix();
      window.shot=(n,angle=0,speed=1.69)=>{
        walk(n,speed);
        const a=f.p;
        cam.position.set(3.96*Math.cos(angle),1.25,a.z+3.96*Math.sin(angle));
        cam.lookAt(0,1.04,a.z);
        g.renderer.render(g.studio,cam);
        return g.renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1];
      }
      return {paths,rows};
    }""")
    print(report,flush=True)
    if os.getenv('CAPTURE'):
        for i in [0,1,2,3,4,5,6,7,8,9]:
            page.evaluate("id=>{actor(id)}",i)
            for view in (range(8) if i==0 else [0,1]):
                angle=0 if i==0 or not view else -1.08
                data=page.evaluate("args=>shot(...args)",[7 if view else 0,angle])
                (out/f'w{i}-{view}.jpg').write_bytes(base64.b64decode(data))
    assert not errors,errors
    for id,reach,swing,bob,cov in report['rows']:
        assert .71<reach<1.12 and .22<swing<.66 and .015<bob<.12 and cov<-.012,(id,reach,swing,bob,cov)
    print("PASS natural stride, opposite arm swing, hip travel, keyboard and stick")
    browser.close()
