"""Play a lesson, jump, collide, fly and switch between districts on real Rapier."""
import os, shutil
from playwright.sync_api import sync_playwright
from combat_scene import setup

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"), args=['--no-sandbox','--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={"width":960,"height":540})
    errors, downloads = [], []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text[:330]) if m.type == "error" else None)
    page.on("request", lambda r: downloads.append(r.url) if r.url.endswith("/assets/frost.bin") else None)
    page.goto(os.getenv("DEV_URL","http://localhost:5173/"))
    setup(page)
    page.evaluate("""async()=>{
      const {cfg}=await import('/src/save/profile.ts');
      const {solids, floor, occluded, blocked, mapIsBay}=await import('/src/physics/map.ts');
      actor(0);
      cfg.arena=3;cfg.foe=1;cfg.fa=true;
      await g.start(4);advance(20);
      check(g.area===3&&g.hud.winter&&g.physics&&!mapIsBay(),'wrong world');
      check(solids.length===13 && g.scene.getObjectByName("Rocca dell'Airone"),'missing source geometry');
      check(g.p.ground&&g.battle.enemy.ground&&Math.abs(g.p.p.y-2)<.03,'spawn');
      const press=(key,n)=>{g.input.press(key);advance(1);g.input.down.clear();advance(n-1)};
      for(let j=0;j<3;j++)press('KeyY',15);
      press('KeyJ',19);press('KeyJ',14);press('KeyK',33);
      check(g.practice.result==='clear' && g.battle.finishers===1,'finisher on raised floor');
      await g.start(8);advance(12);
      const p=g.p;
      press('Space',16);
      check(p.p.y>3 && !p.ground,'jump');
      advance(58);
      check(p.ground && Math.abs(p.p.y-2)<.03,'landing');
      press('KeyF',2);g.input.press('Space');advance(22);g.input.down.clear();
      check(p.flight && p.p.y>5,'flight');
      press('KeyF',1);advance(70);
      check(p.ground && !p.flight,'return from flight');

      // Along the normal of the small 45-degree deck, the axis-aligned
      // rectangle would already report a collision at six metres.
      const o=solids.find(o=>o.x===35);
      const n=p.p.clone().set(Math.cos(o.yaw),0,-Math.sin(o.yaw));
      const q=p.p.clone().set(o.x,0,o.z);
      p.p.copy(q).addScaledVector(n,6.5);
      check(!blocked(p.p) && !occluded(p.p),'false collision outside rotated edge');
      const inside=q.clone().addScaledVector(n,5.3);
      check(blocked(inside)&&occluded(inside)&&floor(inside.x,inside.z)===o.y,'missed edge');
      for(let i=0;i<45;i++){
        p.v.copy(n).multiplyScalar(-7);
        g.physics.step(p,1/60);
      }
      const clearance=p.p.clone().sub(q).dot(n)-o.w;
      check(clearance>.27&&clearance<.34,'capsule gap '+clearance);
      p.p.copy(q).addScaledVector(n,4.7);p.p.y=o.y+3;p.v.setScalar(0);
      for(let i=0;i<65;i++)g.physics.step(p,1/60);
      check(p.ground&&Math.abs(p.p.y-o.y)<.03,'landing on rotated piece');
      g.renderer.render(g.scene,g.camera.cam);
      check(!performance.getEntriesByType('resource').some(r=>/\\/(fleet.glb|verona.bin)$/.test(r.name)),'unneeded car assets');
      await g.start(1);advance(5);
      check(mapIsBay() && g.area===0 && !g.hud.winter && !g.physics && g.shards.length===5,'leaked into Bay');
      await g.start(10);advance(8);
      check(!g.hud.winter && !!g.physics && !mapIsBay(),'city reload');
      await g.start(3);advance(8);
      check(g.hud.winter && g.area===3 && solids.length===13 && g.p.ground,'duel re-entry');
    }""")
    assert len(downloads) == 1, downloads
    assert not errors, errors
    print("PASS 13 pieces, Rapier edge and landing, flight, J J K, Bay, Clock City, duel, one map request")
    browser.close()
