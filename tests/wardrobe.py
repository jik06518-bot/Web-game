"""Public UI. Keep old saves, cancel changes, try a finisher and reload per-role choices."""
import os, shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

shots = Path(os.getenv("SHOT_DIR", "dist-optimized/wardrobe"))
shots.mkdir(exist_ok=True, parents=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"),
                                args=["--no-sandbox","--enable-unsafe-swiftshader"])
    for touch in (True, False):
        p = browser.new_page(viewport={"width":800 if touch else 1280, "height":420 if touch else 720},
                             has_touch=touch, is_mobile=touch)
        errors = []
        p.on("pageerror", lambda e: errors.append(str(e)))
        p.on("console", lambda m: errors.append(m.text[:360]) if m.type == "error" else None)
        p.set_default_timeout(45000)
        p.add_init_script('localStorage["astral-break-v1"]??=JSON.stringify({chapter:1,started:true,lessons:13,quality:0,sound:false,fa:'+("true" if touch else "false")+'})')
        p.goto(os.getenv("GAME_URL","http://localhost:5173/"))
        def locator(key):
            return p.locator('[data-a="'+key+'"]').first
        def hit(key):
            el=locator(key)
            if touch: el.tap()
            else: el.click()
        def choose(key):
            hit(key)
            p.locator('[data-a="'+key+'"][aria-pressed=true]').wait_for()
        def shot(name):
            p.evaluate('()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true))))')
            p.screenshot(path=shots/(name+("-fa" if touch else "-en")+".jpg"),quality=93)
        hit("characters")
        choose("model-6")
        shot("selection")
        hit("wardrobe")
        choose("look-body-female")
        choose("look-coat-2")
        choose("look-hair-4")
        choose("look-hat-7")
        shot("custom")
        assert p.locator(".wardrobe").evaluate("panel=>panel.scrollWidth<=panel.clientWidth+1")
        hit("ground-demo")
        hit("look-save")
        locator("wardrobe").wait_for()
        choose("model-4")
        hit("wardrobe")
        assert locator("look-body-robot").get_attribute("aria-pressed")=="true"
        assert not locator("look-hat-7").count()
        choose("look-coat-3")
        choose("look-hair-5")
        hit("look-save")
        locator("wardrobe").wait_for()
        hit("select")
        p.reload()
        hit("characters")
        choose("model-6")
        hit("wardrobe")
        for key in ["body-female","coat-2","hair-4","hat-7"]:
            assert locator("look-"+key).get_attribute("aria-pressed")=="true",key
        hit("look-reset")
        p.locator('[data-a="look-body-male"][aria-pressed=true]').wait_for()
        if touch: hit("look-cancel")
        else: p.keyboard.press("Escape")
        locator("wardrobe").wait_for()
        hit("select")
        data=p.evaluate('JSON.parse(localStorage["astral-break-v1"])')
        assert data["chapter"]==1 and data["lessons"]==13
        assert data["looks"]["6"]==dict(body="female",coat=2,hair=4,hat=7),data["looks"]
        assert data["looks"]["4"]["body"]=="robot" and data["looks"]["4"]["coat"]==3
        hit("modes");hit("mode4");hit("start")
        p.wait_for_function("document.querySelector('#lesson')?.textContent.includes('1/4') && !document.querySelector('.veil')")
        shot("fight")
        assert not errors,errors
        print("PASS per-role saves, reset, cancel, reload, training", "touch FA" if touch else "EN",flush=True)
        p.close()
    browser.close()
