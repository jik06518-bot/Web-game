"""Measure planted ankle travel in world space, then compare actual 30/60/120 Hz runs."""
import os
import shutil
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which("chromium"),args=['--no-sandbox','--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport=dict(width=800,height=420),has_touch=True,is_mobile=True)
    page.goto(os.getenv("DEV_URL","http://localhost:5173/"))
    report=page.evaluate("""async()=>{
      const {Fighter,fightersReady}=await import('/src/characters/fighter.ts');
      const {pose}=await import('/src/animation/pose.ts');
      const {humanoidIds}=await import('/src/config/catalog.ts');
      const {cfg}=await import('/src/save/profile.ts');
      cfg.quality=0;cfg.sound=false;
      await fightersReady(...humanoidIds);
      const results=[];
      for(const id of humanoidIds){
        const f=new Fighter(id),j=f.avatar.joint,dt=1/60;
        const v=f.p.clone(),stanceY=f.avatar.baseAnkle*f.root.scale.y;
        for(const foot of ['J_Bip_L_Foot','J_Bip_R_Foot'])for(const [x,z] of [[0,2],[0,7],[0,-7],[7,0],[-7,0],[4,4],[0,22],[2,0]]){
          const speed=Math.hypot(x,z);
          let previous,amp=0,steps=0,slide=0,drift=0,far=-Infinity,near=Infinity;
          f.v.set(x,0,z);
          for(let i=0;i<180;i++){
            f.p.addScaledVector(f.v,dt);
            f.tick(dt);
            pose(f,i*dt,dt);
            if(i<45)continue;
            j[foot].getWorldPosition(v);
            amp=Math.max(amp,v.y-stanceY);
            const reach=((v.x-f.p.x)*x+(v.z-f.p.z)*z)/speed;
            far=Math.max(reach,far);near=Math.min(reach,near);
            if(Math.abs(v.y-stanceY)<.005){
              if(previous){steps++;slide+=previous.distanceTo(v);drift=Math.max(drift,previous.distanceTo(v))}
              previous=v.clone();
            }else previous=null;
          }
          results.push({id,foot,x,z,reach:far-near,amp,steps,mean:slide/Math.max(1,steps),drift});
        }
        f.avatar.dispose();
      }
      return results
    }""")
    problems=[x for x in report if not (x["amp"]>.11 and x["reach"]>.46 and x["steps"]>4 and x["mean"]<.003 and x["drift"]<.015)]
    print(len(report),"ankle samples, worst mean planted drift (m/frame)",round(max(x["mean"] for x in report),4))
    assert not problems, problems[:4]
    samples=page.evaluate("""async()=>{
      const {Game}=await import('/src/core/game.ts');
      const {cfg}=await import('/src/save/profile.ts');
      const g=new Game(document.querySelector('#screen'),document.querySelector('#ui'),()=>{},()=>{});
      g.renderer.setAnimationLoop(null);
      g.renderer.render=()=>{};
      const results=[];
      for(const hz of [30,60,120]){
        Object.assign(cfg,{character:6,job:6,gear:1,foe:4});
        await g.start(4);
        const run=(frames)=>{for(let n=0;n<frames;n++)g.frame(g.last+1000/hz+.00001)};
        const p=g.p;
        g.input.down.add('KeyD');run(hz);g.input.down.clear();
        const joint=()=>p.avatar.joint.J_Bip_L_Foot.getWorldPosition(p.p.clone()).toArray();
        const state=[...p.p.toArray(),...joint(),p.stride,g.battle.enemy.avatar.mixer.time];
        const stamp=()=>JSON.stringify([g.time,joint(),p.stride,g.battle.enemy.avatar.mixer.time,
          g.effects.pool.filter(m=>m.visible).map(m=>[m.userData.life,...m.position.toArray()])]);
        const before=stamp();g.battle.freeze=.1;run(hz/15);
        if(before!==stamp())throw Error('hit stop drift at '+hz);
        results.push(state);
      }
      g.stop();
      return results;
    }""")
    assert all(abs(v-samples[0][i])<.0001 for row in samples for i,v in enumerate(row)),samples
    print("PASS directional gait, planted ankles, matching animation and hit stop at 30/60/120 Hz")
    browser.close()
