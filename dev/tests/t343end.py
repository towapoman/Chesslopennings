# The end of a game and Back: VICTORY closes alone with Back and with Esc, then the report, then out of the game; Back in the app opened from a link; the word Reset fits.
# python t343end.py <port>
import sys,os,re
PORT=sys.argv[1];f=os.path.join(os.path.dirname(os.path.abspath(__file__)),'t313fanfare.py')
sys.argv=['x',PORT,'win'];exec(open(f,encoding='utf-8').read().split('with sync_playwright() as p:')[0].replace('os.path.abspath(__file__)','f'))
F=0
def ok(v,t):
    global F;print(('ok   ' if v else 'FAIL ')+t,flush=True);F+=not v
with sync_playwright() as p:
    b=p.chromium.launch()
    for how in('Back','Esc'):
        pg=b.new_context(viewport={"width":393,"height":851},is_mobile=True,has_touch=True,service_workers="block").new_page();err=[];pg.on("pageerror",lambda e:err.append(e.message))
        pg.route("https://lichess.org/**",handle);pg.route("https://explorer.lichess.ovh/**",handle);n[0]=0
        pg.add_init_script("localStorage.setItem('ot.lang','es');localStorage.setItem('ot.liTok','test-token');localStorage.setItem('ot.liScope','play');")
        pg.goto(f'http://localhost:{PORT}/');pg.wait_for_timeout(1500);pg.evaluate("()=>document.querySelector('#landBoard').click()");pg.wait_for_timeout(2500);pg.evaluate("()=>document.querySelector('#bOnline').click()");pg.wait_for_selector('.epic',timeout=20000);pg.wait_for_timeout(800)
        st=lambda:pg.evaluate("()=>[!!document.querySelector('.epic:not(.out)'),!!document.querySelector('#onRp'),!document.querySelector('#onOv').hidden].map(Number).join('')")
        r=[st()]
        for i in range(3):pg.evaluate('()=>{history.back()}') if how=='Back' else pg.keyboard.press('Escape');pg.wait_for_timeout(800);r.append(st())
        ok(r==['101','011','001','000'],f'{how}: VICTORY, report, game, out {r}');ok(not err,'no errors '+str(err));pg.context.close()
    S="()=>[document.querySelector('#landing').open,!document.querySelector('#onOv').hidden||document.querySelector('#appNav .on')?.dataset.tab!=='home']"
    for q in('?p=ABCDEF','?fr=1','?profile=somebody','?f=ABCDEF'):
        c=b.new_context(viewport={'width':393,'height':851},has_touch=True,is_mobile=True,service_workers='block');c.route(re.compile(r'^https?://(?!localhost)'),lambda r:r.abort());g=c.new_page();g.goto('about:blank');g.goto(f'http://localhost:{PORT}/{q}');g.wait_for_timeout(2500);g.touchscreen.tap(200,300);g.wait_for_timeout(300);a=g.evaluate(S);menu=False
        try:
            for i in range(4):
                g.evaluate('()=>{setTimeout(()=>history.back(),0)}');g.wait_for_timeout(900)
                if g.evaluate(S)[0]:menu=True;break
        except Exception:pass
        ok(a[1] and menu,f'opened from a link {q}: Back goes to the board and the menu, not out of the app');c.close()
    for l in('es','en'):
        for w,h in((320,640),(393,851),(851,393),(1024,768),(1366,768)):
            c=b.new_context(viewport={'width':w,'height':h},service_workers='block');c.add_init_script("localStorage.setItem('ot.lang','%s')"%l);g=c.new_page();g.goto(f'http://localhost:{PORT}/');g.wait_for_timeout(900);g.evaluate("document.querySelector('#landing').close()");g.wait_for_timeout(500)
            r=g.evaluate("""()=>{const e=document.querySelector('#bReset'),r=document.createRange();r.selectNodeContents(e);const t=r.getBoundingClientRect(),q=e.getBoundingClientRect();return [Math.round(t.left-q.left),Math.min(...[...document.querySelectorAll('#nav button')].filter(x=>x.offsetParent).map(x=>Math.round(x.getBoundingClientRect().width))),document.documentElement.scrollWidth-innerWidth]}""")
            ok(r[0]>=3 and r[1]>=30 and r[2]<=0,f'{l} {w}x{h}: Reset fits in its button, none too narrow {r}');c.close()
    print('FAILS',F);b.close()
