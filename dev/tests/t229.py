# Signing in with Google keeps the unsigned friend list and friend code.
from playwright.sync_api import sync_playwright
import json, os, subprocess, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PORT = sys.argv[1] if len(sys.argv) > 1 else "8767"
MODE = sys.argv[2] if len(sys.argv) > 2 else "phone"
OUT = os.path.join(os.path.dirname(__file__), "t229-out")
os.makedirs(OUT, exist_ok=True)
fails = 0


def exp(ok, label, extra=""):
    global fails
    if ok:
        print("ok  ", MODE, label, extra)
    else:
        fails += 1
        print("FAIL", MODE, label, extra)


FRIENDS = [
    {"id": "AAAAAA", "name": "Ana", "t": 1},
    {"id": "BBBBBB", "name": "Luis", "t": 2},
]


def node_bin():
    from shutil import which
    found = which("node")
    if found:
        return found
    for p in [
        r"C:\Users\comer\AppData\Local\Temp\chess-google-tools\node-v22.17.0-win-x64\node.exe",
        r"C:\Users\comer\AppData\Local\Python\pythoncore-3.15-64\Lib\site-packages\playwright\driver\node.exe",
    ]:
        if os.path.exists(p):
            return p
    return "node"


def open_friends(page):
    page.goto(f"http://localhost:{PORT}/", wait_until="domcontentloaded")
    page.wait_for_selector("#landLinks button")
    page.wait_for_timeout(800)
    page.evaluate(
        """() => {
          const i = ['home','tree','play','learn','profile'].indexOf('profile');
          document.querySelectorAll('#landLinks button')[i].click();
        }"""
    )
    page.wait_for_timeout(500)
    page.click("#prFr")
    page.wait_for_selector("#frOv")
    page.wait_for_timeout(300)


r = subprocess.run(
    [node_bin(), os.path.join(os.path.dirname(__file__), "t229merge.js"), os.path.join(ROOT, "account.js")],
    capture_output=True,
    text=True,
)
print(r.stdout, end="")
if r.returncode:
    fails += 1
    print("FAIL merge-script", r.stderr)

with sync_playwright() as p:
    browser = p.chromium.launch()
    if MODE == "pc":
        ctx = browser.new_context(viewport={"width": 1366, "height": 768})
    elif MODE == "land":
        ctx = browser.new_context(viewport={"width": 844, "height": 390}, is_mobile=True, has_touch=True)
    else:
        ctx = browser.new_context(viewport={"width": 393, "height": 852}, is_mobile=True, has_touch=True)
    page = ctx.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.add_init_script(
        "localStorage.setItem('ot.fid','LOCAL1');"
        "localStorage.setItem('ot.friends', %s);"
        "localStorage.setItem('ot.prof', JSON.stringify({name:'Pinche'}));"
        % repr(json.dumps(FRIENDS))
    )
    open_friends(page)
    text = page.locator("#frBody").inner_text()
    exp("Ana" in text and "Luis" in text, "unsigned friends stay listed")
    fid = page.evaluate("() => localStorage.getItem('ot.fid')")
    names = page.evaluate("() => JSON.parse(localStorage.getItem('ot.friends')||'[]').map(x=>x.id).sort().join()")
    exp(fid == "LOCAL1", "unsigned fid stays", fid)
    exp(names == "AAAAAA,BBBBBB", "unsigned friend ids stay", names)
    page.screenshot(path=os.path.join(OUT, f"{MODE}-friends.png"), full_page=True)
    exp(not errors, "no page errors", "; ".join(errors[:3]))
    browser.close()

print("FAILS", fails)
sys.exit(1 if fails else 0)
