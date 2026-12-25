# The one who is checkmated always sees the checkmate animation before DEFEAT, and hears nothing of the defeat until it ends:
# two devices play a direct game over a fake link. The loser: just looking, with a premove, a piece picked, looking at an earlier move, writing in the chat,
# with the app in the background, with the animation not ready yet, just reopened, skipping it at once (it does not come twice). python t347losermate.py <port> phone|pc [case]. Needs a graphics card. Expect FAILS 0.
import sys,re,os,json
from playwright.sync_api import sync_playwright
port,m=sys.argv[1],sys.argv[2];only=sys.argv[3] if len(sys.argv)>3 else None;F=0
def ok(v,t):
    global F;print(('ok   ' if v else 'FAIL ')+m+' '+t,flush=True);F+=not v
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'t245takeback.js'),encoding='utf8').read()
FAKE=src[src.index('const FAKE=`')+12:src.index('})();`;')+5]
HID="(()=>{let h=false;Object.defineProperty(document,'hidden',{get:()=>h});Object.defineProperty(document,'visibilityState',{get:()=>h?'hidden':'visible'});window.__hide=v=>{h=v;document.dispatchEvent(new Event('visibilitychange'));};})();"
# what happens and when: the animation, the DEFEAT screen, its sound
LOG="(()=>{window.__L=[];let b=0,e=0;setInterval(()=>{const x=!!(window.MATE&&MATE.busy()),y=!!document.querySelector('.epic');if(x!==!!b){b=x;__L.push(x?'anim':'animEnd');}if(y!==!!e){e=y;if(y)__L.push('epic');}},30);const s=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&this.buffer===window.__womp)__L.push('womp');return s.apply(this,a);};const d=BaseAudioContext.prototype.decodeAudioData;BaseAudioContext.prototype.decodeAudioData=async function(...a){const r=await d.apply(this,a);window.__womp=r;return r;};})();"
with sync_playwright() as pw:
    er=[]
    new=lambda:pw.chromium.launch(channel='chromium',args=['--enable-gpu','--use-angle=d3d11','--autoplay-policy=no-user-gesture-required'])
    def run(case,b):
        P=[]
        def net(i):
            def f(source,msg):
                if len(P)==2:
                    q.append((1-i,msg))
            return f
        q=[]
        def pump(ms):
            t=0
            while t<ms:
                while q:
                    i,msg=q.pop(0)
                    try:P[i].evaluate('m=>{window.__in(m)}',msg)
                    except Exception:pass
                P[0].wait_for_timeout(25);t+=25
        for i,n in enumerate(['Ana','Beto']):
            c=b.new_context(**({'viewport':{'width':1366,'height':768}} if m=='pc' else pw.devices['Pixel 5']),service_workers='block')
            c.route(re.compile(r'^https?://(?!localhost)'),lambda r:r.abort());c.route('**/lib/peerjs.min.js',lambda r:r.fulfill(content_type='text/javascript',body='window.Peer||0'))
            c.add_init_script("localStorage.setItem('ot.lang','es');localStorage.setItem('ot.prof',JSON.stringify({name:'%s',t:1}));localStorage.setItem('ot.onCol','white');localStorage.setItem('ot.cfmL','0');"%n)
            c.expose_binding('__net',net(i));c.add_init_script(FAKE);c.add_init_script(HID);c.add_init_script(LOG)
            p=c.new_page();p.set_default_timeout(20000);p.on('pageerror',lambda e:'Access is denied' in str(e) or er.append(case+' '+str(e)));P.append(p)
            if case=='notready' and i==0:c.route('**/mate.js',lambda r:None)
        A,B=P;A.goto(f'http://localhost:{port}/');pump(1500)
        A.evaluate("()=>{document.querySelector('#landing')?.close?.();document.querySelector('#bOnline').click()}");pump(400);A.click('#p2B');A.click('#p2New');pump(800)
        code=A.text_content('.p2Code');B.goto(f'http://localhost:{port}/?p={code}');
        for _ in range(80):
            pump(100)
            if A.locator('#onAbort').count():break
        for p in P:
            if not(case=='notready' and p==A):p.wait_for_function("()=>window.MATE&&MATE.ready()&&MATE.queen&&MATE.queen.done",timeout=150000)
            else:pump(500)
        pump(500)
        def tap(p,s):
            r=p.locator(f'#onBoard [data-s={s}]').bounding_box();p.mouse.click(r['x']+r['width']/2,r['y']+r['height']/2);pump(120)
        def mv(p,a,z):tap(p,a);tap(p,z);pump(500)
        mv(A,'f2','f3');mv(B,'e7','e5');mv(A,'g2','g4')
        if case=='premove':tap(A,'a2');tap(A,'a4')
        if case=='picked':tap(A,'b1')
        if case=='past':A.evaluate("()=>document.querySelector('#onNav [data-nv=\"-1\"]').click()");pump(300)
        if case=='chat':A.evaluate("()=>{const i=document.querySelector('#onChatI');i.focus();i.value='hola'}")
        if case=='hidden':A.evaluate('()=>__hide(true)')
        if case=='reload':A.reload();pump(3500);A.wait_for_function("()=>window.MATE&&MATE.ready()&&MATE.queen&&MATE.queen.done",timeout=150000);pump(1500)
        for p in P:p.evaluate('()=>{__L.length=0}')
        mv(B,'d8','h4')
        if case=='hidden':
            pump(1500);ok(A.evaluate('()=>__L.length')==0,'hidden: nothing while nobody looks '+str(A.evaluate('()=>__L')));A.evaluate('()=>__hide(false)')
        if case=='skip':pump(100);[p.keyboard.press('Escape') for p in P]
        pump(12000)
        la,lb=A.evaluate('()=>__L'),B.evaluate('()=>__L');want=['anim','animEnd','epic','womp']
        if case=='notready':want=['epic','womp']
        la=la[:-2]+sorted(la[-2:])# the screen and its sound come together
        ok(la==want,f'{case}: the loser {la}');ok(lb[:3]==['anim','animEnd','epic'],f'{case}: the winner {lb}')
    for k in ['plain','premove','picked','past','chat','hidden','reload','notready','skip']:
        if only and k!=only:continue
        b=new()
        try:run(k,b)
        except Exception as e:ok(False,k+' '+str(e)[:300])
        try:b.close()
        except Exception:pass
    ok(not er,'no errors '+str(er[:3]))
print('FAILS',F);sys.exit(F>0)
