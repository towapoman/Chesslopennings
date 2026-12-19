# Back from Play hub / Lichess picker / friend, phone and PC.
from playwright.sync_api import sync_playwright
import sys
PORT = sys.argv[1] if len(sys.argv) > 1 else "8767"
fails = 0

def exp(ok, label, extra=""):
    global fails
    print(("ok  " if ok else "FAIL"), label, extra)
    if not ok:
        fails += 1

def view(page):
    return page.evaluate("""() => {
      const vis = s => { const e = document.querySelector(s); return !!e && !e.hidden; };
      if (document.querySelector('#landing') && document.querySelector('#landing').open) return 'MENU';
      if (vis('#onOv')) return 'play';
      return 'app';
    }""")

with sync_playwright() as p:
    b = p.chromium.launch()
    for name, ctx in [("phone", {"viewport":{"width":393,"height":851},"is_mobile":True,"has_touch":True}),
                      ("pc", {"viewport":{"width":1366,"height":768}}),
                      ("phoneH", {"viewport":{"width":851,"height":393},"is_mobile":True,"has_touch":True}),
                      ("pcV", {"viewport":{"width":800,"height":1280}})]:
        c = b.new_context(**ctx)
        page = c.new_page()
        err = []
        page.on("pageerror", lambda e: err.append(e.message))
        page.add_init_script("localStorage.setItem('ot.lang','es')")
        page.goto(f"http://localhost:{PORT}/")
        page.wait_for_selector("#landLinks button")
        page.wait_for_timeout(800)
        page.evaluate("() => [...document.querySelectorAll('#landLinks button')].find(b => /jugar|play/i.test(b.textContent)).click()")
        page.wait_for_timeout(700)
        exp(view(page)=="play", name+" menu->play")
        page.click("#liB")
        page.wait_for_timeout(300)
        page.go_back()
        page.wait_for_timeout(500)
        exp(view(page)=="play" and "Jugar a través de Lichess" in page.inner_text("#onSide"), name+" back from Lichess to hub")
        page.go_back()
        page.wait_for_timeout(700)
        exp(view(page)=="MENU", name+" back from hub to menu")
        # landscape / tall: hub still shows the three buttons
        page.evaluate("() => [...document.querySelectorAll('#landLinks button')].find(b => /jugar|play/i.test(b.textContent)).click()")
        page.wait_for_timeout(700)
        t = page.inner_text("#onSide")
        exp(all(x in t for x in ["Jugar a través de Lichess","Jugar contra la computadora","Jugar con un amigo"]) and "Jugar con un amigo directo" not in t, name+" hub buttons visible")
        page.screenshot(path=f"dev/tests/t225-out/{name}-hub2.png")
        exp(not err, name+" console", str(err))
        c.close()
    b.close()
print("FAILS", fails)
sys.exit(1 if fails else 0)
