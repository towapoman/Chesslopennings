# End-of-game sound (Lichess game mocked). Usage: python t313fanfare.py <port> win|loss|draw|off|bot|wav|lossoff [app path]
# lossoff: the trombone file cannot be loaded; bot: mate against the computer; win/loss/draw: that ending makes its own sound; off: silent with Sound off; wav: renders the fanfare to t313-out/win.wav
from playwright.sync_api import sync_playwright
import json, os, sys, base64
PORT, CASE = sys.argv[1], sys.argv[2]
APP = "/" + sys.argv[3] + "/" if len(sys.argv) > 3 else "/"
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "t311gameset.py"), encoding="utf-8").read()
FAKE = src.split('FAKE_AUDIO = """')[1].split('"""')[0].replace("f={};", "f={setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){}};")
fails = 0
def exp(ok, label, extra=""):
    global fails
    fails += not ok
    print("ok  " if ok else "FAIL", CASE, label, extra)
MATE = "e2e4 e7e5 d1h5 b8c6 f1c4 g8f6 h5f7"
FOOL = "f2f3 e7e5 g2g4 d8h4"
END = {"win": (MATE, "mate", "white"), "off": (MATE, "mate", "white"), "loss": (FOOL, "mate", "black"), "lossoff": (FOOL, "mate", "black"), "draw": ("e2e4 e7e5", "draw", None)}.get(CASE)
def js(r, o, t="application/json"): r.fulfill(status=200, content_type=t, body=o if isinstance(o, str) else json.dumps(o))
n = [0]
def handle(route):
    u, m = route.request.url, route.request.method
    if "/api/account" in u: js(route, {"id": "tester", "username": "tester"})
    elif "/api/token/test" in u: js(route, {"test-token": {"scopes": "board:play challenge:read challenge:write"}})
    elif "/api/users/status" in u: js(route, [])
    elif "/api/stream/event" in u: js(route, json.dumps({"type": "gameStart", "game": {"gameId": "abcd1234", "id": "abcd1234", "color": "white"}}) + "\n", "application/x-ndjson")
    elif "/api/board/game/stream/" in u:
        n[0] += 1
        if n[0] > 1: return
        mv, st, w = END
        s0 = {"type": "gameState", "moves": " ".join(mv.split()[:-1]), "wtime": 600000, "btime": 600000, "winc": 0, "binc": 0, "status": "started"}
        s1 = dict(s0, moves=mv, status=st, **({"winner": w} if w else {}))
        g = {"type": "gameFull", "id": "abcd1234", "rated": False, "variant": {"key": "standard"}, "speed": "rapid", "clock": {"initial": 600000, "increment": 0},
             "white": {"id": "tester", "name": "tester", "rating": 1500}, "black": {"id": "rival", "name": "rival", "rating": 1480}, "state": s0}
        js(route, json.dumps(g) + "\n" + json.dumps(s1) + "\n", "application/x-ndjson")
    elif u.rstrip("/").endswith("/chat") and m == "GET": js(route, [])
    else: js(route, {"ok": True})
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_context(viewport={"width": 393, "height": 851}, is_mobile=True, has_touch=True, service_workers="block").new_page()
    err = []
    pg.on("pageerror", lambda e: err.append(e.message))
    pg.route("https://lichess.org/**", handle); pg.route("https://explorer.lichess.ovh/**", handle)
    if CASE == "wav":
        import re
        html = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../index.html"), encoding="utf-8").read()
        fn = html[html.index("function winFanfare("):html.index("/* losing:")]
        r = pg.evaluate("""async src=>{const f=(0,eval)('('+src+')'),c=new OfflineAudioContext(2,44100*4,44100),n=c.createBuffer(1,22050,44100),d=n.getChannelData(0);
          for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;f(c,.02,n);const b=await c.startRendering(),L=b.getChannelData(0),R=b.getChannelData(1),o=new Int16Array(L.length*2);let pk=0;
          for(let i=0;i<L.length;i++){pk=Math.max(pk,Math.abs(L[i]),Math.abs(R[i]));o[2*i]=Math.max(-1,Math.min(1,L[i]))*32767;o[2*i+1]=Math.max(-1,Math.min(1,R[i]))*32767;}
          const rms=[];for(let k=0;k<20;k++){let s=0;for(let i=k*8820;i<(k+1)*8820;i++)s+=L[i]*L[i];rms.push(+Math.sqrt(s/8820).toFixed(3));}
          const u=new Uint8Array(o.buffer);let t='';for(let i=0;i<u.length;i+=8192)t+=String.fromCharCode(...u.subarray(i,i+8192));return {pk,rms,w:btoa(t)};}""", fn)
        out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "t313-out"); os.makedirs(out, exist_ok=True)
        import wave
        with wave.open(os.path.join(out, "win.wav"), "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(44100); w.writeframes(base64.b64decode(r["w"]))
        print("peak", round(r["pk"], 3), "loudness per 0.2 s", r["rms"])
        exp(.3 < r["pk"] < 1, "loud enough, no clipping"); exp(r["rms"][-1] < .01, "fades to silence")
    else:
        if CASE == "lossoff": pg.route("**/snd/womp.wav", lambda x: x.abort())
        REAL = "window.__osc=[];window.__buf=[];{const s=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){window.__buf.push(this.buffer.duration);return s.apply(this,a)};const o=OscillatorNode.prototype.start;OscillatorNode.prototype.start=function(...a){window.__osc.push([0,Math.round(this.frequency.value)]);return o.apply(this,a)};}"
        pg.add_init_script((REAL if "loss" in CASE else FAKE) + "localStorage.setItem('ot.liTok','test-token');localStorage.setItem('ot.liScope','play');" + ("localStorage.setItem('ot.sound','0');" if CASE == "off" else ""))
        if CASE == "bot":
            pg.add_init_script("localStorage.removeItem('ot.liTok');localStorage.setItem('ot.botG',JSON.stringify({k:'bot',id:'b1',lv:2,side:'w',san:['e4','e5','Bc4','Nc6','Qh5','Nf6'],t:Date.now()}));")
        pg.goto(f"http://localhost:{PORT}{APP}"); pg.wait_for_selector("#onOv.inGame" if CASE == "bot" else "#landLinks button"); pg.wait_for_timeout(800)
        if CASE == "bot":
            for q in ("h5", "f7"): pg.locator(f'#onBoard [data-s="{q}"]').click(force=True); pg.wait_for_timeout(200)
        else: pg.evaluate("() => [...document.querySelectorAll('#landLinks button')].find(b => /play|jugar/i.test(b.textContent)).click()")
        pg.wait_for_selector(".epic", timeout=10000); pg.wait_for_timeout(300)
        if "loss" in CASE: pg.wait_for_timeout(2500)
        f = pg.evaluate("window.__osc.map(x=>x[1])")
        exp(pg.locator(".epic." + ("win" if CASE in ("off", "bot") else CASE[:4])).count() == 1, "end screen")
        if CASE in ("win", "bot"): exp(f.count(1047) == 3 and len(f) > 40, "victory fanfare", len(f))
        if "loss" in CASE:
            n = [round(x, 2) for x in pg.evaluate("window.__buf") if 1.5 < x < 2.5]
            exp(len(n) == (CASE == "loss"), "real trombone, once" if CASE == "loss" else "no file: no trombone", n)
            exp((175 in f) == (CASE == "lossoff"), "low notes only without the file")
        if CASE == "draw": exp(f.count(523) == 2 and 784 not in f, "draw sound", f)
        if CASE == "off": exp(not f, "silent", f)
    exp(not err, "no errors", err)
    b.close()
print("FAILS", fails); sys.exit(bool(fails))
