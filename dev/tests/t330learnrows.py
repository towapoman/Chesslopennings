# Learn: one History row with Puzzle history and Drill history inside, Mistake review only when there is something to review, and Back from everywhere.
# python t330learnrows.py <port> phone|pc|land [shots]   expect FAILS 0
from playwright.sync_api import sync_playwright
import json, os, sys, time

PORT, MODE = sys.argv[1], sys.argv[2]
SHOTS = sys.argv[3] if len(sys.argv) > 3 else None
VP = {"phone": (390, 844), "pc": (1400, 900), "land": (844, 390)}[MODE]
fails, errs = 0, []


def exp(ok, label, extra=""):
    global fails
    fails += not ok
    print("ok  " if ok else "FAIL", MODE, label, extra if not ok else "")


now = int(time.time() * 1000)
PZ = {"id": "p1", "fen": "6k1/5ppp/8/8/8/8/r4PPP/1R4K1 b - - 0 1", "mv": "a2a3 b1b8", "r": 1500, "th": ["short"], "op": "", "t": now, "elo": 1500}
DR = [{"id": "d1", "t": now, "dur": 20, "nm": "Ruy Lopez: Main", "f": "Ruy Lopez", "s": "w", "len": 5, "m": 0, "h": 0, "e": [], "mo": "all"}]

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = None

    def start(res, lang="en"):
        global pg
        if pg:
            pg.context.close()
        pg = b.new_context(viewport={"width": VP[0], "height": VP[1]}, is_mobile=MODE != "pc", has_touch=MODE != "pc").new_page()
        pg.on("pageerror", lambda e: errs.append(str(e)))
        url = f"http://127.0.0.1:{PORT}/?z={os.getpid()}"
        pg.goto(url)
        pg.evaluate("([h,d,l])=>{localStorage.clear();localStorage.setItem('ot.lang',l);localStorage.setItem('ot.pzHist',JSON.stringify(h));localStorage.setItem('ot.drills',JSON.stringify(d));}",
                    [[{**PZ, "res": res}] if res else [], DR, lang])
        pg.goto(url)
        pg.wait_for_function("()=>window.APP_OK")
        pg.wait_for_timeout(900)
        pg.locator("#landLinks button", has_text="Aprender" if lang == "es" else "Learn").click()
        pg.wait_for_selector("#learn:not([hidden]) [data-action=hist]")
        pg.wait_for_timeout(400)

    def acts():
        return pg.evaluate("()=>[...document.querySelectorAll('#learnContent .lc')].map(e=>e.dataset.action).filter(a=>a!=='run'&&a!=='mine')")

    def where():
        return pg.evaluate("()=>{const v=q=>!document.querySelector(q).hidden;return v('#pzHist')?'list':v('#pzOv')?'puzzle':v('#learn')?document.querySelector('#learnTitle').textContent:'out'}")

    def back(how):
        if how == "phone":
            pg.go_back()
        elif how == "esc":
            pg.keyboard.press("Escape")
        else:
            pg.click("#pzHistX" if where() == "list" else "#pzClose" if where() == "puzzle" else "#learnBack")
        pg.wait_for_timeout(500)

    def shot(n):
        if SHOTS:
            pg.screenshot(path=os.path.join(SHOTS, f"{MODE}-{n}.png"))

    start("ok")
    exp(acts() == ["vision", "free", "hist"], "nothing to review: no Mistake review", str(acts()))
    pg.evaluate("()=>{const l=document.querySelector('#learn');l.scrollTop=l.scrollHeight}")
    shot("learn0")
    for how in ["phone", "button", "esc"]:
        pg.click("#learnContent [data-action=hist]")
        pg.wait_for_timeout(300)
        exp(where() == "History" and acts() == ["history", "drills"], how + ": both inside", where() + str(acts()))
        shot("history")
        pg.click("#learnContent [data-action=history]")
        pg.wait_for_timeout(300)
        exp(where() == "list" and pg.locator("#pzHistL button").count() == 1, how + ": puzzle history opens")
        back(how)
        exp(where() == "History", how + ": puzzle history -> History", where())
        pg.click("#learnContent [data-action=history]")
        pg.click("#pzHistL button")
        pg.wait_for_timeout(1200)
        exp(where() == "puzzle", how + ": a puzzle is replayed", where())
        back(how)
        exp(where() == "History", how + ": puzzle -> History", where())
        pg.click("#learnContent [data-action=drills]")
        pg.wait_for_timeout(300)
        exp(where() == "Practice history" and "lines practiced" in pg.inner_text("#learnContent"), how + ": drill history opens")
        back(how)
        exp(where() == "History", how + ": drill history -> History", where())
        back(how)
        exp(where() == "Learn", how + ": History -> Learn", where())

    start("no", "es")
    exp(acts() == ["vision", "free", "review", "hist"], "one to review: the row is there", str(acts()))
    pg.evaluate("()=>{const l=document.querySelector('#learn');l.scrollTop=l.scrollHeight}")
    shot("learn1-es")
    pg.click("#learnContent [data-action=hist]")
    pg.wait_for_timeout(300)
    t = pg.inner_text("#learnContent")
    exp(where() == "Historial" and "Historial de puzles" in t and "Historial de prácticas" in t, "Spanish", t)
    shot("history-es")
    back("button")
    pg.click("#learnContent [data-action=review]")
    pg.wait_for_timeout(1300)
    exp(where() == "puzzle", "review starts", where())
    for s in ["b1", "b8"]:
        pg.click(f"#pzBoard [data-s={s}]")
        pg.wait_for_timeout(200)
    pg.wait_for_timeout(1200)
    back("button")
    exp(where() == "Aprender" and "review" not in acts(), "last one solved: the row goes away", where() + str(acts()))
    start("")
    exp("review" not in acts(), "new user: no row")
    exp(not errs, "no errors", " | ".join(errs[:3]))
    b.close()
print("FAILS", fails)
