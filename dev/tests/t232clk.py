import json, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright

vp = sys.argv[1] if len(sys.argv) > 1 else "pc"
port = sys.argv[2] if len(sys.argv) > 2 else "8768"
PGN = """[Event "Live Chess"]
[Site "Chess.com"]
[White "A"]
[Black "B"]
[Result "1-0"]
[TimeControl "600"]

1. e4 {[%clk 0:09:58.1]} 1... e5 {[%clk 0:09:57.4]} 2. Nf3 {[%clk 0:09:55]} 1-0
"""

def snap(page):
    return page.evaluate("""() => {
      const moves = [...document.querySelectorAll('#moves button')].map(b => b.textContent);
      const box = document.querySelector('#gmClk');
      return {
        moves,
        hidden: !box || box.hidden,
        txt: box ? box.querySelector('.gmClkN').textContent : '',
        file: !!document.querySelector('#gmFile'),
        landing: document.querySelector('#landing').open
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
    page = ctx.new_page()
    er = []
    page.on("pageerror", lambda e: er.append(str(e)))
    page.goto(f"http://localhost:{port}/")
    page.wait_for_selector("#landLinks button")
    page.wait_for_timeout(800)
    page.evaluate("() => [...document.querySelectorAll('#landLinks button')].find(b => /profile|perfil/i.test(b.textContent)).click()")
    page.wait_for_selector("#prOv:not([hidden])")
    page.wait_for_timeout(300)
    page.click("#prGm")
    page.wait_for_timeout(200)
    page.click('#gmTabs [data-gt="i"]')
    page.wait_for_timeout(200)
    page.fill("#gmTx", PGN)
    page.click("#gmImp")
    page.wait_for_timeout(800)
    s = snap(page)
    import_ok = (not s["hidden"]) and any("9:58" in m or "9:58" in m for m in s["moves"]) and any("9:57" in m for m in s["moves"]) and any("9:55" in m for m in s["moves"])
    page.evaluate("() => document.querySelector('#bBack').click()")
    page.wait_for_timeout(300)
    s = snap(page)
    back_ok = (not s["hidden"]) and ("9:58" in s["txt"] and "9:57" in s["txt"])
    shot = Path(__file__).with_name(f"t232_{vp}.png")
    page.screenshot(path=str(shot))
    # finished-game review: resume a saved direct game with clock history
    rec = {
        "code": "CLKTST",
        "host": True,
        "set": {
            "id": "p2CLKTST",
            "hc": "w",
            "names": {"w": "A", "b": "B"},
            "clk": {"w": {"t": 180000, "i": 2, "d": 0}, "b": {"t": 180000, "i": 2, "d": 0}},
            "t0": int(time.time() * 1000),
            "cat": "blitz",
        },
        "S": {"moves": ["e2e4", "e7e5", "g1f3"], "wtime": 175000, "btime": 177000, "status": "started", "winner": None},
        "clkH": [[178000, 180000], [178000, 177000], [175000, 177000]],
        "t": int(time.time() * 1000),
        "at": int(time.time() * 1000),
    }
    page.evaluate("r => localStorage.setItem('ot.p2g', JSON.stringify(r))", rec)
    page.goto(f"http://localhost:{port}/")
    page.wait_for_timeout(1500)
    over = page.evaluate("""() => {
      const ov = document.querySelector('#onOv');
      return {
        hidden: !ov || ov.hidden,
        top: document.querySelector('#onTop .onCk')?.textContent || '',
        bot: document.querySelector('#onBot .onCk')?.textContent || '',
        clocks: [...document.querySelectorAll('.onCk')].map(e => e.textContent),
        tip: document.querySelector('#onClkT')?.textContent || ''
      };
    }""")
    # step back one move on the live/review board
    page.evaluate("() => document.querySelector('#onNav [data-nv=\"-1\"]')?.click()")
    page.wait_for_timeout(300)
    back = page.evaluate("""() => ({
      clocks: [...document.querySelectorAll('.onCk')].map(e => e.textContent),
      tip: document.querySelector('#onClkT') && !document.querySelector('#onClkT').hidden ? document.querySelector('#onClkT').textContent : '',
      hiddenTip: !document.querySelector('#onClkT') || document.querySelector('#onClkT').hidden
    })""")
    page.screenshot(path=str(Path(__file__).with_name(f"t232ov_{vp}.png")))
    review_ok = (not over["hidden"]) and ("2:58" in back["clocks"] or "2:58" in "".join(back["clocks"])) and ("5" in back["tip"] or "0:05" in back["tip"] or "5.0" in back["tip"])
    ok = import_ok and back_ok and s["file"] and review_ok and not er
    print(vp, "OK" if ok else "FAIL", json.dumps({
        "importOk": import_ok, "backOk": back_ok, "reviewOk": review_ok,
        "moves": s["moves"], "txt": s["txt"], "over": over, "back": back, "er": er
    }))
    browser.close()
    sys.exit(0 if ok else 1)
