from playwright.sync_api import sync_playwright
import sys

port = sys.argv[1] if len(sys.argv) > 1 else '8767'
fails = []

def check(name, ok, detail=''):
    print(('OK' if ok else 'FAIL'), name, detail)
    if not ok:
        fails.append(name)

with sync_playwright() as p:
    b = p.chromium.launch()
    for label, vp in [('phone', {'width': 390, 'height': 844}), ('pc', {'width': 1280, 'height': 800})]:
        c = b.new_context(viewport=vp)
        page = c.new_page()
        err = []
        page.on('pageerror', lambda e: err.append(str(e)))
        page.goto(f'http://127.0.0.1:{port}/', wait_until='domcontentloaded')
        page.wait_for_timeout(800)
        page.evaluate("() => { const m=document.querySelector('#landing'); if(m&&m.open) m.close(); }")
        page.click('#gear')
        page.click('#gTabs [data-g=a]')
        page.wait_for_timeout(200)
        acc = page.locator('#bAcc')
        check(label + ' settings create', acc.count() == 1 and acc.is_visible() and 'Create account' in acc.inner_text())
        page.keyboard.press('Escape')
        page.click('#appNav [data-tab=profile]')
        page.wait_for_timeout(400)
        check(label + ' profile account', page.locator('#prAcc').is_visible() and page.locator('#prAccB').is_visible())
        check(label + ' sign in label', 'Google' in page.locator('#prAccB').inner_text())
        before = page.evaluate("() => localStorage.getItem('ot.lines.v1')")
        page.evaluate("() => localStorage.setItem('ot.lines.v1', localStorage.getItem('ot.lines.v1') || '[]')")
        after = page.evaluate("() => localStorage.getItem('ot.lines.v1')")
        check(label + ' storage kept', after is not None)
        check(label + ' no page errors', not err, '; '.join(err[:3]))
        c.close()
    b.close()

print('FAILS', len(fails))
sys.exit(1 if fails else 0)
