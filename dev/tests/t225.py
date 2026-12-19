# Play hub: Lichess button, then Lichess-compatible modes and times.
from playwright.sync_api import sync_playwright
import os, sys

PORT = sys.argv[1] if len(sys.argv) > 1 else "8767"
OUT = os.path.join(os.path.dirname(__file__), "t225-out")
os.makedirs(OUT, exist_ok=True)
fails = 0

def exp(ok, label, extra=""):
    global fails
    if ok:
        print("ok  ", label, extra)
    else:
        fails += 1
        print("FAIL", label, extra)

def mock_lichess(page):
    def handle(route):
        url = route.request.url
        if "/api/account" in url:
            route.fulfill(status=200, content_type="application/json", body='{"id":"tester","username":"tester"}')
        elif "/api/token/test" in url:
            route.fulfill(status=200, content_type="application/json", body='{"test-token":{"scopes":"board:play challenge:read challenge:write follow:read follow:write"}}')
        elif "/api/users/status" in url:
            route.fulfill(status=200, content_type="application/json", body="[]")
        else:
            route.fulfill(status=200, content_type="application/x-ndjson", body="")
    page.route("https://lichess.org/**", handle)
    page.route("https://explorer.lichess.ovh/**", handle)

def open_play(page):
    page.goto(f"http://localhost:{PORT}/")
    page.wait_for_selector("#landLinks button")
    page.wait_for_timeout(800)
    page.evaluate("() => [...document.querySelectorAll('#landLinks button')].find(b => /play|jugar/i.test(b.textContent)).click()")
    page.wait_for_selector("#onOv:not([hidden])")
    page.wait_for_timeout(400)

def side_text(page):
    return page.inner_text("#onSide")

with sync_playwright() as p:
    browser = p.chromium.launch()
    for name, ctx in [
        ("phone", {"viewport": {"width": 393, "height": 851}, "is_mobile": True, "has_touch": True}),
        ("pc", {"viewport": {"width": 1366, "height": 768}}),
    ]:
        # logged out: hub, then Lichess asks to connect
        c = browser.new_context(**ctx)
        page = c.new_page()
        err = []
        page.on("pageerror", lambda e: err.append(e.message))
        page.add_init_script("localStorage.setItem('ot.lang','es')")
        open_play(page)
        t = side_text(page)
        exp("Jugar a través de Lichess" in t, name + " hub Lichess")
        exp("Jugar contra la computadora" in t, name + " hub computer")
        exp("Jugar con un amigo" in t and "Jugar con un amigo directo" not in t, name + " hub friend")
        exp("Empezar partida" not in t, name + " hub has no start yet")
        page.screenshot(path=os.path.join(OUT, f"{name}-hub.png"))
        page.click("#liB")
        page.wait_for_timeout(300)
        t = side_text(page)
        exp("Conectar Lichess" in t, name + " Lichess asks to connect")
        page.click(".onBkB")
        page.wait_for_timeout(200)
        exp("Jugar a través de Lichess" in side_text(page), name + " back to hub")
        exp(not err, name + " logged-out console", str(err))
        c.close()

        # logged in: modes and times Lichess Board API allows
        c = browser.new_context(**ctx)
        page = c.new_page()
        err = []
        page.on("pageerror", lambda e: err.append(e.message))
        page.add_init_script("""
          localStorage.setItem('ot.lang','es');
          localStorage.setItem('ot.liTok','test-token');
          localStorage.setItem('ot.liScope','play');
        """)
        mock_lichess(page)
        open_play(page)
        page.click("#liB")
        page.wait_for_timeout(800)
        t = side_text(page)
        exp("modo de juego y tiempo" in t.lower(), name + " mode heading")
        exp("Rápida" in t and "Clásica" in t and "Correspondencia" in t, name + " Lichess modes")
        exp("Bala" not in t and "Blitz" not in t, name + " no bullet/blitz seek")
        exp("10 + 5" in t and "15 + 10" in t, name + " rapid times")
        exp("30 min" in t and "1 día" in t, name + " classical and correspondence")
        exp("Empezar partida" in t, name + " start after modes")
        page.screenshot(path=os.path.join(OUT, f"{name}-lichess.png"))
        page.click('.tc[data-k="15+10"]')
        page.wait_for_timeout(200)
        on = page.eval_on_selector('.tc[data-k="15+10"]', "e => e.classList.contains('on')")
        exp(on, name + " pick 15+10")
        page.click("#tcMore")
        page.wait_for_timeout(200)
        t = side_text(page)
        exp("8 min" in t and "25 min" in t, name + " more Lichess times")
        page.screenshot(path=os.path.join(OUT, f"{name}-lichess-more.png"))
        # custom 5+0 is Blitz: Lichess seek must refuse it
        page.evaluate("""() => {
          const m = document.querySelector('#tcM'), i = document.querySelector('#tcI');
          const CM = [0,.25,.5,.75,1,1.5,...Array.from({length:119},(_,k)=>k+2)];
          m.value = CM.indexOf(5); i.value = 0;
          m.dispatchEvent(new Event('input')); i.dispatchEvent(new Event('input'));
        }""")
        disabled = page.eval_on_selector("#tcSel", "e => e.disabled")
        exp(disabled, name + " custom blitz blocked")
        page.evaluate("""() => {
          const m = document.querySelector('#tcM'), i = document.querySelector('#tcI');
          const CM = [0,.25,.5,.75,1,1.5,...Array.from({length:119},(_,k)=>k+2)];
          m.value = CM.indexOf(12); i.value = 0;
          m.dispatchEvent(new Event('input')); i.dispatchEvent(new Event('input'));
        }""")
        disabled = page.eval_on_selector("#tcSel", "e => e.disabled")
        exp(not disabled, name + " custom rapid allowed")
        # friend direct still has Bullet
        page.click(".onBkB")
        page.wait_for_timeout(200)
        page.click("#p2B")
        page.wait_for_timeout(300)
        page.click("#onTcB")
        page.wait_for_timeout(300)
        t = side_text(page)
        exp("Bala" in t and "Blitz" in t, name + " direct still has bullet/blitz")
        page.screenshot(path=os.path.join(OUT, f"{name}-direct-tc.png"))
        exp(not err, name + " logged-in console", str(err))
        c.close()
    browser.close()

print("FAILS", fails)
sys.exit(1 if fails else 0)
