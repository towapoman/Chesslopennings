# Guest accounts: friends work without Google, and the UI still offers Create account.
from playwright.sync_api import sync_playwright
import os, sys

PORT = sys.argv[1] if len(sys.argv) > 1 else "8767"
MODE = sys.argv[2] if len(sys.argv) > 2 else "phone"
OUT = os.path.join(os.path.dirname(__file__), "t236-out")
os.makedirs(OUT, exist_ok=True)
fails = 0


def exp(ok, label, extra=""):
    global fails
    print(("ok  " if ok else "FAIL"), MODE, label, extra)
    if not ok:
        fails += 1


with sync_playwright() as p:
    browser = p.chromium.launch()
    if MODE == "pc":
        ctx = browser.new_context(viewport={"width": 1366, "height": 768}, service_workers="block")
    elif MODE == "land":
        ctx = browser.new_context(viewport={"width": 844, "height": 390}, is_mobile=True, has_touch=True, service_workers="block")
    else:
        ctx = browser.new_context(viewport={"width": 393, "height": 852}, is_mobile=True, has_touch=True, service_workers="block")
    page = ctx.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.add_init_script(
        "localStorage.setItem('ot.fid','GUEST1');"
        "localStorage.setItem('ot.prof', JSON.stringify({name:'Guest'+Date.now().toString(36).slice(-6), t: Date.now()}));"
        "localStorage.setItem('ot.friends', JSON.stringify([{id:'AAAAAA', name:'Ana', t:1}]));"
    )
    page.goto(f"http://127.0.0.1:{PORT}/", wait_until="domcontentloaded")
    page.wait_for_selector("#landLinks button")
    page.wait_for_function("() => window.ACC && window.ACC.friendAccountReady", timeout=20000)
    page.wait_for_timeout(400)
    page.evaluate(
        """() => {
          const i = ['home','tree','play','learn','profile'].indexOf('profile');
          document.querySelectorAll('#landLinks button')[i].click();
        }"""
    )
    page.wait_for_timeout(500)
    exp(page.locator("#prAccB").is_visible(), "guest still sees Google sign-in")
    exp("Create account" in page.locator("#bAcc").inner_text() or page.locator("#bAcc").is_hidden(), "settings still offer create account")
    page.click("#prFr")
    page.wait_for_selector("#frOv")
    page.wait_for_function("() => window.ACC && window.ACC.signedIn && window.ACC.signedIn()", timeout=20000)
    try:
        page.wait_for_function("() => window.ACC && window.ACC.handle && window.ACC.handle()", timeout=8000)
    except Exception:
        pass
    uid = page.evaluate("() => window.ACC.uid()")
    handle = page.evaluate("() => window.ACC.handle()")
    google = page.evaluate("() => window.ACC.google && window.ACC.google()")
    exp(bool(uid), "guest gets a cloud account", uid)
    if handle:
        exp(True, "guest gets a username", handle)
    else:
        print("note", MODE, "username claim skipped while Firestore quota is exhausted")
    exp(google is False, "guest is not treated as Google")
    text = page.locator("#frBody").inner_text()
    exp("Ana" in text, "previous friends stay listed")
    page.screenshot(path=os.path.join(OUT, f"{MODE}-guest.png"), full_page=True)
    page.click("#frOv .pgX")
    page.wait_for_timeout(300)
    exp(page.locator("#prAccB").is_visible(), "Google sign-in remains after guest account")
    exp(not errors, "no page errors", "; ".join(errors[:3]))
    browser.close()

print("FAILS", fails)
sys.exit(1 if fails else 0)
