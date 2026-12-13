"""Run against Vite dev or preview. Requires Playwright Python and Chromium."""
import os, shutil
from playwright.sync_api import sync_playwright,expect
url=os.getenv('GAME_URL','http://localhost:5173/')
errors=[]
def open_game(browser,touch=False):
    page=browser.new_page(viewport={'width':800,'height':420},has_touch=touch,is_mobile=touch)
    page.set_default_timeout(45000)
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
    page.goto(url)
    return page
def hit(action):
    page.locator('[data-a="'+action+'"]').first.click()
def ready():
    page.locator('#vitals').wait_for()
    page.wait_for_function("document.querySelector('#clock').textContent.length > 0 && !document.querySelector('.veil')")
def wait_for(text):
    page.get_by_text(text,exact=True).first.wait_for()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which("chromium"),args=['--no-sandbox','--enable-unsafe-swiftshader'])
    page=open_game(browser)
    assert page.locator('html').get_attribute('dir')=='rtl'
    hit('settings');page.locator('[data-key=quality]').select_option('0');hit('back');page.reload()
    assert page.locator('html').get_attribute('dir')=='rtl'
    hit('lang')
    hit('characters');hit('cycle');wait_for('RYN');hit('cycle');wait_for('SORA');hit('cycle');wait_for('KAEL');hit('select')
    hit('campaign');ready()
    page.keyboard.down('l')
    page.locator('[data-a=next]').wait_for()
    page.keyboard.up('l')
    hit('home');page.reload()
    wait_for('Continue')
    hit('campaign');ready()
    assert 'blockade' in page.locator('#objective').text_content()
    page.keyboard.press('Escape');hit('home')
    print('PASS desktop: languages, settings, three fighters, chapter victory and save/continue',flush=True)
    hit('modes');hit('mode4');hit('start');ready()
    page.keyboard.press('r')
    page.wait_for_function("document.querySelector('#name').textContent.includes('Golden')")
    page.keyboard.down('e');page.wait_for_timeout(2400);page.keyboard.up('e')
    page.wait_for_function("parseFloat(document.querySelector('#enemy i').style.width)<100")
    page.keyboard.press('Escape');hit('resume')
    page.keyboard.press('f');page.keyboard.down('Space')
    page.wait_for_function("parseInt(document.querySelector('#aim').textContent)>13")
    page.keyboard.up('Space')
    print('PASS training: transformation, charged beam damage, pause and ascent',flush=True)
    page.close()
    page=open_game(browser,True)
    hit('modes');hit('mode8');hit('start');ready()
    cdp=page.context.new_cdp_session(page)
    def point(k,i):
        rect=page.locator('[data-k="'+k+'"]').bounding_box()
        return dict(x=rect['x']+rect['width']/2,y=rect['y']+rect['height']/2,id=i)
    stick=point('stick',0);look=dict(x=460,y=170,id=1);fire=point('KeyL',2)
    def touch(kind,points):
        cdp.send('Input.dispatchTouchEvent',dict(type='touch'+kind,touchPoints=points))
    touch('Start',[stick,look,fire])
    stick['y']-=38;look['x']+=25
    touch('Move',[stick,look,fire])
    page.wait_for_function("document.querySelectorAll('.pressed').length>=2 && parseFloat(document.querySelector('#enemy i').style.width)<100")
    assert page.locator('[data-k=stick]').evaluate("e=>parseFloat(e.style.getPropertyValue('--y'))<0")
    touch('End',[])
    page.locator('[data-k=pause]').tap();hit('home')
    assert not errors,errors
    print('PASS mobile emulation: joystick, camera drag and blast in one gesture, pause and home')
    page.close()
    page=open_game(browser)
    hit('lang');hit('settings');page.locator('[data-key=quality]').select_option('0');hit('back')
    if os.getenv('CHECK_OFFLINE'):
        page.wait_for_function("!!navigator.serviceWorker.controller")
        page.context.set_offline(True)
        page.reload()
        print('PASS offline reload')
    for mode in [1,2,3,5,6,7]:
        hit('modes');hit('mode'+str(mode));hit('start');ready()
        if mode==1:
            page.keyboard.press('g')
            page.wait_for_function("document.querySelector('#notice').textContent.includes('Gold dots')")
        else:
            assert page.locator('#enemy').is_visible()
        page.keyboard.press('Escape');hit('home')
    assert not errors,errors
    print('PASS guides, Arcade, Versus, Survival, Boss Rush and Time Attack entry')
