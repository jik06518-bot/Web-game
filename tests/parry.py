"""Actual contact, buffered taps, missed guards, knockback and one counter."""
import os,shutil
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which("chromium"),args=['--no-sandbox'])
    p=browser.new_page()
    p.goto(os.getenv("DEV_URL","http://localhost:5173/"))
    report=p.evaluate("""async()=>{
      const {Fighter,fightersReady}=await import('/src/characters/fighter.ts');
      const {pose}=await import('/src/animation/pose.ts');
      const {Battle}=await import('/src/combat/battle.ts');
      const {Effects}=await import('/src/vfx/effects.ts');
      const {Follow}=await import('/src/camera/follow.ts');
      const {Controls}=await import('/src/input/controls.ts');
      const {cfg}=await import('/src/save/profile.ts');
      cfg.quality=0;cfg.sound=false;
      const {humanoidIds}=await import('/src/config/catalog.ts');
      await fightersReady(...humanoidIds,4);
      const results=[];
      const input=new Controls(document.querySelector('canvas'),()=>{});
      for(const [id,key,when] of [...[...humanoidIds,4].flatMap(id=>['left','right'].map(k=>[id,k,12])),[0,'left',-10],[0,'left',16],[0,'right',9],[5,'kick',12]]){
        const h=new Fighter(id),e=new Fighter(id===0?6:0);
        const fx=new Effects({add(){}}),cam=new Follow();
        const b=new Battle(h,4,input,{say(){}},fx,cam);
        b.enemy=e;e.think=9999;e.p.z=-1.85;e.face(h.p);h.face(e.p);
        input.reset();
        const left=key==='left';
        let gap=[],dx=0,counter=0,parried=false;
        for(let i=-16;i<84;i++){
          if(i===0)b.act(e,key);
          if(i===when){input.press('KeyV');if(when>=0)input.down.clear()}
          if(i===25)input.down.clear();
          if(i===32&&b.counter>0){counter=b.counter;input.press('KeyJ');input.down.clear()}
          if(b.freeze>0){b.freeze-=1/60;continue}
          fx.tick(1/60);b.step(1/60);
          pose(h,i/60,1/60);pose(e,i/60,1/60);
          if(b.catchPair){
            parried=true;b.catchPair.align();
            if(b.catchPair.t<.133&&h.avatar.joint){
              const hand=(f,side)=>f.avatar.joint['J_Bip_'+side+'_Hand'].getWorldPosition(f.p.clone());
              gap.push(hand(h,left?'R':'L').distanceTo(hand(e,left?'L':'R')));
            }
          }
          dx=Math.max(dx,Math.abs(e.p.x));
        }
        results.push({id,key,when,dx,parried,gap:gap.length?Math.max(...gap):null,counter,after:b.counter,hits:b.stats.hits,dodges:b.stats.dodges,damage:b.stats.damage});
        h.avatar.dispose();e.avatar.dispose();
      }
      return results
    }""")
    catches=[r for r in report if r['parried']]
    print("Catches",len(catches),"worst wrist separation",round(max([r['gap'] or 0 for r in catches]+[0]),4),"minimum push",round(min([r["dx"] for r in catches]+[9]),3))
    for r in report:
        expected = 0 < r["when"]<=12 and r["key"]!="kick"
        assert r["parried"]==expected,r
        if expected:
            assert r["counter"]>0 and r["after"]==0 and r["hits"]==1 and r["damage"]==0 and r["dx"]>.52,r
            assert r["id"]==4 or r["gap"]<.055,r
        elif r["key"]!="kick":
            assert r["damage"]>0 and r["dodges"]==0,r
    print("PASS both sides, early and late inputs, single counter and non-grabbable attacks")
    browser.close()
