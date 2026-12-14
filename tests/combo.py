"""Simulate the complete training chain with real fighters on the Vite server."""
import os,shutil
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which("chromium"),args=['--no-sandbox'])
    p=browser.new_page()
    p.goto(os.getenv("DEV_URL","http://localhost:5173/"))
    report=p.evaluate("""async()=>{
    const {Fighter,fightersReady}=await import('/src/characters/fighter.ts');
    const {Battle}=await import('/src/combat/battle.ts');
    const {Effects}=await import('/src/vfx/effects.ts');
    const {Follow}=await import('/src/camera/follow.ts');
    const {Controls}=await import('/src/input/controls.ts');
    const {pose}=await import('/src/animation/pose.ts');
    await fightersReady(0,1);
    const results=[];
    for(const delay of [6,12,23]){
      const p=new Fighter(0),e=new Fighter(1), keys=new Controls(document.querySelector('canvas'),()=>{});
      const fx=new Effects({add(){}}),cam=new Follow();
      const b=new Battle(p,4,keys,{say(){}},fx,cam);
      e.p.z=-2;e.think=9999;b.enemy=e;
      let hits=0,peak=0,clock=0;
      for(let f=0;f<145;f++){
        if(f===0)keys.press('KeyK');
        if(hits!==b.stats.hits){hits=b.stats.hits;clock=0}
        if(hits===1&&clock===delay)keys.press('KeyJ');
        if(hits===2&&clock===11)keys.press('KeyK');
        b.step(1/60);
        keys.down.clear();
        clock++;fx.tick(1/60);cam.update(p,e,1/60);pose(p,f/60,1/60);
        peak=Math.max(peak,p.p.y);
      }
      results.push({delay,hits,peak,lesson:b.tutorial,landed:e.ground});
    }
    return results;
    }""")
    print(report)
    assert all(r['hits']>=3 and r['lesson']==3 and r['landed'] and r['peak']>1.5 for r in report)
    browser.close()
