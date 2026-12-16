"""Street guide with real keyboard/pointer events, profile persistence, and a live city."""
import os
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

out = Path(os.getenv("SHOT_DIR", "/tmp/astral/navigation"))
out.mkdir(parents=True, exist_ok=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"),
                                 args=["--no-sandbox", "--enable-unsafe-swiftshader"])
    for fa in [True, False]:
        mobile = fa
        page = browser.new_page(viewport=dict(width=800 if fa else 1280, height=420 if fa else 720),
                                is_mobile=mobile, has_touch=mobile)
        page.set_default_timeout(30000)
        problems = []
        page.on("pageerror", lambda e: problems.append(str(e)))
        page.goto(os.getenv("DEV_URL", "http://localhost:5173/"))
        page.evaluate("""async fa=>{
          const {Game}=await import('/src/core/game.ts'),{cfg}=await import('/src/save/profile.ts');
          const {places}=await import('/src/world/layout.ts');
          Object.assign(cfg,{quality:0,sound:false,fa,gear:0,stamps:0});
          document.documentElement.dir=fa?'rtl':'ltr';
          document.body.className='playing';
          const ui=document.querySelector('#ui');ui.replaceChildren();
          const g=window.g=new Game(document.querySelector('#screen'),ui,()=>{},()=>{});
          g.renderer.setAnimationLoop(null);
          await g.start(10);
          Object.assign(window,{places,cfg,guide:g.hud.guide});
          window.tick=(n=1,render=false)=>{
            const raster=g.renderer.render;
            try{
              for(let i=0;i<n;i++){
                g.renderer.render=render&&i===n-1?raster:()=>{};
                g.frame(g.last+1000/60+.001);
              }
            }finally{g.renderer.render=raster;}
          };
          tick(170,true);
        }""", fa)
        def click(selector):
            button=page.locator(selector)
            button.tap() if mobile else button.click()

        def key(code):
            page.keyboard.press(code)
            page.evaluate("tick()")

        def shot(name):
            page.screenshot(path=out/(name+("-fa" if fa else "-en")+".jpg"),quality=96,animations="disabled")

        def verify_layout():
            assert page.evaluate("""()=>{
              const paper=document.querySelector('.cityPaper').getBoundingClientRect();
              const canvas=document.querySelector('.cityPaper canvas');
              if(paper.width<200||canvas.width<900)return false;
              return [...document.querySelectorAll('#atlas button:not([hidden])')].every(b=>{
                const r=b.getBoundingClientRect();
                return r.left>=0 &&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&
                  r.width>15&&r.height>15&&b.scrollWidth<=b.clientWidth+3;
              })
            }"""), page.evaluate("""()=>[...document.querySelectorAll('#atlas button:not([hidden])')].map(b=>[b.textContent,b.scrollWidth,b.clientWidth,b.getBoundingClientRect().bottom])""")
        signals=[]
        if fa:
            click("#map")
        else:
            page.keyboard.press("m")
            signals=page.evaluate("""()=>{
                const result=[g.input.queue.get('KeyM')-performance.now(),g.input.active,guide.open,g.hud.wheel];
                tick();
                return result.concat(guide.open);
            }""")
        assert page.is_visible("#atlas"), signals if not fa else "tap"
        t0=page.evaluate("g.time")
        key("7")
        assert page.evaluate("guide.preview===6 && g.p.gear===0 && !g.hud.wheel")
        page.evaluate("tick(19)")
        assert page.evaluate("g.time")==t0
        shot("map")
        verify_layout()
        if fa:
            page.set_viewport_size(dict(width=640,height=320))
            shot("small")
            verify_layout()
            page.set_viewport_size(dict(width=800,height=420))
        if fa:
            click("#chartGo")
        else:
            key("Enter")
        page.evaluate("tick(10,true)")
        assert page.evaluate("""!guide.open && guide.selected===6 && guide.path.length>=3 &&
          guide.label && !g.hud.get('waypoint').hidden && g.hud.get('objective').textContent.includes(guide.label)""")
        shot("route")
        click("#map")
        click(".cityPaper [data-place='5']")
        assert page.evaluate("guide.preview===5")
        key("Escape")
        assert page.evaluate("g.active && !guide.open && guide.selected===6")
        click("#map")
        click("#chartClear")
        assert page.evaluate("guide.selected===-1 && !guide.open")
        for i in [4,5,6,7]:
            click("#map")
            click("#chartList [data-place='%d']"%i)
            click("#chartGo")
            page.evaluate("""i=>{
              const p=places[i];g.p.p.set(p.x,.012,p.z);g.p.v.setScalar(0);tick(5);
            }""",i)
            assert page.evaluate("guide.selected===-1 && !guide.path.length")
        assert page.evaluate("cfg.stamps===15 && JSON.parse(localStorage.getItem('astral-break-v1')).stamps===15")
        click("#map")
        click("#chartList [data-place='4']")
        assert page.is_visible("#chartFast")
        shot("stamps")
        verify_layout()
        click("#chartFast")
        assert page.evaluate("!guide.open && Math.abs(g.p.p.x+96)<.05 && g.p.p.z===8")
        page.evaluate("""()=>{
          const car=g.garage.cars[0];g.p.p.copy(car.position).x-=1.5;g.input.press('KeyG');tick(2);
        }""")
        assert page.evaluate("!!g.garage.active")
        click("#map")
        assert page.is_hidden("#chartFast")
        click("#chartList [data-place='6']")
        click("#chartGo")
        page.evaluate("tick(3)")
        assert page.evaluate("!!g.garage.active && guide.selected===6 && guide.path.length>0")
        page.evaluate("g.stop()")
        page.reload()
        assert page.evaluate("async()=> (await import('/src/save/profile.ts')).cfg.stamps===15")
        assert not problems, problems
        print("PASS map, stop choice, pause, driving, fast travel and reload", "fa" if fa else "en",flush=True)
        page.close()
    browser.close()
