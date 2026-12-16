"""Save matched WebGL frames on Vite. No scene hooks are installed in production."""
import os
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

out = Path(os.environ.get("SHOT_DIR", "/tmp/astral/visual"))
out.mkdir(exist_ok=True, parents=True)
errors = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"),
                                 args=["--no-sandbox", "--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width": 960, "height": 540}, has_touch=True, is_mobile=True)
    page.set_default_timeout(90000)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("requestfailed", lambda r: errors.append(r.url[:150]))
    page.on("console", lambda m: errors.append(m.text[:900]) if m.type == "error" else None)
    page.goto(os.getenv("DEV_URL", "http://localhost:5173/"))
    page.evaluate("""async ([quality,fa]) => {
      const {Game}=await import('/src/core/game.ts');
      const {cfg}=await import('/src/save/profile.ts');
      const {defaultJobs}=await import('/src/config/catalog.ts');
      const {startGear}=await import('/src/config/kit.ts');
      Object.assign(cfg,{quality,fa,sound:false,shake:0});
      document.documentElement.dir=fa?'rtl':'ltr';
      document.body.className='playing';
      const ui=document.querySelector('#ui');
      ui.replaceChildren();
      const g=window.game=new Game(document.querySelector('#screen'),ui,()=>{},()=>{});
      g.renderer.setAnimationLoop(null);
      // Advance the actual fixed-step game without rasterizing intermediate frames.
      window.advance=n=>{
        const render=g.renderer.render;
        g.renderer.render=()=>{};
        try { for(let i=0;i<n;i++)g.frame(g.last+1000/60+.001); }
        finally { g.renderer.render=render; }
      };
      window.actor=(character,foe=1)=>{
        const job=defaultJobs[character];
        Object.assign(cfg,{character,job,gear:startGear[job],foe});
      };
      window.capture=()=>{
        const info=g.renderer.info;
        g.frame(g.last+1000/60+.001);
        if(!info.render.calls || !info.render.triangles)throw Error('No geometry');
        return [info.render.calls,info.render.triangles];
      };
    }""", [int(os.getenv("QUALITY", "2")), os.getenv("LOCALE", "fa") == "fa"])

    def shot(label, script="", crop=False):
        counts = page.evaluate("async()=>{" + script + ";return capture()}")
        clip = dict(x=460, y=0, width=478, height=540) if crop else None
        page.screenshot(path=out / (label + ".jpg"), clip=clip, quality=96, animations="disabled")
        assert not errors, errors
        print(label, *counts, flush=True)

    if os.getenv("CATCH"):
        page.evaluate("""async()=>{
          const g=game;
          actor(0,1);await g.start(4);
          const p=g.p,b=g.battle,e=b.enemy;
          p.gear=e.gear=0;p.p.z=.925;e.p.z=-.925;p.face(e.p);e.face(p.p);
          advance(75);
          b.act(e,"left");advance(11);g.input.press("KeyV");g.input.down.clear();
          g.hud.get("hud").style.display="none";
        }""")
        for label,n in [("brace",0),("catch",4),("redirect",9),("release",12),("reply",9)]:
            data=page.evaluate("""([label,n])=>{
              const g=game,b=g.battle;
              if(label==="reply")g.input.press("KeyJ");
              advance(n);g.input.down.clear();
              const cam=g.camera.cam;
              cam.position.set(-4.3,1.9,1.6);cam.lookAt(.1,1.23,.15);
              g.renderer.render(g.scene,cam);
              return [!!b.catchPair,b.stats.hits,b.enemy.p.x,b.caught]
            }""",[label,n])
            page.screenshot(path=out/(label+".jpg"),quality=96,animations="disabled")
            assert data[0]==(label in ("catch","redirect")), (label,data)
            if label=="reply":
                assert data[1]==1 and abs(data[2])>.6 and data[3]==1, data
            print(label,data,flush=True)
            assert not errors,errors
    if os.getenv("ACTIONS"):
        # Captures use actual combat inputs/animations and a scene camera at a fixed
        # three-quarter angle. The enemy stays close for contact and retreats for beams.
        for label,idx,key,distance,frames in [
                ("launch",6,"K",2.5,14),("slash",6,"J",2.7,9),
                ("smash",5,"K",2.75,16),("guard",6,"V",3.1,18),
                ("charge",3,"E",7,83),("casting",3,"E",7,100),("heal",3,"X",4,23),
                ("royal",6,"X",6,22),("shock",5,"X",3.5,27),
                ("punch",0,"J",2.1,7),("dodge",4,"Z",6,3),("threat",1,"foe",3,6)]:
            if os.getenv("ONLY") and label not in os.getenv("ONLY").split(","):
                continue
            stats=page.evaluate("""async ([name,id,key,distance,frames])=>{
                const g=game;
                actor(id, id===6?3:6);
                await g.start(4);
                const p=g.p,b=g.battle,e=b.enemy;
                p.p.z=distance*.5;e.p.z=-distance*.5;
                p.face(e.p);e.face(p.p);
                advance(75);
                if(key==='foe')b.act(e,'launch');
                else {g.input.press('Key'+key)}
                advance(frames+1);
                if(name==='casting'){g.input.down.clear();advance(9)}
                const cam=g.camera.cam;
                cam.position.set(p.p.x+4+distance*.44,p.p.y*.24+2.25,1.3+distance*.29);
                cam.lookAt(p.p.x,1.19+p.p.y*.22,0);
                g.hud.get('hud').style.display='none';
                g.renderer.render(g.scene,cam);
                g.input.reset();
                return [p.action,e.action,b.stats.hits,g.effects.pool.filter(m=>m.visible).length,g.renderer.info.render.calls]
            }""",[label,idx,key,distance,frames])
            page.screenshot(path=out / (label+".jpg"),quality=96,animations="disabled")
            assert not errors,errors
            assert stats[3] <= 40, (label, stats)
            if label in ("guard","charge","threat"):
                assert stats[3] <= 5, (label, stats)
            if label in ("launch","slash","smash","casting","heal","royal","shock","punch"):
                assert stats[2] == 1, (label, stats)
            print(label,*stats,flush=True)

    if os.getenv("STEPS"):
        for i,vx,vz,yaw in [(0,0,7,1.21),(3,7,0,-.32),(5,0,-2,.94),(6,0,22,-1.2),(4,0,-7,.89)]:
            page.evaluate("""async id=>{
                actor(id);await game.preview();game.studio.full=true;game.studio.compose(id);
                const {pose}=await import('/src/animation/pose.ts');window.animateActor=pose;
            }""",i)
            for n in range(4):
                counts=page.evaluate("""([vx,vz,yaw,frames])=>{
                    const g=game,f=g.p;
                    f.root.rotation.y=yaw;
                    f.v.set(vx,0,vz).applyAxisAngle(f.p.clone().set(0,1,0),yaw);
                    for(let i=0;i<frames;i++){
                      f.p.addScaledVector(f.v,1/60);
                      g.time+=1/60;f.tick(1/60);animateActor(f,g.time,1/60);
                    }
                    g.studio.compose(f.id);
                    g.studio.camera.position.add(f.p);
                    g.renderer.render(g.studio,g.studio.camera);
                    return g.renderer.info.render.triangles;
                }""",[vx,vz,yaw,80 if n==0 else {0:7,3:5,4:7,5:12,6:4}[i]])
                assert counts and not errors,errors
                page.screenshot(path=out / ("step-%d-%d.jpg"%(i,n)),clip=dict(x=460,y=0,width=478,height=540),quality=96,animations="disabled")
    if not os.getenv("WORLD_ONLY"):
        for i in (3, 4, 5, 6):
            page.evaluate("""async id=>{
              actor(id);await game.preview();
              game.studio.full=true;game.studio.compose(id);capture()
            }""", i)
            shot(str(i)+"front", "game.studio.angle=-.32", True)
            shot(str(i)+"back", "game.studio.angle=2.68", True)
        for player, enemy in [(3, 6), (5, 4)]:
            shot("duel-"+str(player), f"actor({player},{enemy});await game.start(4);"
                 "game.p.p.z=1.25;game.battle.enemy.p.z=-1.25;advance(165)")
    for mode in map(int, filter(None, os.getenv("DISTRICTS", "1,10,11").split(","))):
        shot("arrival-"+str(mode), f"actor(0);await game.start({mode});advance(180)")
        shot("street-"+str(mode), """
          const g=game;
          g.p.p.set(0,0,game.mode===1?0:6);
          g.camera.yaw=g.mode===1?.32:0;g.camera.pitch=.07;
          g.camera.update(g.p,null,1);advance(30)
        """)
        if mode==1 and os.getenv("BAY"):
            for name,x,y,z,yaw,pitch,air in [
                ("boardwalk",-37,0,9,.39,-.06,False),("canopy",-27,0,-34,-.03,-.20,False),
                ("crossing",38,0,31,-1.7,-.01,False),("harbourside",-19,0,71,-1.85,.025,False),
                ("spire",2,10,-62,.27,-.03,False),("garden-sky",64,22,-9,.19,.053,False),
                ("skyline",-35,29,71,-.47,.38,True),("glide",31,18,4,.86,.27,True),
                ("temple",66,25,-2,.082,.01,True),("sun",3,0,9,.04,-.04,False),
                ("cove",2,5,-18,.32,.11,True),("ferry",18,0,84,-2.68,-.103,False),("islands",4,9,83,-2.54,.12,True),
            ]:
                if os.getenv("ONLY") and name not in os.getenv("ONLY").split(","):
                    continue
                shot(name, f"""
                  const g=game;g.p.flight={str(air).lower()};g.p.ground=!g.p.flight;
                  g.p.p.set({x},{y},{z});g.p.v.setScalar(0);g.p.root.rotation.y={yaw}+Math.PI;
                  g.camera.yaw={yaw};g.camera.pitch={pitch};g.camera.update(g.p,null,1);
                  g.camera.manual=3;advance(15)
                """)
            page.evaluate("game.p.flight=false")
        if mode==10 and os.getenv("TOUR"):
            for name,x,z,yaw,pitch in [
                ("canal",2.2,-30,1.91,.16),("bookshop",2.2,14,-1.18,.13),
                ("station",-36,-7,1.03,.095),("bell",-3,-36,0,.06),
            ]:
                shot(name, f"""
                  const g=game;g.p.p.set({x},0,{z});g.p.v.setScalar(0);
                  g.camera.yaw={yaw};g.camera.pitch={pitch};g.camera.update(g.p,null,1);
                  g.camera.manual=3;advance(9);
                """)
        if mode==10 and os.getenv("EXPLORE"):
            for name,x,z,yaw,pitch in [
                ("quay",130,-9,-1.571,.015), ("lighthouse",145,2,-.77,.018),
                ("tea",-96,8,1.571,.04),("garden",-103,9,1.4,.02),
                ("flats",93,58,-1.92,.025),("orchard",-96,37,2.52,.07),
                ("south",47,96,-1.28,.07), ("east",135,18,1.16,.14),
                ("stars",86,-74,-1.571,-.152),("stars-roof",86,-57,-1.02,-.134),
                ("festival",-10,84,-1.571,-.17),("midway",11,72,-2.62,-.09), ("lights",6,78,-1.84,-.077),
            ]:
                if os.getenv("ONLY") and name not in os.getenv("ONLY").split(","):
                    continue
                shot(name, f"""
                  const g=game;g.p.p.set({x},0,{z});g.p.v.setScalar(0);g.p.root.rotation.y={yaw}+Math.PI;
                  g.camera.yaw={yaw};g.camera.pitch={pitch};g.camera.update(g.p,null,1);
                  g.camera.manual=3;advance(24);
                """)
        if mode==10 and os.getenv("AERIAL"):
            for name,x,y,z,yaw,pitch in [
                ("telescope",86,11,-56,-1.05,.14),("carousel",-9,12,82,-1.57,.05),
                ("tea-hill",-95,8,14,1.25,.25),("marina",126,8,-1,-1.2,.22),
                ("city",7,31,76,.09,.41),("coast",137,37,97,.68,.43),
                ("west",-109,32,89,-.58,.44),("north",41,39,-92,-2.62,.49)
            ]:
                if os.getenv("ONLY") and name not in os.getenv("ONLY").split(","):
                    continue
                shot(name, f"""
                  const g=game;g.p.flight=true;g.p.ground=false;
                  g.p.p.set({x},{y},{z});g.p.v.setScalar(0);g.p.root.rotation.y={yaw}+Math.PI;
                  g.camera.yaw={yaw};g.camera.pitch={pitch};g.camera.update(g.p,null,1);
                  g.camera.manual=3;advance(15)
                """)
            page.evaluate("game.p.flight=false")
        shot("drive-"+str(mode), """
          const g=game,car=g.garage.cars[0];
          g.p.p.copy(car.position);g.p.p.x-=1.5;
          g.input.press('KeyG');advance(2);g.input.down.clear();
          if(!g.garage.active)throw Error('Missed car');
          g.camera.yaw=.86;g.camera.manual=3;g.camera.pitch=.22;
          advance(50)
        """)
    if os.getenv("ARENAS"):
        for i in range(3):
            shot("arena-"+str(i),f"""
              const {{cfg}}=await import('/src/save/profile.ts');
              actor({[3,4,6][i]},{[6,5,3][i]});cfg.arena={i};cfg.dusk=true;
              const g=game;await g.start(8);advance(100);
              g.camera.locked=false;g.camera.yaw=.09;g.camera.pitch=.013;
              g.camera.manual=5;advance(25)
            """)
    page.evaluate("game.stop()")
    assert not errors, errors
    browser.close()
