"""Serve only the standalone file. Verify it works without fetching additional files."""
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
import shutil,threading
from pathlib import Path
from playwright.sync_api import sync_playwright
payload=Path("release/Astral-Break.html").read_bytes()
errors=[]
class Single(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path=='/favicon.ico':
            self.send_response(204);self.end_headers();return
        if self.path!='/':
            errors.append(self.path);self.send_error(404);return
        self.send_response(200);self.send_header('Content-type','text/html; charset=utf-8')
        self.end_headers();self.wfile.write(payload)
with ThreadingHTTPServer(('127.0.0.1',0),Single) as http, sync_playwright() as pw:
    threading.Thread(target=http.serve_forever,daemon=True).start()
    b=pw.chromium.launch(executable_path=shutil.which("chromium"),args=['--no-sandbox','--enable-unsafe-swiftshader'])
    p=b.new_page(viewport={'width':720,'height':414},has_touch=True,is_mobile=True)
    p.on("requestfailed",lambda req: print("Failed",req.url[:180],req.failure,flush=True))
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.on('console',lambda msg:errors.append((msg.text,msg.location["url"][:100])) if msg.type=='error' else None)
    p.set_default_timeout(70000)
    p.goto('http://127.0.0.1:'+str(http.server_port)+'/')
    p.context.set_offline(True)
    def hit(a):
        p.locator('[data-a="'+a+'"]').first.tap()
    hit('characters')
    for i in [3,4,5,6,2,1,7,8,9,0]:
        hit('model-'+str(i))
        p.locator('[data-a="model-'+str(i)+'"][aria-pressed=true]').wait_for()
        p.evaluate("()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true))))")
    hit('model-6');hit('job-6');hit('wardrobe')
    for key in ['body-female','coat-2','hat-7']:
        hit('look-'+key)
        p.locator('[data-a="look-'+key+'"][aria-pressed=true]').wait_for()
    hit('look-save');hit('select')
    assert p.evaluate("JSON.parse(localStorage['astral-break-v1']).looks[6].body")=='female'
    hit('campaign')
    p.wait_for_function("document.querySelector('#name')?.textContent.includes('رکس')")
    p.locator('[data-k=KeyJ]').tap()
    p.locator('[data-k=pause]').tap()
    hit('home')
    hit('roam')
    p.wait_for_function("document.querySelector('#clock')?.textContent.length > 0 && !document.querySelector('.veil')")
    p.locator('[data-k=pause]').tap()
    hit('home')
    hit('modes');hit('mode4')
    p.locator('[data-key=arena]').select_option('3')
    hit('start')
    p.wait_for_function("document.querySelector('#lesson')?.textContent.includes('1/4') && !document.querySelector('.veil')")
    assert p.evaluate("JSON.parse(localStorage['astral-break-v1']).arena") == 3
    assert not errors,errors
    print('PASS portable offline, ten imported models Persian knight campaign, Verona and Frostwatch training')
    http.shutdown()
