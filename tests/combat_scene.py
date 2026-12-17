"""Common deterministic browser arena. Public game inputs, one 60 Hz simulation tick at a time."""

def setup(page):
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
