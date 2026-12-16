"""Measure retargeted wrist contact and animation continuity on every licensed human rig."""
import os,shutil
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which("chromium"),args=['--no-sandbox'])
    p=browser.new_page()
    p.goto(os.getenv("DEV_URL","http://localhost:5173/"))
    report=p.evaluate("""async()=>{
      const {Fighter,fightersReady}=await import('/src/characters/fighter.ts');
      const {pose}=await import('/src/animation/pose.ts');
      const {humanoidIds}=await import('/src/config/catalog.ts');
      const {timing}=await import('/src/combat/rules.ts');
      await fightersReady(...humanoidIds);
      const results=[];
      for(const id of humanoidIds){
        const f=new Fighter(id),j=f.avatar.joint,dt=1/60;
        const frame=t=>{f.tick(dt);pose(f,t,dt)};
        for(const [key,weapon,limb] of [['left',0,'L'],['right',0,'R'],['left',1,'R'],['right',1,'R'],['beam',4,'L']]){
          const {length:d,wind}=timing(key,weapon,true);
          f.gear=weapon;
          const wrist=()=>j['J_Bip_'+limb+'_Hand'].getWorldPosition(f.p.clone());
          for(let n=0;n<40;n++)frame(n*dt);
          let before=wrist(),peak=-1,phase=-1,drift=0,hit,clip;
          f.act(key,d,wind);
          for(let n=1;n<Math.ceil(d/dt)+5;n++){
            frame(n*dt);
            const now=wrist();
            drift=Math.max(drift,before.distanceTo(now));before=now;
            if(now.z>peak){peak=now.z;phase=n}
            if(n===Math.ceil(wind/dt)){
               hit=now.z;clip=f.avatar.motion.clip;
            }
          }
          results.push({id,key,weapon,clip,hit,peak,lag:phase-Math.ceil(wind/dt),drift});
        }
        f.avatar.dispose();
      }
      return results
    }""")
    for mode in ('Punch_Jab','Punch_Cross','Sword_Attack','Spell_Simple_Shoot'):
        group=[v for v in report if v['clip']==mode]
        assert len(group)==(18 if mode=="Sword_Attack" else 9), group
        assert all(v["hit"]>.55 and v["drift"]<.5 and v["peak"]-v["hit"]<.012 for v in group),group
        assert all(abs(v["lag"]) <= int(mode=="Spell_Simple_Shoot") for v in group),group
        print(mode,'reach',round(min(v['hit'] for v in group),3),'peak delta',round(max(v['peak']-v['hit'] for v in group),3),'lag range',min(v['lag'] for v in group),max(v['lag'] for v in group),'max travel',round(max(v['drift'] for v in group),3))
    browser.close()
