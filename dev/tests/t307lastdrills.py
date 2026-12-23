# Learn > Drill history > Last drills: a real drill is saved as a set; its page shows the lines, Show on tree picks them, Drill again drills them.
from playwright.sync_api import sync_playwright
import json, os, sys

PORT = sys.argv[1] if len(sys.argv) > 1 else "8791"
MODE = sys.argv[2] if len(sys.argv) > 2 else "phone"
OUT = os.path.join(os.path.dirname(__file__), "t307-out")
os.makedirs(OUT, exist_ok=True)
fails = 0
errs = []


def exp(ok, label, extra=""):
    global fails
    if not ok:
        fails += 1
    print("ok  " if ok else "FAIL", MODE, label, extra)


LINES = [
    {"id": "L1", "name": "Ruy Lopez: Main", "side": "w", "moves": ["e4", "e5", "Nf3", "Nc6", "Bb5", "a6", "Ba4"]},
    {"id": "L2", "name": "Ruy Lopez: Berlin", "side": "w", "moves": ["e4", "e5", "Nf3", "Nc6", "Bb5", "Nf6", "O-O"]},
    {"id": "L3", "name": "Caro-Kann Defense: Main", "side": "b", "moves": ["e4", "c6", "d4", "d5"]},
]

with sync_playwright() as p:
    b = p.chromium.launch()
    vp = {"phone": {"width": 390, "height": 844}, "pc": {"width": 1400, "height": 900}}[MODE]
    ctx = b.new_context(viewport=vp, has_touch=MODE != "pc", is_mobile=MODE != "pc")
    pg = ctx.new_page()
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("console", lambda m: m.type == "error" and "peerjs" not in m.text.lower() and errs.append(m.text))
    url = f"http://127.0.0.1:{PORT}/?z={os.getpid()}"
    pg.goto(url)
    pg.evaluate("(l)=>{localStorage.clear();localStorage.setItem('ot.lines.v1',JSON.stringify(l));}", LINES)
    pg.goto(url)
    pg.wait_for_function("()=>window.APP_OK")
    pg.wait_for_timeout(800)
    pg.evaluate("()=>document.querySelectorAll('#landLinks button')[0].click()")
    pg.wait_for_timeout(1000)
    # drill all lines: every move played with Show move -> Play move
    pg.click("#bDrill")
    pg.wait_for_timeout(400)
    btns = pg.eval_on_selector_all("#drillPop button", "e=>e.map(x=>x.id+':'+x.textContent.trim())")
    print("menu", btns)
    if pg.locator("#dSel").count():
        v = pg.eval_on_selector("#dSel", "s=>[...s.options].find(o=>/Ruy/.test(o.textContent))?.value")
        pg.select_option("#dSel", v)
        pg.wait_for_timeout(300)
        btns = pg.eval_on_selector_all("#drillPop button", "e=>e.map(x=>x.id+':'+x.textContent.trim())")
        print("menu", btns)
    pg.click("#dAll" if any(x.startswith("dAll") for x in btns) else "#drillPop button.pri")
    pg.wait_for_timeout(800)
    for _ in range(60):
        st = pg.evaluate("()=>({on:document.body.classList.contains('drilling'),again:getComputedStyle(document.querySelector('#dAgain')).display!=='none',next:getComputedStyle(document.querySelector('#dNext')).display!=='none',hint:getComputedStyle(document.querySelector('#dHint')).display!=='none'})")
        if not st["on"] or st["again"]:
            break
        if st["next"]:
            pg.click("#dNext")
        elif st["hint"]:
            pg.click("#dHint")
            pg.wait_for_timeout(150)
            pg.click("#dHint")
        pg.wait_for_timeout(700)
    sets = pg.evaluate("()=>JSON.parse(localStorage.getItem('ot.drillSets')||'[]')")
    drills = pg.evaluate("()=>JSON.parse(localStorage.getItem('ot.drills')||'[]')")
    exp(len(sets) == 1 and len(sets[0]["ids"]) >= 2, "set saved", json.dumps(sets)[:200])
    exp(len(drills) >= 2 and all(d.get("r") == sets[0]["id"] and d.get("lid") for d in drills), "lines tagged with the set")
    n = len(sets[0]["ids"]) if sets else 0
    pg.click("#dStop")
    pg.wait_for_timeout(300)

    pg.evaluate("()=>document.querySelector('#appNav [data-tab=learn]').click()")
    pg.wait_for_selector("#learn:not([hidden]) [data-action=hist]")
    pg.click("#learn [data-action=hist]")
    pg.click("#learn [data-action=drills]")
    pg.wait_for_timeout(300)
    exp(pg.locator("#learn .dsRow").count() == 1, "Last drills row")
    exp("Recent" not in pg.inner_text("#learnContent"), "Recent replaced")
    pg.screenshot(path=os.path.join(OUT, f"{MODE}-list.png"), full_page=False)
    pg.click("#learn .dsRow")
    pg.wait_for_timeout(300)
    t = pg.inner_text("#learnContent")
    exp("Practice again" in t and "Show in tree" in t and "Ruy Lopez" in t, "set page", t[:120].replace("\n", " "))
    exp(pg.locator("#learnContent .dhR").count() == 0 and pg.locator("#learnContent .dsHead .dsAct button").count() == 2, "no line list, buttons in the top box")
    if MODE == "pc":
        bx = pg.evaluate("()=>{const h=document.querySelector('.dsHead').getBoundingClientRect(),a=document.querySelector('.dsHead .dsAct').getBoundingClientRect(),t=document.querySelector('.dsHead b').getBoundingClientRect();return {right:a.left>t.right,h:document.querySelector('.dsAct button').offsetHeight}}")
        exp(bx["right"] and bx["h"] <= 40, "buttons on the right, small", str(bx))
    pg.evaluate("()=>document.querySelector('#learn').scrollTo(0,0)")
    pg.screenshot(path=os.path.join(OUT, f"{MODE}-set.png"))

    # Show on tree: the lines of the main side picked, tree above Learn
    pg.click("#learn [data-action=dsetTree]")
    pg.wait_for_timeout(700)
    wside = sum(1 for l in LINES if l["id"] in (sets[0]["ids"] if sets else []) and l["side"] == "w")
    info = pg.evaluate("()=>({vis:!document.querySelector('#treeOv').hidden,over:document.querySelector('#treeOv').classList.contains('overLearn'),go:document.querySelector('#trGo').textContent,top:document.elementFromPoint(innerWidth/2,innerHeight/2).closest('#treeOv')!==null})")
    exp(info["vis"] and info["over"] and info["top"], "tree on top", json.dumps(info))
    exp(info["go"] == f"Practice selected ({wside})", "lines picked on tree", info["go"])
    pg.screenshot(path=os.path.join(OUT, f"{MODE}-tree.png"))
    pg.go_back()
    pg.wait_for_timeout(600)
    exp(pg.evaluate("()=>document.querySelector('#treeOv').hidden&&!document.querySelector('#learn').hidden&&!!document.querySelector('#learn [data-action=dsetGo]')"), "Back: tree -> set page")
    pg.go_back()
    pg.wait_for_timeout(500)
    exp(pg.evaluate("()=>!document.querySelector('#learn').hidden&&!!document.querySelector('#learn .dsRow')"), "Back: set page -> drill history")
    pg.click("#learn .dsRow")
    pg.wait_for_timeout(300)
    # Drill again
    pg.click("#learn [data-action=dsetGo]")
    pg.wait_for_timeout(900)
    st = pg.evaluate("()=>({on:document.body.classList.contains('drilling'),learn:!document.querySelector('#learn').hidden,t:document.querySelector('#dTitle').textContent})")
    exp(st["on"] and not st["learn"] and f"/{n}" in st["t"], "Drill again drills the set", json.dumps(st))
    # Drill selected from tree also leaves Learn
    pg.click("#dStop")
    pg.evaluate("()=>document.querySelector('#appNav [data-tab=learn]').click()")
    pg.wait_for_timeout(400)
    pg.click("#learn [data-action=hist]")
    pg.click("#learn [data-action=drills]")
    pg.wait_for_timeout(300)
    pg.click("#learn .dsRow")
    pg.wait_for_timeout(300)
    pg.click("#learn [data-action=dsetTree]")
    pg.wait_for_timeout(600)
    pg.click("#trGo")
    pg.wait_for_timeout(900)
    st = pg.evaluate("()=>({on:document.body.classList.contains('drilling'),learn:!document.querySelector('#learn').hidden,tree:!document.querySelector('#treeOv').hidden})")
    exp(st["on"] and not st["learn"] and not st["tree"], "tree Drill selected -> board drill", json.dumps(st))
    pg.screenshot(path=os.path.join(OUT, f"{MODE}-drill.png"))
    exp(not errs, "no console errors", " | ".join(errs[:3]))
    b.close()
print("FAILS", fails)
