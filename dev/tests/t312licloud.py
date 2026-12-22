# The Lichess login goes with the Google account: a daily game started on the phone is listed on the PC. Fake Firebase and Lichess.
# python t312licloud.py <port> [folder for screenshots]     (serve the app's folder on that port). Expect FAILS 0.
import sys,re,json,pathlib
from playwright.sync_api import sync_playwright
port=sys.argv[1];shots=sys.argv[2] if len(sys.argv)>2 else ''
src=(pathlib.Path(__file__).parent/'t254live.js').read_text(encoding='utf-8')
FS=re.search(r'const FS=`(.*?)`;\n',src.replace('\r\n','\n'),re.S).group(1)
FS=FS.replace("signOut=async()=>{}","signOut=async()=>{window.__cb&&window.__cb(null)}").replace("(a,cb)=>setTimeout(()=>cb(U),50)","(a,cb)=>{window.__cb=cb;setTimeout(()=>cb(localStorage.getItem('t.uid')?U:null),50)}")
store={};pages=[];errs=[];F=0;good={'PHONE','NEW'};noplay={'WEAK'};seen=[]
def ok(v,m):
    global F
    print('ok  ' if v else 'FAIL',m)
    if not v:F+=1
def till(f):
    for _ in range(50):
        if f():return True
        A.wait_for_timeout(200)
    return False
def fs(op,path,d=None):
    if op=='get':return store.get(path)
    if op=='list':return [[k,v] for k,v in store.items() if k.startswith(path+'/') and '/' not in k[len(path)+1:]]
    if op=='del':store.pop(path,None);return
    store[path]=d
    for p in pages:
        if not p.is_closed():
            try:p.evaluate("([p,d])=>{setTimeout(()=>(window.__subs||[]).forEach(f=>f(p,d)),0)}",[path,d])
            except Exception:pass
def li(r):
    q=r.request;u=q.url;t=(q.headers.get('authorization') or '').replace('Bearer ','')
    if '/api/token/test' in u:
        b=q.post_data;return r.fulfill(json={b:{'scopes':'board:play,challenge:write','userId':'tester'} if b in good else {'scopes':'','userId':'tester'} if b in noplay else None})
    if q.method=='DELETE':good.discard(t);return r.fulfill(json={})
    if t not in good|noplay:return r.fulfill(status=401,json={})
    if '/account/playing' in u:
        seen.append(t);return r.fulfill(json={'nowPlaying':[{'gameId':'dly1','fullId':'dly1xxxx','color':'white','speed':'correspondence','isMyTurn':True,'fen':'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2','opponent':{'id':'bob','username':'Bob','rating':1480}}]})
    if '/api/account' in u:return r.fulfill(json={'id':'tester','username':'tester'})
    if '/stream/event' in u or 'following' in u:return r.fulfill(content_type='application/x-ndjson',body='')
    return r.fulfill(json=[])
with sync_playwright() as pw:
    b=pw.chromium.launch()
    def dev(uid,tok=None,phone=False,mark=None):
        c=b.new_context(**({**pw.devices['Pixel 5']} if phone else {'viewport':{'width':1366,'height':768}}),service_workers='block')
        c.route('**/firebasejs/**',lambda r:r.fulfill(content_type='text/javascript',headers={'access-control-allow-origin':'*'},body=FS))
        c.route('https://lichess.org/**',li);c.route('https://explorer.lichess.ovh/**',lambda r:r.fulfill(json={'moves':[]}))
        c.add_init_script("(([u,t,m])=>{if(sessionStorage.getItem('sd'))return;sessionStorage.setItem('sd','1');localStorage.setItem('t.uid',u);localStorage.setItem('ot.lang','es');sessionStorage.setItem('ot.accBoot','acc:'+u);if(t){localStorage.setItem('ot.liTok',t);localStorage.setItem('ot.liScope','play');}if(m)localStorage.setItem('ot.liCl',m);})(%s)"%json.dumps([uid,tok,mark]))
        p=c.new_page();p.on('pageerror',lambda e:errs.append(str(e)) if 'Access is denied' not in str(e) else None);pages.append(p)
        p.expose_function('__fs',fs);p.goto(f'http://localhost:{port}/');p.wait_for_timeout(3500);return p
    g=lambda p,k:p.evaluate("k=>localStorage.getItem(k)",k)
    play=lambda p:(p.evaluate("document.querySelector('#bOnline').click()"),p.wait_for_timeout(1500))
    rows=lambda p:p.evaluate("document.querySelectorAll('#onSide [data-dly]').length")
    cloud=lambda u:json.loads(next((v['v'] for k,v in store.items() if k.startswith(f'users/{u}/') and k.endswith('/li.tok')),'null'))
    A=dev('u1','PHONE',True);ok((cloud('u1') or {}).get('tok')=='PHONE','the phone shares its login with the account')
    P=dev('u1');ok(g(P,'ot.liTok')=='PHONE','the PC gets it');play(P);ok(rows(P)==1,'the PC lists the daily game')
    if shots:P.screenshot(path=shots+'/pc.png')
    P.reload();P.wait_for_timeout(3000);play(P);ok(rows(P)==1,'and still after reopening')
    ok(not any('PHONE' in json.dumps(v) for k,v in store.items() if not k.endswith('/li.tok')),'the login is in no other document')
    X=dev('u1','EXPIRED');ok(g(X,'ot.liTok')=='PHONE' and cloud('u1').get('tok')=='PHONE','an expired login on a PC does not replace the good one, and takes it')
    W=dev('u1','WEAK');ok(g(W,'ot.liTok')=='PHONE' and cloud('u1').get('tok')=='PHONE','nor one that cannot play')
    O=dev('u2');ok(not g(O,'ot.liTok'),'another Google account gets nothing')
    Q=dev('u2','PHONE',False,'u1');ok(not g(Q,'ot.liTok') and not cloud('u2'),'a login shared with one account does not pass to another')
    V=dev('u1');V.evaluate("document.querySelector('#bOnline').click()");V.wait_for_timeout(800)
    X.evaluate("document.querySelector('#prAccOut').click()");X.wait_for_timeout(800)
    ok(not g(X,'ot.liTok') and g(P,'ot.liTok')=='PHONE' and cloud('u1').get('tok')=='PHONE','signing out of Google takes it off that device only')
    N=dev('u1','NEW');ok(till(lambda:cloud('u1').get('tok')=='NEW' and g(P,'ot.liTok')=='NEW' and g(A,'ot.liTok')=='NEW'),'connecting again on one device: all move to the new login')
    ok(till(lambda:rows(P)==1),'with the Play screen open the list stays')
    A.evaluate("document.querySelector('#bLichess').click()");A.wait_for_timeout(1500)
    ok(till(lambda:not cloud('u1').get('tok') and not any(g(p,'ot.liTok') for p in (A,P,N,W))),'Disconnect Lichess: disconnected on all ')
    P.reload();P.wait_for_timeout(3000);ok(not g(P,'ot.liTok') and rows(P)==0,'and it does not come back')
    good.add('NEW2');P.evaluate("sessionStorage.setItem('sd','1');localStorage.setItem('ot.liTok','NEW2');localStorage.setItem('ot.liScope','play')");P.reload();P.wait_for_timeout(3500);A.wait_for_timeout(500)
    ok(till(lambda:g(A,'ot.liTok')=='NEW2'),'connected again on the PC: the phone gets it')
    if shots:play(A);A.screenshot(path=shots+'/phone.png')
    good.discard('NEW2');P.reload();P.wait_for_timeout(2500);play(P);P.wait_for_timeout(1200)
    ok(till(lambda:not g(P,'ot.liTok') and not cloud('u1').get('tok')),'an expired login is taken out of the account')
    ok(not errs,'no errors '+str(errs[:3]));print('FAILS',F);b.close()
