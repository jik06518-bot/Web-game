"""Use keyboard and compact touch inputs to retry and clear all four lessons."""
import os,shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

out=Path(os.getenv("SHOT_DIR","/tmp/astral/practice"))
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which("chromium"),args=['--no-sandbox','--enable-unsafe-swiftshader'])
    for touch in (True,False):
        p=browser.new_page(viewport={"width":800 if touch else 1280,"height":420 if touch else 720},has_touch=touch,is_mobile=touch)
        errors=[]
        p.on("pageerror",lambda e:errors.append(str(e)))
        p.on("console",lambda m:errors.append(m.text[:300]) if m.type=="error" else None)
        p.goto(os.getenv("DEV_URL","http://localhost:5173/"))
        p.evaluate("""async ([fa,arena])=>{
          const {Game}=await import('/src/core/game.ts'),{cfg}=await import('/src/save/profile.ts');
          Object.assign(cfg,{quality:0,fa,arena,sound:false,character:0,gear:0,foe:1,lessons:0});
          document.documentElement.dir=fa?'rtl':'ltr';document.body.className='playing';
          const g=window.g=new Game(document.querySelector('#screen'),document.querySelector('#ui'),()=>{},()=>{});
          g.renderer.setAnimationLoop(null);
          await g.start(4);
          window.b=g.battle;window.coach=g.practice;
          window.tick=n=>{
            const render=g.renderer.render;g.renderer.render=()=>{};
            for(let i=0;i<n;i++)g.frame(g.last+1000/60+.001);
            g.renderer.render=render;
            return [coach.lesson,coach.result,b.tutorial,b.caught,b.counters,b.clashes,cfg.lessons];
          };
          tick(20);
        }""",[touch,int(os.getenv("ARENA", "0"))])
        def tick(n):return p.evaluate("tick",n)
        def action(k,n):
            if touch:p.locator('#hud [data-k="Key'+k+'"]').first.tap(timeout=3000)
            else:p.keyboard.press(k.lower())
            return tick(n)
        def shot(name):
            p.evaluate('g.renderer.render(g.scene,g.camera.cam)')
            p.screenshot(path=out/(name+('-fa' if touch else '-en')+'.jpg'),quality=92,animations="disabled")
        # A miss must never complete the air follow-up just from an input.
        row=action('K',27)
        assert row[2]==1,row
        p.evaluate("b.enemy.inv=1.0")
        row=action('J',25)
        assert row[2]!=2,row
        action("U",4)
        action("K",27)
        row=action("J",32)
        assert row[2]==2,row
        row=action("K",54)
        assert row[1]=="clear" and row[-1]==1,row
        row=action("Y",139)
        assert row[0]==1 and row[1]=="miss",row
        row=tick(70)
        assert row[1]=="",row
        action("U",94)
        shot('catch')
        row=action("V",19)
        assert row[3]==1,row
        row=action("J",48)
        assert row[4]==1 and row[1]=="clear" and row[-1]==3,row
        shot("counter")
        action("Y",18)
        # A weak charge cannot win by reusing the previous charge or spare energy.
        p.evaluate("b.power=1.6")
        tick(60)
        p.keyboard.down('e');tick(43);p.keyboard.up("e")
        row=tick(34)
        assert row[5]==0 and row[-1]==3 and row[1]=="miss",row
        action("U",6)
        if touch:
            r=p.locator('[data-k="KeyE"]').bounding_box()
            cdp=p.context.new_cdp_session(p)
            cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':r['x']+r['width']/2,'y':r['y']+r['height']/2}]})
        else:p.keyboard.down('e')
        tick(98)
        shot("beam")
        if touch:cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
        else:p.keyboard.up("e")
        row=tick(39)
        assert row[1]=="clear" and row[5:]==[1,7],row
        assert p.evaluate("JSON.parse(localStorage['astral-break-v1']).lessons")==7
        row=action("Y",15)
        assert row[0]==3 and row[-1]==7,row
        action("J",19)
        action("J",14)
        heavy=p.locator('[data-k="KeyK"].primed')
        assert heavy.count()==1
        if touch:
            assert heavy.is_visible()
            assert heavy.locator("small").text_content()=="نهایی"
        assert p.locator('#link').is_visible()
        shot("finisher-ready")
        row=action("K",15)
        shot("finisher-hit")
        row=tick(18)
        assert row[1]=="clear" and row[-1]==15,row
        assert p.evaluate("JSON.parse(localStorage['astral-break-v1']).lessons")==15
        assert not p.locator('#link').is_visible()
        row=action("Y",3)
        assert row[0]==0 and row[-1]==15,row
        p.keyboard.press("g");tick(4);assert p.evaluate('g.spar')
        row=action("U",2)
        assert not p.evaluate('g.spar') and row[1]=="" and row[5]==0,row
        assert not errors,errors
        print("PASS failed attempts, reset, combo, catch, clash, finishers and persistence","touch fa" if touch else "keyboard en",flush=True)
        p.close()
    browser.close()
