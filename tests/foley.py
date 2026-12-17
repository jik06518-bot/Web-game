"""Listen for actual decoded Web Audio source starts and match them to the movement clock."""
import os,shutil,wave
from playwright.sync_api import sync_playwright
with wave.open('public/assets/foley.wav') as w:
    assert w.getnframes()==13*8820 and w.getframerate()==22050 and w.getnchannels()==1
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which("chromium"),args=['--no-sandbox','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required'])
    page=browser.new_page(viewport={"width":800,"height":420})
    requests=[]
    page.on('request',lambda r:requests.append(r.url) if 'foley.wav' in r.url else None)
    page.goto(os.getenv("DEV_URL","http://localhost:5173/"))
    report=page.evaluate("""async()=>{
      const {Game}=await import('/src/core/game.ts'),{cfg}=await import('/src/save/profile.ts');
      const {prepareFoley,audio}=await import('/src/audio/sound.ts');
      Object.assign(cfg,{quality:0,sound:true,character:0,foe:1,gear:0,arena:0});
      const events=[],real=AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start=function(...args){
        events.push(Math.round(args[1]/.4));return real.apply(this,args);
      };
      audio();await prepareFoley();
      const g=new Game(document.querySelector('#screen'),document.querySelector('#ui'),()=>{},()=>{});
      g.renderer.setAnimationLoop(null);
      g.renderer.render=()=>{};
      await g.start(1);
      const input=g.input;
      const run=n=>{for(let i=0;i<n;i++)g.frame(g.last+1000/60+.001)};
      const check=(test,why)=>{if(!test)throw Error(why+' '+events)};
      run(20);check(!events.length,'idle steps');
      input.stick.set(0,-.24);run(180);
      const count=events.length;
      check(count===6&&new Set(events).size===4,'step cadence');
      input.stick.set(0,0);run(90);check(events.length===count,'steps after stop');
      input.press('KeyF');input.stick.set(0,-.3);run(60);check(events.length===count,'steps in air');
      await g.start(4);input.press('KeyJ');input.down.clear();run(19);
      check(events.includes(10)&&events.some(i=>i===4||i===5),'swish or hit missing');
      const prev=events.length;cfg.sound=false;
      await g.start(1);input.stick.set(0,-.24);run(80);check(events.length===prev,'mute');
      g.stop();
      return events;
    }""")
    assert len(requests)==1,requests
    print('PASS one audio load. Six heel strikes, no steps while idle, flying or muted, swish and hit',report)
    browser.close()
