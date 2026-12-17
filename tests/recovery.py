"""Simulate partial downloads, a blocked fighter, saved selections and genuine GL failure."""
from playwright.sync_api import sync_playwright
import json, os, shutil
url=os.getenv("GAME_URL","http://localhost:4210/play.html")
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which("chromium"),args=['--no-sandbox','--enable-unsafe-swiftshader'])
    errors=[]
    def create(**patch):
        p=browser.new_page(service_workers='block',viewport={"width":800,"height":420},is_mobile=True,has_touch=True)
        p.set_default_timeout(37000)
        p.on("pageerror",lambda e: errors.append(str(e)))
        data=dict(quality=0,sound=False,fa=True,chapter=1,lessons=13,character=0,job=0,gear=0)
        data.update(patch)
        p.add_init_script('localStorage["astral-break-v1"]??='+json.dumps(json.dumps(data)))
        return p
    def hit(a):
        p.locator('[data-a="'+a+'"]:visible').first.tap()
    def selected(i):
        p.locator('[data-a="model-'+str(i)+'"][aria-pressed=true]:visible').wait_for()
    def failure():
        p.locator('[data-a=retry-load]').wait_for()
        assert 'WebGL' not in p.locator('article p').inner_text()
    p=create()
    attempts=[]
    def broken(route):
        attempts.append(route.request.url)
        route.fulfill(status=503,body="temporary failure")
    p.route("**/mage.glb",broken)
    p.goto(url)
    hit('characters');selected(0)
    hit('model-3');failure()
    assert len(attempts)==2 and 'مدل مبارز' in p.locator('article p').inner_text()
    hit('back');selected(0)
    hit('select')
    assert p.evaluate("JSON.parse(localStorage['astral-break-v1']).character")==0
    hit('characters');selected(0)
    hit('model-3');failure()
    p.unroute('**/mage.glb')
    hit('retry-load');selected(3)
    p.route("**/knight.glb",lambda r:r.fulfill(status=200,body='partial GLB'),times=1)
    hit('model-6');selected(6)
    hit("select")
    assert p.evaluate("JSON.parse(localStorage['astral-break-v1']).chapter")==1
    print("PASS model failure rollback, explicit retry, truncated model auto-retry",flush=True)
    p.close()

    p=create(character=3,gear=4,job=1)
    p.route('**/mage.glb',broken)
    p.goto(url)
    hit('characters');failure()
    hit('choose-model')
    p.locator('#modal [data-a="model-1"]').tap()
    selected(1);hit('select')
    p.reload();hit('characters');selected(1)
    assert p.evaluate("JSON.parse(localStorage['astral-break-v1']).lessons")==13
    print("PASS switch away from a broken saved model, reload and preserve progress",flush=True)
    p.close()

    p=create(character=999,job=-2,quality=99,gear=17)
    p.add_init_script("""const real=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(k,opts){
      return k==='webgl2'&&opts?.antialias ? null : real.apply(this,arguments)
    }""")
    p.goto(url)
    hit('characters');selected(0)
    assert p.evaluate("!!document.querySelector('#screen').getContext('webgl2')")
    p.close()
    p=create()
    p.add_init_script("""const real=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(k){return k==='webgl2'?null:real.apply(this,arguments)}""")
    p.goto(url)
    hit("characters")
    p.locator('[data-a=retry-load]').wait_for()
    assert "WebGL 2" in p.locator("article p").inner_text()
    assert not errors,errors[:2]
    print("PASS invalid saved selection, no-MSAA fallback, real WebGL error")
    browser.close()
