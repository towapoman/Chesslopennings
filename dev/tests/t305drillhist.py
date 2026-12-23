# Drill history: a real drill logs to ot.drills; Learn > Drill history shows the stats (also with seeded data, empty state, ES).
from playwright.sync_api import sync_playwright
import json, os, sys, time, random

PORT = sys.argv[1] if len(sys.argv) > 1 else "8767"
MODE = sys.argv[2] if len(sys.argv) > 2 else "phone"
OUT = os.path.join(os.path.dirname(__file__), "t305-out")
os.makedirs(OUT, exist_ok=True)
fails = 0
errs = []


def exp(ok, label, extra=""):
    global fails
    if not ok:
        fails += 1
    print("ok  " if ok else "FAIL", MODE, label, extra)


def seed():
    now = int(time.time() * 1000)
    fam = [("Italian Game", "w", ["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5", "c3", "Nf6"]),
           ("Caro-Kann Defense", "b", ["e4", "c6", "d4", "d5", "e5", "Bf5"]),
           ("Queen's Gambit", "w", ["d4", "d5", "c4", "e6", "Nc3", "Nf6"])]
    a = []
    rnd = random.Random(4)
    for i in range(70):
        f, s, mv = fam[i % 3]
        m = 0 if rnd.random() < .65 else rnd.randint(1, 3)
        e = [[5, "Bf5"]] if (m and s == "b") else ([[2, "Nf3"]] if m else [])
        x = {"id": f"x{i}", "t": now - (70 - i) * 5 * 3600e3, "dur": rnd.randint(8, 70), "nm": f + ": Main", "f": f, "s": s,
             "len": len(mv), "m": m, "h": 1 if rnd.random() < .1 else 0, "e": e, "mo": "all"}
        if i % 17 == 0:
            x["sk"] = 1
        if i % 23 == 0:
            x["q"] = 1
        a.append(x)
    return a


with sync_playwright() as p:
    b = p.chromium.launch()
    vp = {"phone": {"width": 390, "height": 844}, "pc": {"width": 1400, "height": 900}, "land": {"width": 844, "height": 390}}[MODE]
    ctx = b.new_context(viewport=vp, has_touch=MODE != "pc", is_mobile=MODE != "pc")
    page = ctx.new_page()
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.on("console", lambda m: m.type == "error" and "peerjs" not in m.text.lower() and errs.append(m.text))
    url = f"http://127.0.0.1:{PORT}/?z={os.getpid()}"

    # 1) real drill on a saved line, with one mistake
    page.goto(url)
    page.evaluate("""() => {localStorage.clear();localStorage.setItem('ot.lines.v1',JSON.stringify([{id:'L1',name:'Ruy Lopez: Main',side:'w',moves:['e4','e5','Nf3','Nc6','Bb5']}]));}""")
    page.goto(url)
    page.wait_for_selector("#landLinks button")
    page.wait_for_timeout(800)
    page.evaluate("()=>document.querySelectorAll('#landLinks button')[0].click()")
    page.wait_for_timeout(1000)
    page.click("#bDrill")
    page.wait_for_timeout(400)
    page.locator("#drillPop button.pri").first.click()
    page.wait_for_timeout(800)
    exp(page.evaluate("()=>document.body.classList.contains('drilling')"), "drill started")

    def mv(a, c):
        page.click(f"#board [data-s={a}]")
        page.click(f"#board [data-s={c}]")
        page.wait_for_timeout(300)

    mv("e2", "e4")
    page.wait_for_timeout(700)
    mv("b1", "c3")  # wrong
    page.wait_for_timeout(1000)
    mv("g1", "f3")
    page.wait_for_timeout(700)
    mv("f1", "b5")
    page.wait_for_timeout(900)
    log = page.evaluate("()=>JSON.parse(localStorage.getItem('ot.drills')||'[]')")
    exp(len(log) == 1 and log[0]["m"] == 1 and log[0]["e"] == [[2, "Nf3"]] and log[0]["nm"] == "Ruy Lopez: Main", "drill logged", json.dumps(log)[:200])

    # 2) learn hub card + page
    page.click("#dStop")
    page.wait_for_timeout(300)
    page.evaluate("()=>document.querySelector('#appNav [data-tab=learn]').click()")
    page.click("#learn [data-action=hist]")
    page.wait_for_selector("#learn:not([hidden]) [data-action=drills]")
    exp("1 line" in page.inner_text("#learn [data-action=drills]"), "hub card", page.inner_text("#learn [data-action=drills]"))
    page.click("#learn [data-action=drills]")
    page.wait_for_timeout(300)
    t = page.inner_text("#learnContent")
    exp("Ruy Lopez" in t and "lines practiced" in t, "page one drill")

    # 3) seeded data
    page.evaluate("(a)=>localStorage.setItem('ot.drills',JSON.stringify(a))", seed())
    page.click("#learnBack")
    page.wait_for_timeout(200)
    page.click("#learn [data-action=drills]")
    page.wait_for_timeout(400)
    t = page.inner_text("#learnContent")
    exp("Arch-enemy" in t and "Last practices" in t, "seeded stats")
    over = page.evaluate("()=>document.querySelector('#learn').scrollWidth>document.querySelector('#learn').clientWidth+1")
    exp(not over, "no sideways scroll")
    page.screenshot(path=os.path.join(OUT, f"{MODE}-top.png"))
    page.evaluate("()=>document.querySelector('#learn').scrollTo(0,99999)")
    page.wait_for_timeout(200)
    page.screenshot(path=os.path.join(OUT, f"{MODE}-bottom.png"))
    # back goes to History
    page.go_back()
    page.wait_for_timeout(500)
    exp(page.evaluate("()=>!document.querySelector('#learn').hidden && !!document.querySelector('#learn [data-action=drills]')"), "Back -> History")

    # 4) empty + Spanish
    page.evaluate("()=>{localStorage.removeItem('ot.drills');}")
    page.click("#learn [data-action=drills]")
    page.wait_for_timeout(300)
    exp("Nothing here yet" in page.inner_text("#learnContent"), "empty state")

    exp(not errs, "no console errors", " | ".join(errs[:3]))
    b.close()
print("FAILS", fails)
