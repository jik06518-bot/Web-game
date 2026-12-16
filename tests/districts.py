"""Travel under Rapier and drive the six bridge spans with the runtime vehicle footprint."""
import os
import shutil
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"),
                                 args=["--no-sandbox", "--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport=dict(width=800,height=420),has_touch=True,is_mobile=True)
    page.goto(os.getenv("DEV_URL","http://localhost:5173/"))
    report = page.evaluate("""async()=>{
      const {Game}=await import('/src/core/game.ts');
      const {cfg}=await import('/src/save/profile.ts');
      const {clockCity,bridges,places,avenues,forge}=await import('/src/world/layout.ts');
      cfg.quality=0;cfg.sound=false;
      const g=new Game(document.querySelector('#screen'),document.querySelector('#ui'),()=>{},()=>{});
      g.renderer.setAnimationLoop(null);
      const check=(test,msg)=>{if(!test)throw Error(msg)};
      await g.start(10);
      const p=g.p,car=g.garage.cars[0],problems=[];
      check(g.physics.limits.east===clockCity.east,'wrong territory');
      check(g.garage.cars.length>=7,'parked vehicles missing');
      const walk=(x,z,X,Z,fly=false)=>{
        p.p.set(x,fly?29:.02,z);p.flight=fly;
        p.wall=null;
        const orig=p.p.clone(),goal=p.p.clone().set(X,p.p.y,Z);
        // Walk towards the point with time for the capsule to clear pavement seams.
        for(let i=0;i<Math.ceil(goal.distanceTo(orig)*13)+10;i++){
          if(p.p.distanceTo(goal)<.18)break;
          p.v.copy(goal).sub(p.p);p.v.y=0;p.v.normalize().multiplyScalar(6);
          g.physics.step(p,1/60);
        }
        if(p.p.distanceTo(goal)>.20)problems.push(['walk',[x,z,X,Z],p.p.toArray().map(n=>n.toFixed(2))]);
      };
      for(const x of bridges){
        walk(x,-21,x,-42);
        car.position.set(x,0,-22);car.rotation.y=Math.PI;
        g.garage.active=car;g.garage.speed=0;
        g.input.move.set(0,-1);
        for(let j=0;j<90;j++)g.garage.drive(p,g.input,g.camera,1/60);
        check(car.position.z<-41,'driving '+x+' failed at '+car.position.z);
        g.garage.active=undefined;g.input.move.set(0,0);
      }
      for(const place of places)walk(place.x,place.z+1,place.x,place.z-1);
      for(const road of avenues)walk(...road);
      p.p.set(-96,0,8);p.flight=false;p.wall=null;
      for(const sign of [-1,1]){
        for(let n=0;n<460;n++){
          if(sign<0?p.p.x<-114:p.p.x>-102)break;
          p.v.set(3.9*sign,0,0);g.physics.step(p,1/60);
        }
        check(sign<0?p.p.x<-114&&p.p.y>1.3:p.p.x>-102&&p.p.y<.03,
          'tea house stairs '+sign+' '+p.p.toArray().join(','));
      }
      const voices=new Set();
      for(const [index,place] of places.slice(4).entries()){
        const id=(index+3)*3;
        p.p.set(place.x,0,place.z);p.v.setScalar(0);g.step(1/60);
        const host=g.residents.people.get(id);
        check(host,'no host at '+place.en);
        p.p.copy(host.p);p.p.x-=.87;p.energy=42;g.residents.talking=0;
        g.input.press('KeyG');g.step(1/60);g.input.down.clear();
        check(g.residents.talking>0&&p.energy>=99,'missing dialogue at '+place.en);
        voices.add(g.hud.get('notice').textContent);
        check(g.residents.people.size<=3,'distant rig retained at '+place.en);
      }
      check(voices.size===4,'dialogues must be local');
      walk(0,0,155,105,true);
      walk(0,0,-121,-100,true);
      check(!problems.length,JSON.stringify(problems));
      await g.start(11);check(g.physics.limits.east===forge.east,'bounds persisted after travel');
      await g.start(10);check(g.physics.limits.east===clockCity.east,'return trip');
      g.stop();
      return {bridgeCount:bridges.length,roads:avenues.length,area:(clockCity.east-clockCity.west)*(clockCity.south-clockCity.north)};
    }""")
    print("PASS walking, flying, bridge driving and return travel",report)
    browser.close()
