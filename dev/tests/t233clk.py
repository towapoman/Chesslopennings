import json, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

vp = sys.argv[1] if len(sys.argv) > 1 else "pc"
port = sys.argv[2] if len(sys.argv) > 2 else "8768"
game = {
    "id": "tclk3", "t": 1, "src": "direct", "w": "Alice", "b": "Bob", "res": "1-0",
    "san": ["e4", "e5", "Nf3", "Nc6", "Bb5"], "col": "w", "tc": "3+2", "cat": "blitz",
    "t0": [180000, 180000], "inc": [2000, 2000],
    "clk": [[178000, 180000], [178000, 177000], [175000, 177000], [175000, 174000], [172000, 174000]],
}

def info(page):
    return page.evaluate("""() => {
      const box = document.querySelector('#gmClk');
      const acts = document.querySelector('#acts');
      const board = document.querySelector('#board').getBoundingClientRect();
      return {
        hidden: !box || box.hidden,
        afterActs: !!(acts && box && acts.nextElementSibling === box),
        inMoves: !!(box && box.closest('#movesSec')),
        inLeft: !!(box && box.closest('.left')),
        top: document.querySelector('#gmPlT b')?.textContent || '',
        bot: document.querySelector('#gmPlB b')?.textContent || '',
        topOn: document.querySelector('#gmPlT')?.classList.contains('on'),
        botOn: document.querySelector('#gmPlB')?.classList.contains('on'),
        topAv: document.querySelector('#gmPlT i')?.textContent || '',
        botAv: document.querySelector('#gmPlB i')?.textContent || '',
        boardBottom: board.bottom,
        vh: window.innerHeight,
        plyOn: document.querySelector('#moves button.on')?.textContent || '',
        err: null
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
    ctx.add_init_script("localStorage.setItem('ot.games', %s);" % json.dumps(json.dumps([game])))
    page = ctx.new_page()
    er = []
    page.on("pageerror", lambda e: er.append(str(e)))
    page.goto(f"http://localhost:{port}/")
    page.wait_for_selector("#landLinks button")
    page.wait_for_timeout(800)
    page.evaluate("() => [...document.querySelectorAll('#landLinks button')].find(b => /profile|perfil/i.test(b.textContent)).click()")
    page.wait_for_selector("#prOv:not([hidden])")
    page.wait_for_timeout(300)
    page.click('#prList [data-gi="0"]')
    page.wait_for_timeout(700)
    s = info(page)
    open_ok = (not s["hidden"]) and s["topOn"] and s["botOn"] and s["top"] == "2:54" and s["bot"] == "2:52" and s["topAv"] == "B" and s["botAv"] == "A"
    if vp == "pc":
        place_ok = s["inMoves"] and s["boardBottom"] <= s["vh"] + 2
    elif vp == "phoneH":
        place_ok = not s["inMoves"]
    else:
        place_ok = s["inLeft"] and (not s["inMoves"])
    page.locator("#gmClk svg").scroll_into_view_if_needed()
    page.wait_for_timeout(150)
    box = page.locator("#gmClk svg").bounding_box()
    drag_ok = False
    if box:
        y = box["y"] + box["height"] / 2
        page.mouse.move(box["x"] + 4, y)
        page.mouse.down()
        page.mouse.move(box["x"] + box["width"] * 0.4, y, steps=8)
        page.mouse.up()
        page.wait_for_timeout(250)
        d = info(page)
        drag_ok = "e5" in d["plyOn"] or "Nf3" in d["plyOn"]
    page.screenshot(path=str(Path(__file__).with_name(f"t233_{vp}.png")))
    page.evaluate("() => document.querySelector('#bReset').click()")
    page.wait_for_timeout(250)
    gone = page.evaluate("() => !document.querySelector('#gmPlT').classList.contains('on') && document.querySelector('#gmClk').hidden")
    ok = open_ok and place_ok and drag_ok and gone and not er
    print(vp, "OK" if ok else "FAIL", json.dumps({"openOk": open_ok, "placeOk": place_ok, "dragOk": drag_ok, "gone": gone, "s": s, "er": er}))
    browser.close()
    sys.exit(0 if ok else 1)
