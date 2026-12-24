# Checkmate animation, when things go wrong: a tap that skips it presses nothing, Back only skips it, graphics lost, opened in the background, Blind pieces, no graphics card, old key.
# python t342matefix.py <port> [tap back lost hid blind soft key]   (needs a graphics card)
import sys,json
from playwright.sync_api import sync_playwright
class A:
    def __init__(s,pw,port,m='pc',init='',lang='es',args=(),routes=True):
        s.port=port;s.m=m;s.b=pw.chromium.launch(channel='chromium',args=['--enable-gpu','--use-angle=d3d11','--autoplay-policy=no-user-gesture-required',*args])
        s.c=s.b.new_context(**({'viewport':{'width':1366,'height':768}} if m=='pc' else pw.devices['Pixel 5']),service_workers='block')
        s.c.add_init_script("if(!localStorage.getItem('ot.lang'))localStorage.setItem('ot.lang','%s');"%lang+init)
        s.p=s.c.new_page();s.er=[];s.p.on('pageerror',lambda e:'Access is denied' in str(e) or s.er.append(str(e)));s.p.on('console',lambda x:x.type in('error','warning') and ('mate' in x.text or 'WebGL' in x.text) and s.er.append(x.text[:300]));s.p.set_default_timeout(40000)
    def ev(s,f,*a):return s.p.evaluate(f,*a)
    def w(s,ms):s.p.wait_for_timeout(ms)
    def home(s,path=''):
        s.p.goto('about:blank');s.p.goto(f'http://localhost:{s.port}/{path}');s.w(1500);s.ev("()=>{const l=document.querySelector('#landing');if(l&&l.open)l.close()}")
    def ready(s,which='queen',t=200000):s.p.wait_for_function("k=>window.MATE&&MATE[k]&&MATE[k].ok&&(k!=='x')",arg=which,timeout=t)
    def at(s,q,el='#board'):
        r=s.p.locator(f'{el}>[data-s={q}]').bounding_box();return r['x']+r['width']/2,r['y']+r['height']/2
    def mv(s,u,el='#board',drag=False):
        a,z=s.at(u[:2],el),s.at(u[2:4],el);p=s.p
        if drag:p.mouse.move(*a);p.mouse.down();p.mouse.move((a[0]+z[0])/2,(a[1]+z[1])/2,steps=4);p.mouse.move(*z,steps=4);p.mouse.up()
        elif s.m!='pc':p.touchscreen.tap(*a);s.w(150);p.touchscreen.tap(*z)
        else:p.mouse.click(*a);s.w(120);p.mouse.click(*z)
    def puz(s,fen,mv,ready=None,home=True):
        s.c.unroute('**/puzzles/*/*.gz');s.c.route('**/puzzles/*/*.gz',lambda r:r.fulfill(body='\n'.join(f'{chr(65+i%26)}{i}{len(fen)}|{fen}|{mv}|{400+i*20}||' for i in range(140))))
        if home:s.home()
        if ready:s.ready(ready)
        s.ev("()=>[...document.querySelectorAll('#appNav button')].find(x=>/Aprender|Learn/.test(x.textContent)).click()");s.w(500);s.p.get_by_text('Práctica libre').locator('visible=true').first.click();s.w(500);s.p.get_by_text('Empezar práctica').click()
        u=mv.split()[0];s.p.wait_for_function("q=>document.querySelector('#pzBoard>[data-s='+q+'] .pc')",arg=u[2:4]);s.w(900)
    busy=lambda s:s.ev("()=>window.MATE&&MATE.busy()&&(['bishop','rook','knight','pawn','queen'].find(k=>MATE[k]&&MATE[k].busy())||'leap')")
QM=('r1bqkb1r/pppp1ppp/2n5/4p2Q/2B1n3/8/PPPP1PPP/RNB1K1NR b KQkq -','a7a6 h5f7')
import time
port=int(sys.argv[1]);only=sys.argv[2:] ;F=0
def ok(v,t):
    global F;print(('ok   ' if v else 'FAIL ')+t,flush=True);F+=not v
R=['e2e4','e7e5','f1c4','b8c6','d1h5','g8f6']
with sync_playwright() as pw:
    def T(n):return not only or n in only
    if T('tap'):
        a=A(pw,port,'phone');a.puz(*QM,ready='queen');a.mv('h5f7','#pzBoard');a.w(1200);ok(a.busy(),'film on (phone): %s'%a.busy())
        a.ev("()=>{window.__cl=[];document.addEventListener('click',e=>__cl.push(e.target.id||e.target.className),true)}");bb=a.p.locator('#pzNext').bounding_box();a.p.touchscreen.tap(bb['x']+40,bb['y']+20);a.w(700)
        ok(not a.busy() and a.ev('()=>__cl')==[] and '\u2713' in a.p.inner_text('#pzMsg'),'tap skips and does not press Next: '+str(a.ev('()=>__cl')))
        a.p.touchscreen.tap(bb['x']+40,bb['y']+20);a.w(700);ok(a.ev('()=>__cl')==['pzNext'],'the next tap does press it '+str(a.ev('()=>__cl')));a.b.close()
    if T('back'):
        a=A(pw,port,'phone');a.home();a.p.wait_for_function('()=>window.MATE&&MATE.queen&&MATE.queen.done!==false&&MATE.queen.ok',timeout=100000);a.w(2500)
        a.puz(*QM,home=False);a.mv('h5f7','#pzBoard');a.w(1000);b=a.busy();a.p.evaluate('()=>history.back()');a.w(700);ok(b and not a.busy() and a.p.locator('#pzOv').is_visible(),'Back only skips the film');a.p.evaluate('()=>history.back()');a.w(700);ok(not a.p.locator('#pzOv').is_visible(),'and the next Back leaves the puzzle');a.b.close()
    if T('lost'):
        a=A(pw,port,'pc');a.home();a.ready('queen');a.p.wait_for_function('()=>MATE.queen.info().snd',timeout=60000)
        a.ev("()=>document.querySelectorAll('canvas[id^=mate]').forEach(c=>{const g=c.getContext('webgl2');g&&g.getExtension('WEBGL_lose_context').loseContext()})");a.w(400);ok(not a.ev('()=>MATE.ready()'),'graphics lost')
        try:a.p.wait_for_function('()=>MATE.ready()&&MATE.queen.ok',timeout=60000);ok(1,'comes back alone')
        except Exception:ok(0,'comes back alone')
        if a.ev('()=>MATE.ready()'):
            for u in R:a.mv(u);a.w(300)
            a.mv('h5f7');a.w(700);ok(a.busy(),'plays after it: %s'%a.busy());a.p.keyboard.press('Escape');a.w(200)
        a.b.close()
    if T('hid'):
        a=A(pw,port,'pc',init="window.__h=1;Object.defineProperty(document,'hidden',{get:()=>!!window.__h,configurable:true});")
        a.home();a.w(12000);print('   hidden:',a.ev("()=>({ready:window.MATE&&MATE.ready(),q:MATE.queen&&MATE.queen.ok})"));a.ev("()=>{window.__h=0;document.dispatchEvent(new Event('visibilitychange'))}")
        try:a.p.wait_for_function('()=>MATE.ready()&&MATE.queen&&MATE.queen.ok',timeout=60000);ok(1,'opened in the background: ready when it is looked at')
        except Exception:ok(0,'opened in the background: ready when it is looked at')
        a.b.close()
    if T('blind'):
        a=A(pw,port,'pc',init="if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem('ot.pieces','blind')}");a.home();a.w(5000);print('   ',a.ev("()=>[document.documentElement.className,MATE.ready()]"));a.p.click('#gear');a.p.click('#gTabs [data-g=b]');a.w(200)
        a.ev("()=>document.documentElement.classList.remove('ps-blind')")
        try:a.p.wait_for_function('()=>MATE.ready()',timeout=30000);ok(1,'from Blind to other pieces: ready')
        except Exception:ok(0,'from Blind to other pieces: ready')
        a.b.close()
    if T('soft'):
        b=pw.chromium.launch();p=b.new_page();p.goto(f'http://localhost:{port}/');t=time.time();p.wait_for_function('()=>window.MATE',timeout=60000);p.wait_for_timeout(6000);ok(p.evaluate('()=>!MATE.ready()&&!MATE.queen'),'no graphics card: nothing is prepared, usual mate');b.close()
    if T('key'):
        a=A(pw,port,'pc',init="if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem('mateQ','1800000')}");a.home();a.p.wait_for_function('()=>window.MATE&&MATE.queen&&MATE.queen.ok',timeout=100000)
        k=a.ev('()=>[localStorage.mateQ||null,localStorage.mateQn||null]');ok(k[0] is None and k[1] is not None,'the old quality number is kept under its new name '+str(k));a.b.close()
    
print('FAILS',F)
