"""Look for touch targets obscured by the footer or toolbar."""
from playwright.sync_api import sync_playwright
import os,shutil
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which("chromium"),args=['--no-sandbox'])
    p=b.new_page(is_mobile=True,has_touch=True)
    p.goto(os.getenv("DEV_URL","http://localhost:5173/"))
    for lang in ['fa','en']:
        if lang=='en':
            p.locator('[data-a=lang]').tap()
        p.wait_for_timeout(600)
        for w,h in [(720,414),(800,420),(650,320),(390,870),(412,920),(1280,720)]:
            p.set_viewport_size(dict(width=w,height=h))
            p.wait_for_timeout(90)
            bad=p.evaluate("""()=>[...document.querySelectorAll('nav button,footer button,aside button')].filter(el=>{
            const {left,top,width,height}=el.getBoundingClientRect();
            const topElement=document.elementFromPoint(left+width/2,top+height/2);
            return !el.contains(topElement);
            }).map(e=>e.dataset.a)""")
            assert not bad,(w,h,lang,bad)
    print("PASS 12 viewport and language combinations")
    b.close()
