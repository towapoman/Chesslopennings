import json, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright

vp = sys.argv[1] if len(sys.argv) > 1 else "pc"
port = sys.argv[2] if len(sys.argv) > 2 else "8768"
game = {
    "id": "tclk1", "t": int(time.time() * 1000), "src": "direct", "w": "A", "b": "B",
    "res": "1-0", "san": ["e4", "e5", "Nf3"], "col": "w", "tc": "3+2", "cat": "blitz",
    "t0": [180000, 180000], "inc": [2000, 2000],
    "clk": [[178000, 180000], [178000, 177000], [175000, 177000]],
}

def snap(page):
    return page.evaluate("""() => {
      const box = document.querySelector('#gmClk');
      return {
        hidden: !box || box.hidden,
        txt: box ? box.querySelector('.gmClkN').textContent : '',
        paths: box ? box.querySelectorAll('path').length : 0,
        on: document.querySelectorAll('#moves button.on').length
      };
    }""")

with sync_playwright() as p:
    browser = p.chromium.launch()
    if vp == "pc":
        ctx = browser.new_context(viewport={"width": 1366, "height": 768})
    elif vp == "phoneH":
        ctx = browser.new_context(**p.devices["Pixel 5 landscape"])
    else:
        ctx = browser.new_context(**p.devices["Pixel 5"])
    ctx.add_init_script(f"localStorage.setItem('ot.games', {json.dumps(json.dumps([game]))});")
    page = ctx.new_page()
    er = []
    page.on("pageerror", lambda e: er.append(str(e)))
    page.goto(f"http://localhost:{port}/")
    page.wait_for_selector("#landLinks button")
    page.wait_for_timeout(800)
    page.evaluate("""() => [...document.querySelectorAll('#landLinks button')].find(b => /profile|perfil/i.test(b.textContent)).click()""")
    page.wait_for_selector("#prOv:not([hidden])")
    page.wait_for_timeout(400)
    page.click('#prList [data-gi="0"]')
    page.wait_for_timeout(600)
    s = snap(page)
    open_ok = (not s["hidden"]) and s["paths"] == 2 and "2:55" in s["txt"] and "2:57" in s["txt"] and "5.0s" in s["txt"]
    page.evaluate("() => document.querySelector('#bBack').click()")
    page.wait_for_timeout(300)
    s = snap(page)
    back_ok = (not s["hidden"]) and "2:58" in s["txt"] and "2:57" in s["txt"] and "5.0s" in s["txt"]
    page.evaluate("() => document.querySelector('#bStart').click()")
    page.wait_for_timeout(300)
    s = snap(page)
    start_ok = (not s["hidden"]) and "3:00" in s["txt"] and ("Start" in s["txt"] or "Inicio" in s["txt"])
    page.locator("#gmClk svg").scroll_into_view_if_needed()
    page.wait_for_timeout(200)
    box = page.locator("#gmClk svg").bounding_box()
    if box:
        x, y = box["x"] + box["width"] * 0.66, box["y"] + box["height"] / 2
        if vp == "pc":
            page.mouse.click(x, y)
        else:
            page.touchscreen.tap(x, y)
    page.wait_for_timeout(300)
    s = snap(page)
    tap_ok = (not s["hidden"]) and s["on"] == 1
    if not tap_ok:
        print(vp, "tap debug", s, box)
    shot = Path(__file__).with_name(f"t231_{vp}.png")
    page.screenshot(path=str(shot))
    page.evaluate("() => document.querySelector('#bReset').click()")
    page.wait_for_timeout(300)
    s = snap(page)
    reset_ok = s["hidden"]
    page.evaluate("() => document.querySelector('#bProf')?.click()")
    page.wait_for_timeout(400)
    pgn_ok = False
    if page.locator("#prOv:not([hidden])").count():
        page.click("#prGm")
        page.wait_for_timeout(300)
        page.click('#gmTabs [data-gt="i"]')
        page.wait_for_timeout(200)
        page.fill("#gmTx", '[White "A"]\n[Black "B"]\n[Result "1-0"]\n[TimeControl "180+2"]\n\n1. e4 { [%clk 0:02:58] } e5 { [%clk 0:02:57] } 2. Nf3 { [%clk 0:02:55] } 1-0')
        page.click("#gmImp")
        page.wait_for_timeout(700)
        s = snap(page)
        pgn_ok = (not s["hidden"]) and "2:55" in s["txt"] and "2:57" in s["txt"]
    page.evaluate("""() => {
      const a = JSON.parse(localStorage.getItem('ot.games') || '[]');
      a.unshift({id:'nold', t:Date.now(), src:'direct', w:'A', b:'B', res:'1-0', san:['e4','e5'], col:'w'});
      localStorage.setItem('ot.games', JSON.stringify(a));
    }""")
    page.evaluate("() => document.querySelector('#bReset').click()")
    page.wait_for_timeout(200)
    page.evaluate("() => document.querySelector('#bProf')?.click()")
    page.wait_for_timeout(400)
    page.click('#prList [data-gi="0"]')
    page.wait_for_timeout(500)
    s = snap(page)
    old_ok = s["hidden"]
    ok = open_ok and back_ok and start_ok and tap_ok and reset_ok and pgn_ok and old_ok and not er
    print(vp, "OK" if ok else "FAIL", json.dumps({
        "openOk": open_ok, "backOk": back_ok, "startOk": start_ok, "tapOk": tap_ok,
        "resetOk": reset_ok, "pgnOk": pgn_ok, "oldOk": old_ok, "s": s, "er": er
    }))
    browser.close()
    sys.exit(0 if ok else 1)
