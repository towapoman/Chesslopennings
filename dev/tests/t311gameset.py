# In-game settings (gear in the game screen's top bar): items, flip, zen, confirm resign/draw, auto-queen, low-time beeps.
# Usage: python t311gameset.py <port> ui-phone|ui-pc|ui-phoneH|promo|low|back [app path, default /]
from playwright.sync_api import sync_playwright
import json, os, sys

PORT = sys.argv[1] if len(sys.argv) > 1 else "8767"
CASE = sys.argv[2] if len(sys.argv) > 2 else "ui-phone"
APP = "/" + sys.argv[3] + "/" if len(sys.argv) > 3 else "/"
OUT = os.path.join(os.path.dirname(__file__), "t311-out")
os.makedirs(OUT, exist_ok=True)
fails = 0
posted = []

def exp(ok, label, extra=""):
    global fails
    if not ok:
        fails += 1
    print("ok  " if ok else "FAIL", CASE, label, extra)

MOVES = {"promo": "e2e4 d7d5 e4d5 c7c6 d5c6 g8f6 c6b7 f6g4"}.get(CASE, "e2e4 e7e5")
WT = 10600 if CASE == "low" else 600000
GAME = {"type": "gameFull", "id": "abcd1234", "rated": False, "variant": {"key": "standard"}, "speed": "rapid",
        "clock": {"initial": 600000, "increment": 0},
        "white": {"id": "tester", "name": "tester", "rating": 1500}, "black": {"id": "rival", "name": "rival", "rating": 1480},
        "state": {"type": "gameState", "moves": MOVES, "wtime": WT, "btime": 600000, "winc": 0, "binc": 0, "status": "started"}}
streams = [0]

def handle(route):
    req = route.request; url = req.url
    if req.method == "POST":
        posted.append(url)
    if "/api/account" in url:
        route.fulfill(status=200, content_type="application/json", body='{"id":"tester","username":"tester"}')
    elif "/api/token/test" in url:
        route.fulfill(status=200, content_type="application/json", body='{"test-token":{"scopes":"board:play challenge:read challenge:write follow:read follow:write"}}')
    elif "/api/users/status" in url:
        route.fulfill(status=200, content_type="application/json", body="[]")
    elif "/api/stream/event" in url:
        route.fulfill(status=200, content_type="application/x-ndjson", body=json.dumps({"type": "gameStart", "game": {"gameId": "abcd1234", "id": "abcd1234", "color": "white"}}) + "\n")
    elif "/api/board/game/stream/" in url:
        streams[0] += 1
        if streams[0] > 1:
            return  # reconnects hang: the game keeps its state and clocks
        route.fulfill(status=200, content_type="application/x-ndjson", body=json.dumps(GAME) + "\n")
    elif url.rstrip("/").endswith("/chat") and req.method == "GET":
        route.fulfill(status=200, content_type="application/json", body="[]")
    else:
        route.fulfill(status=200, content_type="application/json", body='{"ok":true}')

FAKE_AUDIO = """(()=>{const mk=()=>new Proxy(function(){},{get:(t,k)=>{if(k==='then')return undefined;if(k==='currentTime')return 0;if(k==='sampleRate')return 8000;
  if(!(k in t))t[k]=mk();return t[k];},set:(t,k,v)=>{t[k]=v;return true;},apply:()=>mk(),construct:()=>mk()});
 window.__osc=[];class AC{constructor(){const r=mk();return new Proxy({},{get:(t,k)=>{if(k==='createOscillator')return ()=>{const o=mk(),f={};
   Object.defineProperty(f,'value',{set:v=>window.__osc.push([performance.now(),v]),get:()=>0});o.frequency=f;return o;};
   if(k==='currentTime')return 0;if(k==='sampleRate')return 8000;if(k==='state')return 'running';if(k==='resume')return ()=>Promise.resolve();return r[k];}});}}
 window.AudioContext=AC;window.webkitAudioContext=AC;})();"""

VIEW = {"ui-phone": {"viewport": {"width": 393, "height": 851}, "is_mobile": True, "has_touch": True},
        "ui-phoneH": {"viewport": {"width": 851, "height": 393}, "is_mobile": True, "has_touch": True},
        "ui-pc": {"viewport": {"width": 1366, "height": 768}}}.get(CASE, {"viewport": {"width": 1366, "height": 768}})

def vis(page, sel):
    return page.evaluate("s=>{const e=document.querySelector(s);return !!(e&&e.offsetParent!==null&&getComputedStyle(e).display!=='none')}", sel)

with sync_playwright() as p:
    b = p.chromium.launch()
    c = b.new_context(**VIEW)
    page = c.new_page()
    err = []
    page.on("pageerror", lambda e: err.append(e.message))
    page.on("console", lambda m: m.type == "error" and "peerjs" not in m.text.lower() and err.append(m.text))
    page.add_init_script(FAKE_AUDIO + "localStorage.setItem('ot.gmConf','0');localStorage.setItem('ot.lowT','0');localStorage.setItem('ot.liTok','test-token');localStorage.setItem('ot.liScope','play');"
                         + ("localStorage.setItem('ot.autoQ','1');" if CASE == "promo" else ""))
    page.route("https://lichess.org/**", handle)
    page.route("https://explorer.lichess.ovh/**", handle)
    page.goto(f"http://localhost:{PORT}{APP}")
    page.wait_for_selector("#landLinks button")
    page.wait_for_timeout(800)
    exp(not vis(page, "#onOv #gearW"), "gear not in game screen before a game")
    page.evaluate("() => [...document.querySelectorAll('#landLinks button')].find(b => /play|jugar/i.test(b.textContent)).click()")
    page.wait_for_selector("#onOv.inGame", timeout=8000)
    page.wait_for_timeout(700)
    exp(vis(page, "#onOv .tbar #gear"), "gear in game top bar")

    if CASE.startswith("ui"):
        page.click("#gear")
        page.wait_for_timeout(250)
        for s in ["#sndOn", "#legalOn", "#coordOn", "#animOn", "#thm", "#pcs", "#gmAutoQ", "#gmCfL", "#gmCfD", "#gmZen"]:
            exp(vis(page, s) or vis(page, f"label:has({s})"), "shows " + s)
        for s in ["#ntfOn", "#arrOpts", "#eloOpts", "#popSeg", "#langSeg", "#gTabs", "#bExport"]:
            exp(not (vis(page, s) or vis(page, f"label:has({s})")), "hides " + s)
        gm = page.locator("#gearMenu").bounding_box()
        vw, vh = VIEW["viewport"]["width"], VIEW["viewport"]["height"]
        exp(gm and gm["x"] >= 0 and gm["x"] + gm["width"] <= vw + 1 and gm["y"] >= 0, "menu on screen", str(gm))
        ys = page.evaluate("()=>['coordOn','legalOn','sndOn','animOn','thm','pcs','gmAutoQ','gmCfL','gmCfD','gmZen'].map(i=>document.getElementById(i).getBoundingClientRect().top)")
        exp(ys == sorted(ys), "switches first, then colour and pieces, playing options last", str(ys))
        page.screenshot(path=os.path.join(OUT, CASE + "-menu.png"))
        # flip
        first = lambda: page.evaluate("()=>document.querySelector('#onBoard .sq').dataset.s")
        order = lambda: page.evaluate("()=>{const a=document.querySelector('#onTop'),b=document.querySelector('#onBot');return !!(a.compareDocumentPosition(b)&4)}")
        exp(first() == "a8" and order(), "normal orientation", first())
        page.click("#gear")
        bx = page.evaluate("()=>[...document.querySelectorAll('#onNav button')].map(b=>{const r=b.getBoundingClientRect();return [Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)]})")
        exp(len(bx) == 5 and len({(x[1], x[3]) for x in bx}) == 1 and min(x[2] for x in bx) >= 44 and min(x[3] for x in bx) >= 36 and bx[-1][0] + bx[-1][2] <= vw, "flip is in the arrows row, all easy to tap", str(bx))
        page.click("#onFlip")
        page.wait_for_timeout(400)
        exp(first() == "h1", "flipped board", first())
        exp(not order(), "bars swapped")
        page.screenshot(path=os.path.join(OUT, CASE + "-flip.png"))
        page.click("#onFlip"); page.wait_for_timeout(300)
        exp(first() == "a8" and order(), "flip back")
        # zen
        exp(vis(page, "#onBot .onCap"), "captured row visible before zen")
        page.click("#gear"); page.click("#gmZen"); page.wait_for_timeout(200)
        exp(not vis(page, "#onBot .onCap") and not vis(page, "#onChat") and not vis(page, ".pRt"), "zen hides captures, chat, ratings")
        exp(page.evaluate("localStorage.getItem('ot.zen')") == "1", "zen saved")
        page.click("#gmZen"); page.click("#gear")
        # confirm on (default): one tap does nothing
        page.wait_for_timeout(200)
        page.click("#onDraw"); page.wait_for_timeout(300)
        exp(not any("/draw/" in u for u in posted), "draw needs second tap", page.inner_text("#onDraw"))
        page.click("#onRes2"); page.wait_for_timeout(300)
        exp(not any("/resign" in u for u in posted), "resign needs second tap")
        page.click("#onRes2"); page.wait_for_timeout(400)
        exp(any("/resign" in u for u in posted), "second tap resigns")
        posted.clear()
        exp(page.locator("#gmConf, #gmLowT").count() == 0, "confirm and beeps are not settings")
        page.wait_for_timeout(3200)
        page.click("#onDraw"); page.click("#onDraw"); page.wait_for_timeout(400)
        exp(any("/draw/" in u for u in posted), "second tap offers draw")
        # legal moves off: no dots
        page.click("#gear"); page.click("#legalOn"); page.click("#gear")
        page.click('#onBoard [data-s="g1"]'); page.wait_for_timeout(200)
        exp(page.locator("#onBoard .dot").count() == 0, "no legal-move dots when off")
        page.click("#gear"); page.click("#legalOn"); page.click("#gear")
        page.click('#onBoard [data-s="g1"]'); page.click('#onBoard [data-s="g1"]'); page.wait_for_timeout(200)
        page.click('#onBoard [data-s="b1"]'); page.wait_for_timeout(200)
        exp(page.locator("#onBoard .dot").count() > 0, "dots back when on")

    elif CASE == "promo":
        page.click('#onBoard [data-s="b7"]'); page.wait_for_timeout(200)
        page.click('#onBoard [data-s="a8"]'); page.wait_for_timeout(500)
        exp(page.locator(".pPick").count() == 0, "no promotion picker with auto-queen")
        exp(any("/move/b7a8q" in u for u in posted), "promoted to queen", str(posted))

    elif CASE == "low":
        page.wait_for_timeout(1500)
        f = page.evaluate("window.__osc.map(x=>x[1])")
        exp(f.count(1175) == 2 and f.count(1480) == 0, "two beeps under 10 s", str(f))
        page.wait_for_timeout(5000)
        f = page.evaluate("window.__osc.map(x=>x[1])")
        exp(f.count(1175) == 2 and f.count(1480) == 3, "three beeps under 5 s", str(f))

    elif CASE == "back":
        # leaving the game screen puts the gear back on the main page, with the main menu's own items
        page.evaluate("()=>{document.querySelector('#onClose').click()}"); page.wait_for_timeout(300)
        if not page.locator("#onOv").is_hidden():
            page.evaluate("()=>{document.querySelector('#onOv').hidden=true}"); page.wait_for_timeout(200)
        exp(page.evaluate("!document.querySelector('#onOv #gearW') && !!document.querySelector('#gearW') && !document.querySelector('#gearW').classList.contains('inGm')"), "gear back on main page")
        page.evaluate("()=>{const l=document.querySelector('#landing');if(l&&l.open)l.close();document.querySelector('#gear').click()}"); page.wait_for_timeout(200)
        exp(not vis(page, "#gmAutoQ"), "main menu hides game items")
        exp(all(page.evaluate("([t,q])=>{document.querySelector('#gearMenu').tab(t);return document.querySelector(q).offsetHeight>0}", x) for x in (["b","#thm"],["e","#arrOpts"],["a","#langSeg"],["a","#sndOn"],["l","#bExport"])), "main menu keeps its items, in their tabs")

    exp(not err, "no console errors", str(err[:3]))
    b.close()
print("FAILS", fails)
