# Lichess not connected / disconnected / login expired: the app says so and offers to connect. Lichess is faked.
# python t320lilogin.py <port> phone|pc|land [en|es]
from playwright.sync_api import sync_playwright
import json, os, sys
PORT = sys.argv[1]; MODE = sys.argv[2] if len(sys.argv) > 2 else "phone"; LANG = sys.argv[3] if len(sys.argv) > 3 else "en"
B = f"http://127.0.0.1:{PORT}/"; OUT = os.environ.get("OUT")
VP = {"phone": (412, 860), "pc": (1366, 768), "land": (860, 412)}[MODE]
EXP = "expired" if LANG == "en" else "caducado"
WRONG = ("another tab", "otra pestaña", "401")
FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR"
PLAYING = {"nowPlaying": [{"gameId": "abcd1234", "fen": FEN, "color": "white", "speed": "correspondence", "isMyTurn": True, "opponent": {"username": "Rival"}, "secondsLeft": 80000}]}
FULL = {"type": "gameFull", "speed": "correspondence", "white": {"id": "me", "name": "me"}, "black": {"id": "rival", "name": "Rival"}, "state": {"type": "gameState", "moves": "", "status": "started"}}
CHAT = "()=>[...document.querySelectorAll('#onOv input')].some(e=>e.offsetWidth&&/Mes?sa(ge|je)/.test(e.placeholder))"
dead = False; fails = 0; errs = []

def exp(ok, label, extra=""):
    global fails
    fails += not ok
    print("ok  " if ok else "FAIL", MODE, LANG, label, "" if ok else extra)

def li(r):
    h = {"access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*"}
    u = r.request.url
    if r.request.method == "OPTIONS": return r.fulfill(status=204, headers=h)
    if "/token/test" in u:
        t = r.request.post_data
        return r.fulfill(status=200, headers=h, body=json.dumps({t: None if dead else {"scopes": "board:play,challenge:write"}}))
    if dead or "tok1" not in r.request.headers.get("authorization", ""): return r.fulfill(status=401, headers=h, body='{"error":"No such token"}')
    b = json.dumps(PLAYING) if "/playing" in u else '{"id":"me","username":"me"}' if u.endswith("/api/account") else json.dumps(FULL) + "\n" if "/game/stream/" in u else "[]" if "/chat" in u else ""
    r.fulfill(status=200, headers=h, body=b)

def new(b, tok, scope=True):
    global dead
    dead = False
    c = b.new_context(viewport={"width": VP[0], "height": VP[1]}, service_workers="block")
    c.add_init_script("if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem('ot.lang','%s');%s%s}" % (LANG, "localStorage.setItem('ot.liTok','tok1');" if tok else "", "localStorage.setItem('ot.liScope','play');" if tok and scope else ""))
    c.route("**/*", lambda r: r.continue_() if r.request.url.startswith(B) else li(r) if "lichess" in r.request.url else r.abort())
    p = c.new_page(); p.on("pageerror", lambda e: errs.append(str(e)))
    p.goto(B, wait_until="domcontentloaded"); p.wait_for_timeout(2500); return p

def js(p, s): return p.evaluate(s)
def click(p, sel, ms=1500): js(p, f"()=>document.querySelector('{sel}').click()"); p.wait_for_timeout(ms)
def play(p): js(p, "()=>document.querySelector('#landing')?.close?.()"); click(p, "#bOnline", 2000)
def side(p): return js(p, "()=>document.querySelector('#onSide').innerText")
def shot(p, n):
    if OUT: p.screenshot(path=f"{OUT}/{MODE}-{LANG}-{n}.png")
def gate(p, label):
    t = side(p)
    exp(EXP in t and js(p, "()=>document.querySelectorAll('#onCon').length") == 1 and not any(w in t for w in WRONG) and "Rival" not in t and not js(p, CHAT), label, t); shot(p, label.replace(" ", "_"))

with sync_playwright() as pw:
    b = pw.chromium.launch()
    p = new(b, False); play(p); exp(EXP not in side(p) and not p.locator("#onCon").count(), "never connected: Play screen as always", side(p))
    click(p, "#liB", 300); exp(p.locator("#onCon").count() == 1 and EXP not in side(p), "never connected: Lichess screen offers to connect", side(p))
    p = new(b, True); play(p); exp("Rival" in side(p) and EXP not in side(p), "connected: daily game listed", side(p))
    click(p, "[data-dly]", 1500); exp(js(p, "()=>document.querySelector('#onOv').classList.contains('inGame')"), "connected: daily game opens")
    p = new(b, True); play(p); click(p, "#onClose", 300); click(p, "#bLichess", 500); play(p)
    exp("Rival" not in side(p) and EXP not in side(p), "disconnected: no old daily games", side(p))
    p = new(b, True); play(p); dead = True; click(p, "[data-dly]", 5000); gate(p, "expired opening a daily game")
    p = new(b, True); play(p); click(p, "[data-dly]", 1200); dead = True; p.wait_for_timeout(5000); gate(p, "expired during a daily game")
    p = new(b, True); play(p); dead = True; click(p, "#liB", 300); click(p, "#onSeek", 1500); gate(p, "expired searching")
    p = new(b, True); dead = True; play(p); gate(p, "expired before Play")
    click(p, "#liB", 300); gate(p, "expired before Play then Lichess")
    p = new(b, True, False); dead = True; play(p); gate(p, "expired old login")
    # the computer still plays, and a login that comes back takes the notice away
    p = new(b, True); dead = True; play(p); click(p, "#botB", 300); click(p, "#botNew", 1500); exp(js(p, "()=>document.querySelector('#onOv').classList.contains('inGame')"), "expired: can still play the computer")
    p = new(b, True); dead = True; play(p); dead = False
    js(p, "()=>{localStorage.setItem('ot.liTok','tok1');localStorage.setItem('ot.liScope','play');document.dispatchEvent(new Event('visibilitychange'))}"); p.wait_for_timeout(2000)
    exp("Rival" in side(p) and EXP not in side(p), "connected again: games back, notice gone", side(p))
    # reaching Lichess's sign-in page
    p = new(b, True); dead = True; play(p); js(p, "()=>document.querySelector('#onCon').click()"); p.wait_for_timeout(1500); exp("lichess.org/oauth" in p.url, "button goes to Lichess", p.url)
    b.close()
exp(not errs, "no page errors", errs[:3])
sys.exit(1 if fails else 0)
