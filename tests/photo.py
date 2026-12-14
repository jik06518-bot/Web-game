"""Verify the HUD-free photo path on the production build and capture the city."""
import os,shutil
from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which("chromium"),args=['--no-sandbox','--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport=dict(width=928,height=510),has_touch=True,is_mobile=True)
    page.set_default_timeout(120000)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text[:450]) if m.type=='error' else None)
    page.goto(os.getenv("GAME_URL","http://localhost:4210/"))
    def hit(a):
        page.locator('[data-a="'+a+'"]').first.tap()
    hit('settings')
    page.locator('[data-key=quality]').select_option('1')
    hit('back')
    hit('modes')
    hit('mode9')
    hit('start')
    page.wait_for_function("document.querySelector('#clock')?.textContent.length > 0 && !document.querySelector('.veil')")
    page.locator('[data-k=pause]').tap()
    hit('photo')
    page.locator('#photo').wait_for()
    clock=page.locator('#clock').text_content()
    assert page.locator('#hud').is_hidden()
    page.mouse.move(531,190)
    page.mouse.down()
    page.mouse.move(553,177)
    page.mouse.up()
    page.locator('#filter').select_option(index=0)
    with page.expect_download() as save:
        page.locator('#capture').tap()
    assert Path(save.value.path()).stat().st_size>50000
    save.value.save_as(os.getenv("SCREENSHOT","/tmp/silver.png"))
    page.locator('#pose').select_option('win')
    page.locator('#depth').check()
    page.locator('#depth').uncheck()
    assert page.locator('#clock').text_content()==clock
    page.locator('#leave').tap()
    hit('resume')
    assert page.locator('#hud').is_visible()
    assert not errors,errors
    print("PASS touch photo mode, orbit, freeze, PNG, alternate pose, depth and resume")
    browser.close()
