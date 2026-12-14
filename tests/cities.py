"""Integration with live GLBs and Rapier. Warp only between objectives, skip duel duration."""
from playwright.sync_api import sync_playwright
import os,shutil
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which("chromium"),args=['--no-sandbox','--enable-unsafe-swiftshader'])
    p=browser.new_page(viewport=dict(width=800,height=420),has_touch=True,is_mobile=True)
    p.goto(os.getenv("DEV_URL","http://localhost:5173/"))
    report=p.evaluate("""async()=>{
    const {Game}=await import('/src/core/game.ts'),{cfg}=await import('/src/save/profile.ts');
    cfg.quality=0;cfg.difficulty=0;
    const g=new Game(document.querySelector('#screen'),document.querySelector('#ui'),()=>{},()=>{});
    g.renderer.setAnimationLoop(null);
    const check=(test,msg)=>{if(!test)throw new Error(msg)}
    const step=(k,n=1)=>{
     if(k)g.input.press('Key'+k);
     for(let i=0;i<n;i++)g.step(1/60);
     g.input.down.clear()
    }
    const start=async mode=>{await g.start(mode);step('',2)};
    for(const mode of [1,10]){
      await start(mode);
      const car=g.garage.cars[0];g.p.p.copy(car.position).x-=1.5;
      const z=car.position.z;
      step("G");check(g.garage.active,'enter');
      g.input.move.set(0,-1);step('',35);
      check(car.position.z<z-2,'move car');
      g.input.move.set(0,0);step('G');check(g.p.root.visible&&!g.garage.active,'exit');
      const npc=g.residents.people.get(0);
      g.p.p.copy(npc.p).z+=2;step('Q');check(g.battle.enemy?.id===npc.id,'duel');
      g.battle.enemy.dead=true;step('',70);
      check(!g.battle.enemy&&g.p.hp===g.p.max,'duel return');
    }
    const victory=[];
    for(const ending of [0,1]){
     await start(9);
     const foes=[];
     for(let stage=0;stage<10;stage++){
       check(cfg.caseStep===stage,'checkpoint '+stage+' got '+cfg.caseStep);
       const indexes=stage===7?[1,2,0,1]:[stage===9?ending:0];
       for(const idx of indexes){
        g.p.p.copy(g.story.points[idx]);g.p.v.setScalar(0);step("G");
       }
       if(g.battle.enemy){
        foes.push(g.battle.enemy.id);
        g.battle.enemy.dead=true;step('',66);
       }
     }
     check(foes.join()==='4,3,5,6'&&g.ended,'story battles '+foes);
     victory.push(g.result.title)
    }
    await start(1);check(!g.ward&&!g.physics,'release');
    g.stop();return victory;
    }""")
    assert len(set(report))==2
    print('PASS travel, driving, civilian duels, checkpoint order, bell reset and endings',report)
    browser.close()
