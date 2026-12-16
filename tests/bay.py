"""Regenerate Astral Bay on a round trip and check that mark locations and roofs stay usable."""
import os
import shutil
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which("chromium"),args=['--no-sandbox','--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport=dict(width=800,height=420),has_touch=True,is_mobile=True)
    page.goto(os.getenv("DEV_URL","http://localhost:5173/"))
    report=page.evaluate("""async()=>{
      const {Game}=await import('/src/core/game.ts');
      const {cfg}=await import('/src/save/profile.ts');
      const {solids,blocked,floor,sites}=await import('/src/physics/map.ts');
      const {wallAt,climb}=await import('/src/physics/parkour.ts');
      cfg.quality=0;cfg.sound=false;
      const g=new Game(document.querySelector('#screen'),document.querySelector('#ui'),()=>{},()=>{});
      g.renderer.setAnimationLoop(null);
      const check=(condition,text)=>{if(!condition)throw Error(text)};
      await g.start(1);
      const city=JSON.stringify(solids), p=g.p;
      const towers=solids.filter(o=>!o.base && o.y>=7 && o.d>=4 && o.w<10);
      check(towers.length===59,'tower count '+towers.length);
      for(const q of sites)check(!blocked(q)&&Math.abs(floor(q.x,q.z,q.y)-q.y)<.05,'arena floor');
      for(const shard of g.shards)check(!blocked(shard.position),'shard inside wall');
      const lesson=towers.find(o=>o.x===-25 && o.z===-50);
      p.p.set(lesson.x,0,lesson.z+lesson.d+.48);
      p.wall=wallAt(p.p,p.v.set(0,0,-1));
      check(!!p.wall,'parkour wall unavailable');
      for(let i=0;i<520&&p.wall;i++)climb(p,0,-1,false,1/60);
      check(!p.wall&&p.p.y>=lesson.y&&!blocked(p.p),'vault ledge obstructed');
      for(const o of towers) {
        const sample=p.p.clone().set(o.x-.18*o.w,o.y+.02,o.z+.44*o.d);
        check(!blocked(sample)&&Math.abs(floor(sample.x,sample.z,sample.y)-o.y)<.01,'roof '+[o.x,o.z]);
      }
      await g.start(10);await g.start(1);
      check(JSON.stringify(solids)===city,'city geometry changed on return');
      g.stop();
      return {towers:towers.length,height:lesson.y};
    }""")
    print("PASS towers, shards, wall vault and reproducible return",report)
    browser.close()
