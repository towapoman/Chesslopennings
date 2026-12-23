# Drill history > Openings: % of all the opening's saved lines that were clean the last time they were drilled.
from playwright.sync_api import sync_playwright
import json, os, sys, time

PORT = sys.argv[1] if len(sys.argv) > 1 else "8791"
MODE = sys.argv[2] if len(sys.argv) > 2 else "phone"
OUT = os.path.join(os.path.dirname(__file__), "t308-out")
os.makedirs(OUT, exist_ok=True)
fails = 0
errs = []


def exp(ok, label, extra=""):
    global fails
    if not ok:
        fails += 1
    print("ok  " if ok else "FAIL", MODE, label, extra)


ends = [["Nc3", "Qa5"], ["Nc3", "Qd6"], ["Nc3", "Qd8"], ["Nc3", "Qe5+"], ["Nf3", "Bg4"], ["Nf3", "Nf6"], ["d4", "Nf6"], ["d4", "e5"], ["d4", "Bf5"], ["Be2", "Qd8"]]
LINES = [{"id": f"S{i}", "name": f"Scandinavian Defense: V{i}", "side": "b", "moves": ["e4", "d5", "exd5", "Qxd5"] + e} for i, e in enumerate(ends)]
now = int(time.time() * 1000)
def d(i, lid, m, t): return {"id": f"x{i}", "t": now - t * 60000, "dur": 10, "nm": "x", "f": "Scandinavian Defense", "s": "b", "len": 6, "m": m, "h": 0, "e": [], "lid": lid}
DR = [d(1, "S0", 2, 50), d(2, "S0", 0, 40),   # failed, then clean -> clean
      d(3, "S1", 0, 30),                        # clean
      d(4, "S2", 0, 20), d(5, "S2", 1, 10)]     # clean, then failed -> not clean
with sync_playwright() as p:
    b = p.chromium.launch()
    vp = {"phone": {"width": 390, "height": 844}, "pc": {"width": 1400, "height": 900}}[MODE]
    pg = b.new_context(viewport=vp, is_mobile=MODE != "pc", has_touch=MODE != "pc").new_page()
    pg.on("pageerror", lambda e: errs.append(str(e)))
    url = f"http://127.0.0.1:{PORT}/?z={os.getpid()}"
    pg.goto(url)
    pg.evaluate("([l,d])=>{localStorage.clear();localStorage.setItem('ot.lines.v1',JSON.stringify(l));localStorage.setItem('ot.drills',JSON.stringify(d));}", [LINES, DR])
    pg.goto(url)
    pg.wait_for_function("()=>window.APP_OK")
    pg.wait_for_timeout(800)
    pg.locator("#landLinks button", has_text="Learn").click()
    pg.wait_for_selector("#learn:not([hidden]) [data-action=hist]")
    pg.click("#learn [data-action=hist]")
    pg.click("#learn [data-action=drills]")
    pg.wait_for_timeout(400)
    t = pg.inner_text("#learn .dhOp")
    exp("2/10 no mistakes · 20%" in t, "2 of 10 lines clean", t.replace("\n", " "))
    w = pg.evaluate("()=>[...document.querySelectorAll('#learn .dhOp u i')].map(i=>i.style.width)")
    exp(w == ["30%", "20%"], "bars: drilled 30%, clean 20%", str(w))
    el = pg.locator("#learn .dhOp").first
    el.scroll_into_view_if_needed()
    pg.screenshot(path=os.path.join(OUT, f"{MODE}.png"))
    exp(not errs, "no page errors", " | ".join(errs[:3]))
    b.close()
print("FAILS", fails)
