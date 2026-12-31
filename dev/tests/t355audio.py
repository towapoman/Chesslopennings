# The phone's audio is opened only to play a sound: never on a touch, never with the sound off (it could stop Spotify in the car).
# python t355audio.py <port> [app path, default /]. Expect FAILS 0.
import sys, os
from playwright.sync_api import sync_playwright
port = sys.argv[1]; path = sys.argv[2] if len(sys.argv) > 2 else ''; F = 0
def ok(v, t, x=''):
    global F; print('ok  ' if v else 'FAIL', t, x, flush=True); F += not v
WRAP = """window.__ac=[];const R=window.AudioContext;window.AudioContext=window.webkitAudioContext=class extends R{constructor(...a){super(...a);__ac.push(this);}};
window.__st=0;const o=AudioScheduledSourceNode.prototype.start;for(const P of [OscillatorNode,AudioBufferSourceNode]){const s=P.prototype.start;P.prototype.start=function(...a){if(!(this.context instanceof OfflineAudioContext))window.__st++;return s.apply(this,a);};}"""
IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.environ.get('CHROME') or None)
    def case(name, off=False, ios=False):
        d = dict(pw.devices['Pixel 5'])
        if ios: d['user_agent'] = IOS
        c = b.new_context(**d, service_workers='block')
        c.add_init_script(WRAP + ("localStorage.setItem('ot.sound','0');" if off else '') + ("Object.defineProperty(navigator,'audioSession',{value:{type:'auto'}});" if ios else ''))
        p = c.new_page(); er = []; p.on('pageerror', lambda e: er.append(str(e)))
        p.goto(f'http://localhost:{port}/{path}'); p.wait_for_selector('#landLinks button'); p.wait_for_timeout(1000)
        n = lambda: p.evaluate('[__ac.filter(c=>c.state!=="closed").length,__st]')
        ok(n() == [0, 0], name + ': nothing on opening', n())
        p.evaluate("()=>{const l=document.querySelector('#landing');if(l.open)l.close()}")
        p.touchscreen.tap(200, 5); p.wait_for_timeout(200)
        t = n(); ok(t[0] == (1 if ios and not off else 0), name + ': after a touch', t)
        if ios: ok(p.evaluate('navigator.audioSession.type') == 'ambient', name + ': mixes with other music')
        for q in ('e2', 'e4'): p.locator(f'#board [data-s="{q}"]').tap(force=True); p.wait_for_timeout(250)
        p.wait_for_timeout(300); m = n(); ok(p.locator('#board [data-s="e4"] .pc').count() == 1, name + ': the move is made')
        if off: ok(m == [0, 0], name + ': a move opens nothing', m)
        else: ok(m[0] == 1 and m[1] > t[1] and p.evaluate('__ac[0].state') == 'running', name + ': the move sounds', m)
        # the switch: off lets go of the audio, on brings the sound back
        sw = lambda v: p.evaluate("v=>{const x=document.querySelector('#sndOn');x.checked=v;x.onchange({target:x});}", v)
        if not off:
            sw(False); p.wait_for_timeout(200); ok(n()[0] == 0, name + ': switched off, audio closed', n())
            k = n()[1]; p.touchscreen.tap(200, 5)
            for q in ('e7', 'e5'): p.locator(f'#board [data-s="{q}"]').tap(force=True); p.wait_for_timeout(250)
            ok(n() == [0, k], name + ': stays closed', n())
        k = n()[1]; sw(True); p.wait_for_timeout(200); ok(n()[0] == 1 and n()[1] > k, name + ': switched on, it sounds', n())
        ok(not er, name + ': no errors', er); c.close()
    case('sound on'); case('sound off', off=True); case('iPhone', ios=True); case('iPhone, sound off', off=True, ios=True)
    b.close()
print('FAILS', F); sys.exit(bool(F))
