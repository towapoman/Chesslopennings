# Friends > From Lichess: people you follow on Lichess who also have the app. Fake Firebase, Lichess and server (the server's own test: t318lifriends-worker.mjs).
# python t318lifriends.py <port> [folder for screenshots]     (serve the app's folder on that port). Expect FAILS 0.
import sys,re,json,pathlib
from playwright.sync_api import sync_playwright
port=sys.argv[1];shots=sys.argv[2] if len(sys.argv)>2 else ''
src=(pathlib.Path(__file__).parent/'t254live.js').read_text(encoding='utf-8')
FS=re.search(r'const FS=`(.*?)`;\n',src.replace('\r\n','\n'),re.S).group(1).replace("displayName:''}","displayName:'',getIdToken:async()=>'id-'+localStorage.getItem('t.uid')}")
store={};pages=[];errs=[];reg={};calls=[];F=0
follows={'ANN':['bob','magnus'],'BOB':['ann'],'CAT':[]}
def ok(v,m):
    global F
    print('ok  ' if v else 'FAIL',m)
    if not v:F+=1
def fs(op,path,d=None):
    if op=='get':return store.get(path)
    if op=='list':return [[k,v] for k,v in store.items() if k.startswith(path+'/') and '/' not in k[len(path)+1:]]
    if op=='del':store.pop(path,None);return
    store[path]=d
def server(r):
    q=r.request;H={'access-control-allow-origin':'*','access-control-allow-headers':'*'}
    if q.method=='OPTIONS':return r.fulfill(status=204,headers=H)
    o=json.loads(q.post_data);uid=o['id'][3:];calls.append((q.url.split('/')[-1],uid,o['app']))
    if q.url.endswith('/forget'):
        for k in [k for k,v in reg.items() if v['uid']==uid]:del reg[k]
        return r.fulfill(json={'ok':True},headers=H)
    h=next(v for k,v in store.items() if k.endswith('/byUid/'+uid));reg[o['tok'].lower()]={'uid':uid,'user':h['user'],'fid':h['fid'],'li':o['tok'].title()}
    return r.fulfill(json={'rows':[reg[x] for x in follows[o['tok']] if x in reg]},headers=H)
def li(r):
    u=r.request.url
    if '/api/token/test' in u:t=r.request.post_data;return r.fulfill(json={t:{'scopes':'board:play,challenge:write','userId':t.lower()}})
    if '/stream/event' in u or 'following' in u:return r.fulfill(content_type='application/x-ndjson',body='')
    return r.fulfill(json={})
with sync_playwright() as pw:
    b=pw.chromium.launch()
    def dev(uid,name,tok=None,phone=False,lang='es'):
        c=b.new_context(**({**pw.devices['Pixel 5']} if phone else {'viewport':{'width':1366,'height':768}}),service_workers='block')
        c.route('**/firebasejs/**',lambda r:r.fulfill(content_type='text/javascript',headers={'access-control-allow-origin':'*'},body=FS))
        c.route('**/lib/peerjs.min.js',lambda r:r.abort());c.route('https://lichess.org/**',li);c.route('https://explorer.lichess.ovh/**',lambda r:r.fulfill(json={'moves':[]}))
        c.route('https://openings-lifriends.towapoman.workers.dev/**',server)
        c.add_init_script("(([u,n,t,l])=>{if(localStorage.getItem('t.uid'))return;const s=(k,v)=>localStorage.setItem(k,v);s('t.uid',u);s('ot.lang',l);s('ot.prof',JSON.stringify({name:n,t:1}));sessionStorage.setItem('ot.accBoot','acc:'+u);if(t){s('ot.liTok',t);s('ot.liScope','play');}})("+json.dumps([uid,name,tok,lang])+")")
        p=c.new_page();p.on('pageerror',lambda e:errs.append(str(e)) if 'Access is denied' not in str(e) else None);pages.append(p)
        p.expose_function('__fs',fs);p.goto(f'http://localhost:{port}/');p.wait_for_timeout(7500);return p
    def friends(p):p.evaluate("document.querySelector('#landing').open&&document.querySelector('#landing').close();frOpen()");p.wait_for_timeout(2500)
    sug=lambda p:p.evaluate("[...document.querySelectorAll('#frBody [data-sug]')].map(b=>b.closest('.frP').innerText.replace(/\\s+/g,' '))")
    def fresh(p):p.evaluate("()=>{const k=Object.keys(localStorage).find(k=>k.endsWith('ot.liFr'));if(k){const o=JSON.parse(localStorage[k]);o.t=0;localStorage[k]=JSON.stringify(o);}}");friends(p)
    A=dev('u1','AnnApp','ANN',True);ok('ann' in reg,'opening the app with Lichess connected is enough to be known')
    friends(A);ok(not sug(A) and 'Lichess' not in A.inner_text('#frBody'),'nobody I follow has the app: nothing is shown')
    C=dev('u3','CatApp');friends(C);ok(not sug(C) and not any(c[1]=='u3' for c in calls),'without Lichess: the server is never asked')
    B=dev('u2','BobApp','BOB',False,'en');friends(B);ok(sug(B)==['A AnnApp On Lichess: Ann Add'],'Bob sees Ann '+str(sug(B)))
    if shots:B.screenshot(path=shots+'/pc.png')
    n=len(calls);friends(B);ok(len(calls)==n,'opening Friends again soon does not ask again')
    fresh(A);ok(sug(A)==['B BobApp En Lichess: Bob Añadir'],'Ann sees Bob '+str(sug(A)))
    ok(A.evaluate("document.documentElement.scrollWidth<=innerWidth"),'fits the phone')
    if shots:A.locator('[data-sug]').scroll_into_view_if_needed();A.screenshot(path=shots+'/phone.png')
    A.click('[data-sug]');A.wait_for_timeout(2000)
    ok(any(k=='freq/u2/in/u1' and v['status']=='pending' for k,v in store.items()) and 'Solicitud enviada' in A.inner_text('#frMsg'),'Add sends a friend request')
    ok(not sug(A) and A.locator('#frBody [data-can]').count()==1,'and moves it from suggestions to pending')
    friends(B);B.wait_for_timeout(1500);ok(not sug(B) and B.locator('#frBody [data-acc]').count()==1,'Bob gets the request, no longer the suggestion')
    B.click('#frBody [data-acc]');B.wait_for_timeout(1500);ok(not sug(B) and B.locator('#frBody [data-fid]').count()==1,'accepted: friends, not suggested')
    del follows['CAT'][:];follows['CAT'].append('ann');C.evaluate("()=>{localStorage.setItem('ot.liTok','CAT');localStorage.setItem('ot.liScope','play')}");C.reload();C.wait_for_timeout(7500);friends(C);ok(len(sug(C))==1,'connected later: suggestions appear')
    for k in [k for k in store if k.endswith('/u/annapp')]:store[k]={**store[k],'uid':'zz'}
    fresh(C);ok(not sug(C),'the username is someone else now: not suggested')
    C.evaluate("document.querySelector('#bLichess').click()");C.wait_for_timeout(1500);ok('cat' not in reg and not C.evaluate("Object.keys(localStorage).some(k=>k.endsWith('ot.liFr'))"),'Disconnect Lichess: the server forgets me')
    ok(not any('ot.liFr' in k for k in store),'suggestions are not synced to the cloud')
    ok(not errs,'no errors '+str(errs[:3]));print('FAILS',F);b.close()
