# Remote sync change: no reload while the app is in use; a Refresh pill shows; reload when the app is hidden. Friends changes: no reload.
import sys,re
from playwright.sync_api import sync_playwright
PORT=sys.argv[1];MODE=sys.argv[2]
src=open('account.js',encoding='utf-8').read()
fn=re.search(r"let reloadWanted=false;\nfunction softReload\(\)\{.*?\n\}\n",src,re.S).group(0)
fails=[];errs=[]
with sync_playwright() as p:
    b=p.chromium.launch()
    vp={'width':390,'height':844} if MODE=='phone' else {'width':1400,'height':900}
    pg=b.new_page(viewport=vp,is_mobile=MODE=='phone',has_touch=MODE=='phone')
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(f'http://localhost:{PORT}/');pg.wait_for_function('()=>window.APP_OK&&!document.querySelector("#boot")')
    pg.evaluate("window.__mark=1")
    pg.evaluate("window.dispatchEvent(new Event('ot-live'))")
    pg.wait_for_timeout(300)
    if pg.evaluate("window.__mark")!=1:fails.append('ot-live reloaded')
    pg.evaluate("()=>{const L=(e,s)=>e;"+fn+";window.__soft=softReload;}")
    pg.evaluate("__soft()");pg.wait_for_timeout(500)
    if pg.evaluate("window.__mark")!=1:fails.append('reloaded while visible')
    t=pg.evaluate("document.querySelector('#updPill')?.innerText||''")
    if 'another device' not in t:fails.append('no pill: '+t)
    pg.screenshot(path=f'dev/tests/t310_{MODE}.png')
    pg.evaluate("__soft()")
    if pg.evaluate("document.querySelectorAll('#updPill').length")!=1:fails.append('two pills')
    with pg.expect_navigation(timeout=5000):
        pg.evaluate("Object.defineProperty(document,'visibilityState',{value:'hidden',configurable:true});document.dispatchEvent(new Event('visibilitychange'))")
    pg.wait_for_function('()=>window.APP_OK')
    if pg.evaluate("window.__mark")==1:fails.append('no reload when hidden')
    b.close()
print('errors',errs);print('FAILS',len(fails),fails)
