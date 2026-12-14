"""Profile a cold menu and a stationary plaza using the production build."""
import json, os, shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"), args=['--no-sandbox','--enable-unsafe-swiftshader'])
    desktop = os.getenv("PROFILE_DEVICE") == "desktop"
    scenario = os.getenv("PROFILE_SCENARIO", "bay")
    frames = int(os.getenv("PROFILE_FRAMES", "36"))
    if frames < 2:
        raise ValueError("PROFILE_FRAMES must be at least two")
    page = browser.new_page(viewport=dict(width=1280,height=720) if desktop else
        dict(width=800,height=420),has_touch=not desktop,is_mobile=not desktop)
    page.set_default_timeout(120000)
    page.on('pageerror',lambda e: print(e))
    page.add_init_script("""{
      let calls=0;
      for(const key of ['drawElements','drawArrays','drawArraysInstanced','drawElementsInstanced']){
        const original=WebGL2RenderingContext.prototype[key];
        WebGL2RenderingContext.prototype[key]=function(...args){calls++;return original.apply(this,args)};
      }
      window.readCalls=()=>{const n=calls; calls=0; return n};
    }""")
    page.goto(os.getenv("GAME_URL","http://localhost:4210/"))
    page.locator('[data-a=settings]').first.click()
    page.locator('[data-key=quality]').select_option('0')
    page.locator('[data-a=back]').first.click()
    page.evaluate('window.started=performance.now()')
    if scenario == "duel":
        page.locator('[data-a=duel]').first.click()
        page.locator('[data-a=start]').first.click()
    elif scenario == "ward":
        page.locator('[data-a=modes]').first.click()
        page.locator('[data-a=mode10]').first.click()
        page.locator('[data-a=start]').first.click()
    else:
        page.locator('[data-a=roam]').first.click()
    page.locator('#vitals').wait_for()
    report=page.evaluate("""async(frames)=>{
      const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
      do{await frame()}while(!readCalls());
      const first=performance.now()-started;
      for(let i=0;i<6;i++)await frame();
      let previous=await frame();readCalls();
      const times=[],calls=[];
      while(times.length<frames){
        const now=await frame(),draw=readCalls();
        if(draw){times.push(now-previous);calls.push(draw);previous=now;}
      }
      const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
      return {firstDrawMs:first,fps:1000/mean(times),meanMs:mean(times),p95Ms:times.sort((a,b)=>a-b)[Math.ceil(frames*.95)-1],calls:mean(calls),jsHeap:performance.memory?.usedJSHeapSize}
    }""",frames)
    report['scenario']=scenario
    report['device']='desktop' if desktop else 'mobile'
    report['frames']=frames
    report['version']=os.getenv('PROFILE_VERSION') or json.load(open('package.json'))['version']
    report['buildBytes']=sum(p.stat().st_size for p in Path(os.getenv("PROFILE_DIST", "dist")).rglob("*") if p.is_file())
    print(json.dumps(report))
    browser.close()
