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
    const models=new Set();
    for(const mode of [1,10,11]){
      await start(mode);
      const car=g.garage.cars[0];g.p.p.copy(car.position).x-=1.5;
      models.add(car.name);const z=car.position.z;
      step("G");check(g.garage.active,'enter');
      g.input.move.set(0,-1);step('',35);
      check(car.position.z<z-2,'move car');
      check(car.motion.x>2,'wheel travel');
      g.input.move.set(.7,0);g.input.down.add('Space');step('',8);
      check(car.motion.z===1&&car.motion.y<-.1&&g.garage.speed<5,'brakes and front axle');
      g.input.move.set(0,0);step('G');check(g.p.root.visible&&!g.garage.active,'exit');
      const npc=g.residents.people.get(0);
      g.p.p.copy(npc.p).z+=2;step('Q');check(g.battle.enemy?.id===npc.id,'duel');
      g.battle.enemy.dead=true;step('',70);
      check(!g.battle.enemy&&g.p.hp===g.p.max,'duel return');
    }
    check(models.size===3,'district-specific cars');
    await start(10);
    g.p.p.copy(g.trial.target);step("G");
    check(g.trial.stage==='climb','accepted rooftop trial');
    g.p.p.set(10,0,2);g.input.move.set(0,-1);g.input.down.add('ShiftLeft');
    g.camera.yaw=-Math.PI/2;g.camera.travelYaw=-Math.PI/2;
    for(let i=0;i<200 && g.trial.stage==='climb';i++){
      g.input.down.add('ShiftLeft');step('');
    }
    g.input.move.set(0,0);
    check(g.trial.stage==='return','climbed and landed on roof '+g.p.p.toArray());
    g.p.p.copy(g.trial.target);g.p.v.setScalar(0);step('');
    check(g.trial.stage==='combo'&&g.battle.enemy,'training partner spawned');
    g.p.p.z-=1;
    let hits=0, clock=0;
    for(let i=0;i<180&&g.trial.stage==='combo';i++){
      if(hits!==g.battle.stats.hits){hits=g.battle.stats.hits;clock=0}
      const key=i===0?'K':hits===1&&clock===12?'J':hits===2&&clock===11?'K':'';
      step(key);clock++;
    }
    check(g.trial.stage==='complete'&&!g.battle.enemy,'roof trial combo hits '+g.battle.stats.hits);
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
    const {gates}=await import('/src/world/gates.ts');
    const cross=async (to)=>{
      const gate=gates[g.mode].find(x=>x.to===to);
      g.p.p.copy(gate.position);
      g.p.v.setScalar(0);
      step('G');
      for(let i=0;i<200 && g.mode!==to;i++) await new Promise(resolve=>setTimeout(resolve,10));
      check(g.mode===to,'gate arrival '+to+' from '+g.mode);
      check(g.p.p.distanceTo(gates[to].find(x=>x.to!==to).position)>3.2,'outside exit trigger');
    };
    await cross(10);await cross(11);await cross(10);await cross(1);
    const origin=g.region, player=g.p, startDistrict=g.start.bind(g);
    g.start=async()=>{throw new Error('test destination failure')};
    check(!await g.travel(10)&&g.region===origin&&g.p===player&&g.active,'failed gate retains origin');
    g.start=startDistrict;
    g.stop();return victory;
    }""")
    assert len(set(report))==2
    print('PASS travel, driving, civilian duels, checkpoint order, bell reset and endings',report)
    browser.close()
