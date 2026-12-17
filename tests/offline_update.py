"""Supply a previous Pages archive via OLD_DIST. No external network required."""
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import os,json,threading,shutil
from playwright.sync_api import sync_playwright
active=Path(os.environ["OLD_DIST"])
current=Path("dist")
version=json.loads(Path("package.json").read_text())["version"]
assert all((path/'sw.js').is_file() for path in (active,current))
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=str(active),**kwargs)
    def log_message(self,*args):pass
with ThreadingHTTPServer(('127.0.0.1',0),Handler) as server,sync_playwright() as pw:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    url='http://127.0.0.1:'+str(server.server_port)+'/'
    browser=pw.chromium.launch(executable_path=shutil.which("chromium"),args=['--no-sandbox','--enable-unsafe-swiftshader'])
    old=browser.new_context().new_page()
    old.goto(url)
    old.wait_for_function('!!navigator.serviceWorker.controller')
    old_version=old.locator('footer small').inner_text().strip()
    old.evaluate("localStorage['astral-break-v1']=JSON.stringify({chapter:2,lessons:9,character:6,quality:0,sound:false})")
    keys=old.evaluate("caches.keys()")
    assert keys
    active=current
    # Leave the old tab open during installation and use the fresh URL.
    p=old.context.new_page()
    p.set_default_timeout(55000)
    p.goto(url+'play.html?v='+version)
    assert version in p.locator("footer small").inner_text()
    # Waiting for the old controller alone is insufficient during an update.
    for _ in range(250):
        if p.evaluate("""async previous=>{
            const reg=await navigator.serviceWorker.getRegistration();
            const cached=await caches.keys();
            return reg?.active?.state==='activated' && reg.active===navigator.serviceWorker.controller &&
               cached.length>0 && cached.every(k=>!previous.includes(k)) &&
               !!(await caches.match(new URL('play.html',location.href)));
        }""",keys):break
        p.wait_for_timeout(120)
    else: raise AssertionError('Previous worker is still active')
    p.context.set_offline(True)
    p.reload()
    assert version in p.locator("footer small").inner_text()
    old.reload()
    assert version in old.locator("footer small").inner_text()
    assert p.evaluate("JSON.parse(localStorage['astral-break-v1']).lessons===9")
    p.locator('[data-a=characters]').click()
    p.locator('[data-a=model-6][aria-pressed=true]').wait_for()
    print("PASS",old_version,"to",version,"with old tab open, offline reload of both entries, saved knight")
    browser.close()
    server.shutdown()
