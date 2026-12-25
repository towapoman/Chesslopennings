# The test app shows the same data as the main app: same device, another device with only the Google account, and changes both ways. The real app
# and Firebase library on the emulators (set up as in t314friendly.py). Serve a folder that holds Chesslopennings/ and Chesslopennings-test/.
# python t347sameapp.py <port> [pc|phone] [shots folder] [folder with the Firebase files, if gstatic.com is blocked]   Expect FAILS 0.
import sys,json,os
from playwright.sync_api import sync_playwright
port=sys.argv[1];kind=sys.argv[2] if len(sys.argv)>2 else 'pc';shots=sys.argv[3] if len(sys.argv)>3 else '-';fbd=sys.argv[4] if len(sys.argv)>4 else '';F=0;errs=[]
def ok(v,m):
    global F
    print('ok  ' if v else 'FAIL',m,flush=True)
    if not v:F+=1
def acc(r):
    t=r.fetch().text()
    for a,b in (("projectId:'cheopennigs'","projectId:'demo-daily'"),("db=fsM.getFirestore(app);","db=fsM.getFirestore(app);authM.connectAuthEmulator(auth,'http://127.0.0.1:9399',{disableWarnings:true});fsM.connectFirestoreEmulator(db,'127.0.0.1',8399);")):
        assert t.count(a)==1,a;t=t.replace(a,b)
    t+="\nwindow.__login=async s=>{const r=await fb.signInWithCredential(auth,fb.GoogleAuthProvider.credential(JSON.stringify({sub:s,email:s+'@x.test',email_verified:true})));updateUser(r.user);};window.__paths=async()=>{const o={};for(const a of ['main','test'])o[a]=(await fb.getDocs(fb.collection(db,'users',user.uid,'apps',a,'kv'))).docs.map(d=>d.id);return o;};window.__old=(k,v)=>fb.setDoc(fb.doc(db,'users',user.uid,'apps','test','kv',k),{v,t:Date.now()});window.__pushTo=async()=>{await pushSave('0123456789abcdef',{e:'https://x.test/a',p:'p',a:'a',g:true,f:true});const o={};for(const a of ['main','test'])o[a]=(await fb.getDocs(pushCol(a,user.uid))).size;return o;};"
    r.fulfill(body=t,content_type='text/javascript')
def game(i,n,t):return {'id':i,'src':'direct','san':['e4','e5','Nf3','Nc6','Bb5'],'t':t,'w':'Kit','b':n,'col':'w','res':'1-0','tc':'5+0','why':'resign'}
def line(i,m):return {'id':i,'side':'w','name':'','moves':m,'t':1}
who='same'+port+kind
with sync_playwright() as pw:
    b=pw.chromium.launch()
    def ctx():
        c=b.new_context(**({'viewport':{'width':390,'height':844},'has_touch':True,'is_mobile':True} if kind=='phone' else {'viewport':{'width':1366,'height':768}}),service_workers='block')
        c.route('**/account.js',acc);c.route('https://*.workers.dev/**',lambda r:r.abort());c.route('https://lichess.org/**',lambda r:r.fulfill(json={}));c.route('https://explorer.lichess.ovh/**',lambda r:r.fulfill(json={'moves':[]}))
        if fbd:c.route('https://www.gstatic.com/firebasejs/**',lambda r:r.fulfill(path=os.path.join(fbd,r.request.url.split('/')[-1]),content_type='text/javascript'))
        return c
    def page(c,app,wait=2500):
        p=c.new_page();p.on('pageerror',lambda e:errs.append(str(e)) if 'Access is denied' not in str(e) else None);p.goto(f'http://localhost:{port}/{app}/');p.wait_for_timeout(wait);return p
    M,T='Chesslopennings','Chesslopennings-test'
    get=lambda p,k:p.evaluate("k=>localStorage.getItem(k)",k)
    ids=lambda p,k:sorted(x['id'] for x in json.loads(get(p,k) or '[]'))
    def till(p,f):return any(f() or p.wait_for_timeout(500) for _ in range(50))
    def games(p,name):
        p.evaluate("()=>{const l=document.querySelector('#landing');if(l&&l.open)document.querySelector('#landBoard').click();}");p.wait_for_timeout(900)
        p.evaluate("()=>document.querySelector('#appNav [data-tab=profile]').click()");p.wait_for_timeout(900)
        if shots!='-':p.screenshot(path=f'{shots}/{kind}-{name}-profile.png')
        p.evaluate("()=>{document.querySelector('#prGm').click();document.querySelector('[data-gt=p]').click();}");p.wait_for_timeout(700)
        if shots!='-':p.screenshot(path=f'{shots}/{kind}-{name}-games.png')
        return p.inner_text('#gmList')
    # a device with both apps: the main one full, the test one with its old separate data, signed in to the same account
    A=ctx();p=page(A,M)
    p.evaluate("([g,l])=>{const s=(k,v)=>localStorage.setItem(k,typeof v==='string'?v:JSON.stringify(v));s('ot.lang','en');s('ot.prof',{name:'Kit',t:1});s('ot.games',g);s('ot.lines.v1',l);s('ot.pzR','1777');s('ot.push','1');s('tst.ot.games',[{id:'OLDTEST',t:9}]);s('tst.ot.lines.v1',[{id:'oldt',side:'w',moves:['a4'],t:9}]);s('tst.ot.pzR','1200');s('tst.ot.accT',{'ot.games':Date.now()+9e6,'ot.pzR':Date.now()+9e6});s('tst.ot.push','0');}",[[game('g1','Rival one',3000),game('g2','Rival two',2000)],[line('l1',['e4','e5']),line('l2',['d4','d5'])]])
    p.reload();p.wait_for_timeout(2500);p.evaluate("s=>window.__login(s)",who);p.wait_for_timeout(8000)
    p.evaluate("()=>window.__old('ot.games','[{\"id\":\"OLDCLOUD\",\"t\":9}]')");name=get(p,'ot.handle')
    t=page(A,T,8000)
    ok(ids(t,'ot.games')==['g1','g2'],'same device: the test app has the main app\'s games '+str(ids(t,'ot.games')));ok(ids(t,'ot.lines.v1')==['l1','l2'] and get(t,'ot.pzR')=='1777','and its lines and puzzle rating')
    x=games(t,'same-device');ok('Rival one' in x and 'Rival two' in x,'and they are on its Games screen')
    ok(get(t,'ot.handle')==name and bool(name),'and the same player name');ok(get(t,'ot.push')=='0' and get(p,'ot.push')=='1','notifications stay apart')
    ok(p.evaluate("()=>localStorage.getItem('tst.ot.games')")=='[{"id":"OLDTEST","t":9}]','its old data is still there, untouched')
    # another device that only ever had the test app
    B=ctx();q=page(B,T);q.evaluate("()=>localStorage.setItem('ot.lang','en')");q.evaluate("s=>window.__login(s)",who);q.wait_for_timeout(9000)
    ok(ids(q,'ot.games')==['g1','g2'] and ids(q,'ot.lines.v1')==['l1','l2'],'another device, only the test app: Google brings everything '+str(ids(q,'ot.games')))
    x=games(q,'other-device');ok('Rival one' in x and 'Rival two' in x,'and the games are on screen there')
    # both ways, and both apps open at once
    q.evaluate("g=>{const a=JSON.parse(localStorage.getItem('ot.games'));a.unshift(g);localStorage.setItem('ot.games',JSON.stringify(a));}",game('g3','Rival three',4000))
    ok(till(p,lambda:ids(p,'ot.games')==['g1','g2','g3']),'a game played in the test app reaches the main app')
    p.evaluate("g=>{const a=JSON.parse(localStorage.getItem('ot.games'));a.unshift(g);localStorage.setItem('ot.games',JSON.stringify(a));}",game('g4','Rival four',5000))
    ok(till(q,lambda:len(ids(q,'ot.games'))==4),'and one in the main app reaches the test app')
    for w in (p,t,q):w.reload();w.wait_for_timeout(5000)
    ok(all(ids(w,'ot.games')==['g1','g2','g3','g4'] and ids(w,'ot.lines.v1')==['l1','l2'] and get(w,'ot.pzR')=='1777' and get(w,'ot.handle')==name for w in (p,t,q)),'opened again: all three are equal')
    d=p.evaluate("()=>window.__paths()");ok('ot.games' in d['main'] and d['test']==['ot.games'],'the old cloud data of the test app is untouched and not used '+str(d['test']))
    ok(t.evaluate("()=>window.__pushTo()")=={'main':0,'test':1},'the test app keeps its own notification address')
    ok(not errs,'no errors '+str(errs[:3]));print('FAILS',F);b.close()
