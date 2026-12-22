# Backup file carries all progress (puzzles, trainings, games, drills, ratings, vision, settings) and restore merges it.
# Serve the PARENT folder (both repos): python -m http.server <port>   ->   t306backup.py <port> Chesslopennings|Chesslopennings-test
from playwright.sync_api import sync_playwright
import json, os, sys, tempfile

PORT = sys.argv[1] if len(sys.argv) > 1 else "8792"
APP = sys.argv[2] if len(sys.argv) > 2 else "Chesslopennings"
URL = f"http://127.0.0.1:{PORT}/{APP}/"
fails = 0
errs = []


def exp(ok, label, extra=""):
    global fails
    if not ok:
        fails += 1
    print("ok  " if ok else "FAIL", APP, label, extra)


A = {
    "ot.lines.v1": json.dumps([{"id": "L1", "name": "Ruy Lopez", "side": "w", "moves": ["e4", "e5", "Nf3"]}]),
    "ot.pzR": "1789", "ot.pzN": "120",
    "ot.pzRuns": json.dumps([{"id": "r1", "name": "Forks", "side": "", "th": "", "op": "", "start": 1200, "elo": 1500, "best": 1550, "solved": 30, "failed": 5, "streak": 3, "bestStreak": 9, "log": [], "created": 1, "upd": 2}]),
    "ot.pzHist": json.dumps([{"id": "p2", "fen": "x", "mv": "e2e4", "r": 1500, "res": "ok", "t": 2000, "elo": 1789}, {"id": "p1", "fen": "x", "mv": "e2e4", "r": 1400, "res": "no", "t": 1000, "elo": 1770}]),
    "ot.games": json.dumps([{"id": "g1", "t": 5000, "san": ["e4"], "res": "1-0"}]),
    "ot.drills": json.dumps([{"id": "d1", "t": 3000, "nm": "Ruy Lopez", "f": "Ruy Lopez", "s": "w", "len": 3, "m": 0, "h": 0, "e": []}]),
    "ot.rating": json.dumps({"bullet": {"r": 1400, "n": 12}, "blitz": {"r": 1300, "n": 3}, "rapid": {"r": 1200, "n": 0}}),
    "ot.vision": json.dumps({"hs": {"co": 25}}),
    "ot.theme": "blue",
    "ot.liTok": "SECRET", "ot.bsnap": "snap",
}
B = {  # the other device: some of its own progress
    "ot.pzR": "1500", "ot.pzN": "10",
    "ot.pzHist": json.dumps([{"id": "p9", "fen": "x", "mv": "e2e4", "r": 1500, "res": "ok", "t": 9000, "elo": 1500}]),
    "ot.rating": json.dumps({"bullet": {"r": 1250, "n": 2}, "blitz": {"r": 1600, "n": 40}}),
    "ot.theme": "green",
}

with sync_playwright() as p:
    br = p.chromium.launch()

    def page_with(data, other_app_junk=False):
        ctx = br.new_context(viewport={"width": 1300, "height": 850}, accept_downloads=True)
        pg = ctx.new_page()
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(URL)
        pg.evaluate("(d)=>{localStorage.clear();for(const [k,v] of Object.entries(d))localStorage.setItem(k,v);}", data)
        if other_app_junk:  # the other app's keys on the same site must not leak in
            pg.evaluate("()=>{localStorage[location.pathname.includes('-test')?'ot.games':'tst.ot.games']='[{\"id\":\"OTHER\",\"t\":1}]';}")
        pg.goto(URL)
        pg.wait_for_selector("#landLinks button")
        pg.wait_for_timeout(1200)
        return pg

    a = page_with(A, True)
    with a.expect_download() as dl:
        a.evaluate("()=>document.querySelector('#bBackup').click()")
    path = os.path.join(tempfile.gettempdir(), f"t306-{APP}.json")
    dl.value.save_as(path)
    d = json.load(open(path, encoding="utf-8"))
    ls = d.get("ls", {})
    exp(d.get("v") == 2 and len(d["lines"]) == 1, "backup v2 with lines")
    for k in ["ot.pzR", "ot.pzN", "ot.pzRuns", "ot.pzHist", "ot.games", "ot.drills", "ot.rating", "ot.vision", "ot.theme"]:
        exp(k in ls, "backup has " + k)
    exp("ot.liTok" not in ls and "ot.bsnap" not in ls and "ot.lines.v1" not in ls, "no tokens/snapshots/duplicates")
    exp("OTHER" not in ls.get("ot.games", ""), "other app's keys not included", ls.get("ot.games", ""))
    exp(not any(k.startswith("tst.") for k in ls), "no tst. prefix in file")

    b = page_with(B)
    b.set_input_files("#restoreF", path)
    b.wait_for_timeout(1500)
    exp("Restoring" in b.evaluate("()=>document.querySelector('#bnote').textContent"), "restore note")
    b.wait_for_timeout(2500)
    b.wait_for_function("()=>window.APP_OK")
    b.wait_for_timeout(800)
    g = b.evaluate("()=>Object.fromEntries(['ot.pzR','ot.pzN','ot.pzRuns','ot.pzHist','ot.games','ot.drills','ot.rating','ot.vision','ot.theme','ot.liTok','ot.lines.v1'].map(k=>[k,localStorage.getItem(k)]))")
    exp(g["ot.pzR"] == "1789" and g["ot.pzN"] == "120", "puzzle rating from backup (more played)", g["ot.pzR"])
    h = json.loads(g["ot.pzHist"])
    exp([x["id"] for x in h] == ["p9", "p2", "p1"], "puzzle history merged newest first", [x["id"] for x in h])
    exp(json.loads(g["ot.pzRuns"])[0]["name"] == "Forks", "trainings restored")
    exp(json.loads(g["ot.games"])[0]["id"] == "g1", "games restored")
    exp(json.loads(g["ot.drills"])[0]["id"] == "d1", "drills restored")
    r = json.loads(g["ot.rating"])
    exp(r["bullet"]["n"] == 12 and r["blitz"]["n"] == 40 and "rapid" in r, "ratings: more games wins", g["ot.rating"])
    exp(json.loads(g["ot.vision"])["hs"]["co"] == 25, "vision restored")
    exp(g["ot.theme"] == "blue", "the backup's settings come back")
    exp("Backup restored" in b.inner_text("#bkCard"), "card after the restart", b.inner_text("#bkCard").replace("\n", " "))
    exp(g["ot.liTok"] is None, "no token restored")
    exp(len(json.loads(g["ot.lines.v1"] or "[]")) == 1, "lines restored")
    # restoring the same file again changes nothing and does not reload
    b.set_input_files("#restoreF", path)
    b.wait_for_timeout(1200)
    exp("already had everything" in b.inner_text("#bkCard"), "second restore: nothing new", b.inner_text("#bkCard").replace("\n", " "))
    b.click("#bkCard .x")
    exp(b.locator("#bkCard").count() == 0, "X closes the card")
    # Learn shows the restored puzzle rating
    b.evaluate("()=>document.querySelector('#appNav [data-tab=learn]').click()")
    b.wait_for_selector("#learn:not([hidden]) .learnStats")
    exp("1789" in b.inner_text("#learn .learnStats"), "Learn shows restored rating")
    # everything the app can hold, saved and brought back on a new device
    J = json.dumps
    full = {**A, "ot.lines.v1": J([{"id": "L1", "name": "Ruy Lopez", "side": "w", "moves": ["e4", "e5", "Nf3"], "created": 5}, {"id": "L2", "name": "Caro", "side": "b", "moves": ["e4", "c6"], "created": 6}]),
        "ot.notes": J({"n1": "my note"}), "ot.flags": J({"w|e4": 5}), "ot.marks": J({"m1": {"a": [["e2", "e4"]], "s": []}}), "ot.miss": J({"L1x": [1, 2]}), "ot.merges": J([{"id": "m1", "name": "Mine", "side": "w", "fams": ["Ruy Lopez", "Italian Game"]}]),
        "ot.games": J([{"id": "imp1", "t": 6000, "src": "import", "w": "a", "b": "b", "san": ["e4", "e5"], "res": "1-0", "col": "w"}, {"id": "d:1", "t": 5000, "src": "direct", "w": "a", "b": "b", "col": "w", "san": ["e4"], "res": "1-0", "acc": [90, 80], "rep": {"v": 2, "s": "zz"}}]),
        "ot.drillSets": J([{"id": "s1", "t": 3000, "ids": ["L1"]}]), "ot.friends": J([{"id": "FRIEND", "name": "Ana", "t": 1}]), "ot.fid": "ABC234", "ot.handle": "me", "ot.prof": J({"name": "Me", "pic": "", "t": 5}), "ot.gmMe": J({"chess.com": "me"}),
        "ot.ccGames": J({"u": "me", "list": []}), "ot.pzSeen": J(["p1", "p2"]), "ot.ratedG": J(["g1"]), "ot.vision": J({"hs": {"c|w": 25}, "ht": {"c|w": 27}, "mode": "m", "side": "b", "lab": False}), "ot.pz": J({"lo": 1000, "hi": 1600}), "ot.pzRun": "r1",
        "ot.pieces": "cubist", "ot.sound": "0", "ot.legal": "0", "ot.coords": "0", "ot.anim": "0", "ot.eln": "0", "ot.ebar": "0", "ot.arrMe": "pop", "ot.arrThem": "off", "ot.elo": "1000,1200", "ot.eloT": "1400,1600", "ot.spd": "blitz", "ot.popSrc": "app", "ot.autoQ": "1", "ot.zen": "1", "ot.cfmL": "1", "ot.cfmD": "0", "ot.lang": "es", "ot.exOpen": "1"}
    a = page_with(full)
    a.evaluate("()=>{window.showOpenFilePicker=o=>{window.__o=o;return Promise.reject(new DOMException('x','AbortError'))}}")
    with a.expect_download() as dl:
        a.evaluate("()=>document.querySelector('#bBackup').click()")
    dl.value.save_as(path)
    t = a.inner_text("#bkCard")
    exp(all(x in t for x in ["Copia guardada", dl.value.suggested_filename, "2 líneas", "1 partida jugada", "1 partida importada", "2 puzles", "1 amigo"]), "card says what was saved", t.replace("\n", " "))
    bx = a.locator("#bkCard").bounding_box()
    exp(bx["x"] + bx["width"] > 1280 and bx["y"] < 80, "top right", str(bx))
    a.screenshot(path=os.path.join(tempfile.gettempdir(), f"t306-{APP}-card.png"))
    a.click("#bkCard .o")
    exp(a.evaluate("()=>window.__o&&window.__o.startIn") == "downloads", "Open folder")
    a.wait_for_timeout(6000)
    exp(a.locator("#bkCard").is_visible(), "stays until closed")
    a.click("#bkCard .x")
    n = page_with({})
    n.set_input_files("#restoreF", path)
    n.wait_for_timeout(5500)
    q = n.evaluate("()=>{const o={};for(const k of Object.keys(localStorage)){const p=location.pathname.includes('-test')?'tst.':'';if(k.startsWith(p+'ot.'))o[k.slice(p.length)]=localStorage.getItem(k.slice(p.length));}return o;}")
    for k, v in full.items():
        if k in ("ot.liTok", "ot.bsnap", "ot.lines.v1", "ot.merges"):
            continue
        w = q.get(k)
        try:
            same = json.loads(v) == json.loads(w)
        except Exception:
            same = v == w
        exp(same, "new device: " + k, "" if same else f"{v} -> {w}")
    exp([(x["name"], x["side"], x["moves"], x["created"]) for x in json.loads(q["ot.lines.v1"])] == [("Ruy Lopez", "w", ["e4", "e5", "Nf3"], 5), ("Caro", "b", ["e4", "c6"], 6)], "new device: lines")
    exp(json.loads(q["ot.merges"])[0]["fams"] == ["Ruy Lopez", "Italian Game"], "new device: merged openings")
    n.screenshot(path=os.path.join(tempfile.gettempdir(), f"t306-{APP}-new.png"))
    # a device that has the game without its analysis, a better record and a friend: keeps its own, takes the analysis
    m = page_with({"ot.games": J([{"id": "d:1", "t": 5000, "src": "direct", "w": "a", "b": "b", "col": "w", "san": ["e4"], "res": "1-0"}]), "ot.vision": J({"hs": {"c|w": 30, "m|w": 4}, "ht": {"c|w": 31, "m|w": 5}}), "ot.friends": J([{"id": "OTHERF", "name": "Leo", "t": 1}]), "ot.fid": "ZZZ999"})
    m.set_input_files("#restoreF", path)
    m.wait_for_timeout(5500)
    q = m.evaluate("()=>Object.fromEntries(['ot.games','ot.vision','ot.friends','ot.fid'].map(k=>[k,localStorage.getItem(k)]))")
    gs = json.loads(q["ot.games"])
    exp(len(gs) == 2 and next(x for x in gs if x["id"] == "d:1").get("rep"), "analysis joined to the game")
    exp(json.loads(q["ot.vision"])["hs"] == {"c|w": 30, "m|w": 4}, "best record kept", q["ot.vision"])
    exp(len(json.loads(q["ot.friends"])) == 2 and q["ot.fid"] == "ZZZ999", "friends joined, own code kept")
    # messages on the board
    m.evaluate("()=>{document.querySelector('#bkCard')?.remove();const l=document.querySelector('#landing');if(l.open)l.close();}")
    m.wait_for_timeout(300)
    on = lambda: m.evaluate("()=>document.querySelector('#bnote').classList.contains('on')")
    say = lambda: (m.click("#gear"), m.click("#gTabs [data-g=l]"), m.click("#bExport"), m.wait_for_timeout(300))
    say()
    exp(on(), "a message on the board")
    m.wait_for_timeout(3300)
    exp(on() and m.evaluate("()=>+getComputedStyle(document.querySelector('#bnote')).opacity") == 1, "still readable after 3.6 s")
    m.wait_for_timeout(2500)
    exp(not on(), "gone after a while")
    say()
    m.keyboard.press("ArrowRight")
    exp(not on(), "going on with the moves takes it away")
    exp(not errs, "no page errors", " | ".join(errs[:3]))
    br.close()
print("FAILS", fails)
