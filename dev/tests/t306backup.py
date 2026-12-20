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
    note = b.inner_text("#bnote")
    exp("Reloading" in note, "restore note", note.replace("\n", " "))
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
    exp(g["ot.theme"] == "green", "this device's setting kept")
    exp(g["ot.liTok"] is None, "no token restored")
    exp(len(json.loads(g["ot.lines.v1"] or "[]")) == 1, "lines restored")
    # restoring the same file again changes nothing and does not reload
    b.set_input_files("#restoreF", path)
    b.wait_for_timeout(1200)
    exp("Reloading" not in b.inner_text("#bnote"), "second restore: nothing new")
    # Learn shows the restored puzzle rating
    b.evaluate("()=>document.querySelector('#appNav [data-tab=learn]').click()")
    b.wait_for_selector("#learn:not([hidden]) .learnStats")
    exp("1789" in b.inner_text("#learn .learnStats"), "Learn shows restored rating")
    exp(not errs, "no page errors", " | ".join(errs[:3]))
    br.close()
print("FAILS", fails)
