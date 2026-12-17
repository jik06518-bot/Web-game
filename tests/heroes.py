"""Exercise the ten real X inputs in sandbox, then both showroom demos on each rig."""
import os,shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
base=os.getenv("DEV_URL","http://localhost:5173/")
out=Path(os.getenv("SHOT_DIR","/tmp/astral/signatures"))
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which("chromium"),args=['--no-sandbox','--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={"width":800,"height":420},has_touch=True,is_mobile=True)
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.on("console",lambda m:errors.append(m.text[:550]) if m.type=="error" else None)
    page.goto(base)
    page.evaluate("""async()=>{
      const {Game}=await import('/src/core/game.ts'),{cfg}=await import('/src/save/profile.ts');
      const {defaultJobs}=await import('/src/config/catalog.ts'),{startGear}=await import('/src/config/kit.ts');
      const {center}=await import('/src/combat/battle.ts');
      const {fightersReady}=await import('/src/characters/fighter.ts');
      const {skill,gearName}=await import('/src/config/skills.ts');
      Object.assign(cfg,{quality:0,sound:false,infinite:false,arena:0,difficulty:1,fa:true});
      await fightersReady(...defaultJobs.keys());
      document.body.className='playing';
      const g=window.g=new Game(document.querySelector('#screen'),document.querySelector('#ui'),()=>{},()=>{});
      g.renderer.setAnimationLoop(null);
      window.tick=n=>{for(let i=0;i<n;i++)g.step(1/60)};
      window.tap=k=>{g.input.press('Key'+k);tick(1);g.input.down.clear()};
      window.check=(ok,why)=>{if(!ok)throw Error(cfg.character+' '+why)};
      window.actor=(character,job=defaultJobs[character])=>{
        Object.assign(cfg,{character,job,gear:startGear[job],foe:6});
      };
      window.begin=async(id,job,distance=2.3,foe=6)=>{
        actor(id,job);cfg.foe=foe;
        await g.start(8);
        const b=window.b=g.battle,p=window.p=g.p,e=window.e=b.enemy;
        check(!b.unlimited,'resources must be finite');
        e.hp=e.max=2000;
        p.hp=35;p.energy=18;p.meter=100;p.stamina=35;
        p.p.z-=6;
        e.p.copy(p.p);e.p.z-=distance;
        p.face(e.p);e.face(p.p);
        check(!b.shots.length&&!p.special&&!e.stasis&&!e.seal,'effect survived reset');
        return b;
      };
      window.until=(fn,limit=110)=>{for(let i=0;i<limit&&!fn();i++)tick(1);check(fn(),'timeout '+fn)};
      window.incoming=()=>b.shots.push({owner:e,life:1.4,gear:0,pos:center(p),v:p.v.clone().setScalar(0)});
      window.advance=n=>{
        const render=g.renderer.render;g.renderer.render=()=>{};
        try{for(let i=0;i<n;i++)g.frame(g.last+1000/60+.001)}finally{g.renderer.render=render}
      };
      for(const fa of [true,false]){
        cfg.fa=fa;
        const skills=new Set(),tools=new Set();
        for(const [id,job] of defaultJobs.entries()){
          skills.add(skill(id,job)[0]);tools.add(gearName(id,job,startGear[job]));
        }
        check(skills.size===10&&tools.size===10,'duplicate native label');
      }
    }""")
    results=page.evaluate("""async()=>{
      const results=[];
      for(let id=0;id<10;id++){
        await begin(id,undefined,id===0?8:2.3);
        if(id===8)p.blink=p.dash=1.6;
        if(id===7)e.setForm(2);
        if(id===6){e.guard=true;e.blockTime=1;e.act('block',2)}
        const origin=p.p.clone(),base=p.hp;
        tap('X');check(p.action==='burst'&&p.meter===0,'X was not consumed once');
        until(()=>p.special>0);
        check(b.stats.hits===1,'native cast missed or duplicated');
        if(id===0)check(p.p.distanceTo(origin)>5,'short rush');
        if(id===1||id===8)check(p.p.z<e.p.z,'no phase step');
        if(id===2)check(b.chaseWindow>0&&e.v.y>10,'no follow up');
        if(id===3)check(p.energy===100&&p.hp-base===37,'star garden');
        if(id===4){
          incoming();until(()=>b.shots[0]?.owner===p);
          check(p.hp===base,'mirror damage');
          until(()=>!b.shots.length);
          check(b.stats.hits===2,'did not return bolt');
        }
        if(id===5)check(e.v.y>14&&!e.flight,'fault line');
        if(id===6)check(!e.stamina&&p.stamina===100&&e.stun>.8,'guard not broken');
        if(id===7)check(e.seal>=2.9&&!e.form&&!e.energy,'seal missing');
        if(id===8)check(!p.blink&&!p.dash&&p.stamina===100,'tailwind refresh');
        if(id===9){
          const frozen=e.p.clone();tick(44);
          check(e.stasis>.6 && e.p.distanceTo(frozen)<.001,'stasis moved');
        }
        tick(315);
        check(b.stats.hits===(id===1?3:id===4?2:1)&&b.stats.attempts===1,'repeated or dropped hit');
        check(!(p.special||e.seal||e.stasis||b.shots.length),'status did not expire');
        results.push([id,b.stats.hits,Math.round(e.max-e.hp)]);
      }
      await begin(9,undefined,24);tap('X');tick(43);
      check(!b.stats.hits&&!e.stasis,'out-of-range cast induced stasis');
      await begin(7,0);tap('X');tick(42);
      check(!p.special&&!e.seal&&b.stats.hits===1,'class change kept native effect');
      await begin(1);e.inv=2;tap('X');tick(110);
      check(!b.stats.hits&&!b.echoes,'echo through invulnerability');
      await begin(4,undefined,2.3,4);p.special=3;e.special=3;
      incoming();tick(25);
      check(!b.shots.length&&!b.stats.hits&&p.hp===35,'two mirror lock');
      return results;
    }""")
    print("PASS native powers [id, hits, damage]",results,flush=True)
    for i in range(10):
        page.evaluate("""async id=>{
          actor(id);document.body.className='showroom';
          document.querySelector('#ui').replaceChildren();
          await g.preview();const a=g.p;
          check(g.effects.root.parent===g.studio,'studio parent');
          g.demonstrate();advance(Math.ceil(a.wind*60)+2);
          check(a.action==='burst'&&!a.strike&&g.effects.root.children.some(x=>x.visible),'no preview effect');
          g.renderer.render(g.studio,g.studio.camera);
          window.headFits=()=>{
            const joint=a.avatar?.joint?.J_Bip_C_Head;
            if(!joint)return;
            const y=joint.getWorldPosition(a.p.clone());
            y.y+=.23;
            check(y.project(g.studio.camera).y<.94,'head outside frame');
          };
          headFits();
        }""",i)
        if os.getenv("CAPTURE"):page.screenshot(path=out/f"hero-{i}.jpg",quality=94)
        page.evaluate("""()=>{
          const a=g.p;
          advance(118);
          check(!g.display&&!a.busy&&a.p.y===0&&a.ground,'cast did not end');
          g.demonstrate(true);advance(43);g.studio.camera.updateMatrixWorld();headFits();check(a.p.y>.42&&!a.ground,'no aerial preview');
          g.demonstrate();g.demonstrate(true);advance(124);
          check(!g.display&&!a.busy&&a.p.y===0&&a.ground,'interrupted aerial did not land');
        }""")
    page.evaluate("""async()=>{
      await begin(0);check(g.effects.root.parent===g.scene&&!g.display,'demo leaked');
      g.stop();
    }""")
    assert not errors,errors
    print("PASS ten special and ten interruptible aerial previews")
    browser.close()
