"""Reproduce the Persian before/after views. Use a fresh browser context."""
import os
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

out = Path(os.environ.get("SHOT_DIR", "docs/screens"))
out.mkdir(parents=True, exist_ok=True)
url = os.environ.get("GAME_URL", "http://localhost:4173/")
errors = []

with sync_playwright() as pw:
    browser = pw.chromium.launch(
        executable_path=shutil.which("chromium"),
        args=["--no-sandbox", "--enable-unsafe-swiftshader"],
    )
    page = browser.new_page(viewport={"width":960,"height":540}, has_touch=True, is_mobile=True)
    page.set_default_timeout(145000)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text[:900]) if m.type=="error" else None)
    page.goto(url)

    def hit(action):
        page.locator('[data-a="'+action+'"]').first.tap()

    def shot(name):
        page.evaluate("()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true))))")
        page.screenshot(path=out/(name+".jpg"),quality=96)
        assert not errors, errors
        print("PASS",name,flush=True)

    hit("roam")
    page.wait_for_selector("#vitals")
    shot("roam")
    page.keyboard.press("Escape")
    hit("home")
    hit("campaign")
    page.wait_for_selector("#vitals")
    shot("fight")
    page.keyboard.press("Escape")
    hit("home")
    hit("characters")
    page.wait_for_selector(".select")
    shot("kael")
    hit("zoom")
    expect(page.locator('[data-a=zoom]')).to_have_text("نمای نزدیک")
    page.mouse.move(660,200)
    page.mouse.down()
    page.mouse.move(870,200)
    page.mouse.up()
    shot("turn")
    hit("model-1")
    page.wait_for_selector('[data-a=model-1][aria-pressed=true]')
    page.set_viewport_size({"width":412,"height":880})
    shot("portrait")
    confirm = page.locator('[data-a=select]')
    expect(confirm).to_be_in_viewport()
    confirm.tap()
    expect(page.locator('[data-a=characters]')).to_be_visible()
    assert not errors, errors
    browser.close()
