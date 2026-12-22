# How many Firestore writes and reads the account sync costs, and that it still syncs. The real app and Firebase library on the emulators
# (set up as in t314friendly.py: auth 9399, firestore 8399, project demo-daily).
# python t319quota.py <port> [count]     (serve the app's folder on that port; "count" only counts). Expect FAILS 0.
import sys,json
from playwright.sync_api import sync_playwright
port=sys.argv[1];only=len(sys.argv)>2;F=0;errs=[]
def ok(v,m):
    global F
    print('ok  ' if v else 'FAIL',m,flush=True)
    if not v:F+=1
WRAP="""fb={...authM,...fsM};window.__n={w:0,r:0,k:[]};{const f={...fb},n=window.__n,W=(r)=>{n.w++;n.k.push(r.path);};
fb.setDoc=(r,...a)=>{W(r);return window.__stuck?new Promise(()=>{}):f.setDoc(r,...a);};fb.deleteDoc=r=>{W(r);return f.deleteDoc(r);};
for(const k of ['getDoc','getDocFromServer'])fb[k]=async r=>{n.r++;return f[k](r);};for(const k of ['getDocs','getDocsFromServer'])fb[k]=async r=>{const s=await f[k](r);n.r+=Math.max(1,s.size);return s;};
fb.onSnapshot=(q,...a)=>{const cb=a.findIndex(x=>typeof x==='function'),g=a[cb];a[cb]=s=>{n.r+=s.docChanges().filter(c=>!c.doc.metadata.hasPendingWrites).length;g(s);};return f.onSnapshot(q,...a);};
fb.runTransaction=(db,fn)=>f.runTransaction(db,t=>fn({get:r=>{n.r++;return t.get(r);},set:(r,...a)=>{W(r);t.set(r,...a);},update:(r,...a)=>{W(r);t.update(r,...a);},delete:r=>{W(r);t.delete(r);}}));}"""
def acc(r):
    t=r.fetch().text()
    for a,b in (("projectId:'cheopennigs'","projectId:'demo-daily'"),("fb={...authM,...fsM};",WRAP),("db=fsM.getFirestore(app);","db=fsM.getFirestore(app);authM.connectAuthEmulator(auth,'http://127.0.0.1:9399',{disableWarnings:true});fsM.connectFirestoreEmulator(db,'127.0.0.1',8399);")):
        assert t.count(a)==1,a;t=t.replace(a,b)
    t+="\nwindow.__login=async s=>{const r=await fb.signInWithCredential(auth,fb.GoogleAuthProvider.credential(JSON.stringify({sub:s,email:s+'@x.test',email_verified:true})));updateUser(r.user);};window.__net=v=>v?fb.enableNetwork(db):fb.disableNetwork(db);"
    r.fulfill(body=t,content_type='text/javascript')
with sync_playwright() as pw:
    b=pw.chromium.launch()
    def dev(who):
        c=b.new_context(viewport={'width':1366,'height':768},service_workers='block')
        c.route('**/account.js',acc);c.route('https://*.workers.dev/**',lambda r:r.abort());c.route('https://lichess.org/**',lambda r:r.fulfill(json={}));c.route('https://explorer.lichess.ovh/**',lambda r:r.fulfill(json={'moves':[]}))
        c.add_init_script("if(!localStorage.getItem('ot.lang')){localStorage.setItem('ot.lang','en');localStorage.setItem('ot.prof',JSON.stringify({name:'%s',t:1}));}"%who)
        p=c.new_page();p.on('pageerror',lambda e:errs.append(str(e)) if 'Access is denied' not in str(e) else None);p.goto(f'http://localhost:{port}/');p.wait_for_timeout(2500)
        p.evaluate("s=>window.__login(s)",who);p.wait_for_timeout(9000);return p
    n=lambda p:p.evaluate("()=>{const o={...__n,k:[...__n.k]};__n.w=__n.r=0;__n.k=[];return o}")
    put=lambda p,k,v:p.evaluate("([k,v])=>localStorage.setItem(k,v)",[k,v])
    get=lambda p,k:p.evaluate("k=>localStorage.getItem(k)",k)
    hide=lambda p,v:p.evaluate("v=>{Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>v?'hidden':'visible'});document.dispatchEvent(new Event('visibilitychange'));}",v)
    till=lambda p,k,v:any(get(p,k)==v or p.wait_for_timeout(500) for _ in range(80))
    who='quo'+port+('c' if only else '')
    A=dev(who)
    A.evaluate("()=>{for(let i=0;i<40;i++)localStorage.setItem('ot.zz'+i,'v'+i);localStorage.setItem('ot.pzHist',JSON.stringify(Array.from({length:1500},(_,i)=>({id:'p'+i,fen:'x'.repeat(200),mv:'e2e4 e7e5',t:i,r:1500}))));}")
    A.wait_for_timeout(9000);hide(A,True);A.wait_for_timeout(3000);hide(A,False)
    def start(p):p.reload();p.wait_for_timeout(13000)
    start(A);start(A);a=n(A);print(f"     opening the app, nothing changed: {a['w']} writes, {a['r']} reads")
    if not only:ok(a['w']<=1,'opening writes next to nothing '+str(a['k'][:5]))
    for i in range(12):
        A.evaluate("i=>{localStorage.setItem('ot.pzR',String(1500+i));const h=JSON.parse(localStorage.getItem('ot.pzHist'));h.unshift({id:'n'+i,fen:'y',mv:'e2e4',t:Date.now(),r:1500});localStorage.setItem('ot.pzHist',JSON.stringify(h));localStorage.setItem('ot.pzSeen',JSON.stringify(h.slice(0,i+1).map(x=>x.id)));}",i);A.wait_for_timeout(2500)
    A.wait_for_timeout(5000);hide(A,True);A.wait_for_timeout(3000);hide(A,False);a=n(A);print(f"     12 puzzles in half a minute: {a['w']} writes, {a['r']} reads")
    if only:b.close();sys.exit()
    ok(a['w']<=16,'puzzles: only what changed, together')
    for i in range(5):put(A,'ot.zz1','v1')
    A.wait_for_timeout(6000);ok(n(A)['w']==0,'saving the same again: nothing')
    # still syncs
    B=dev(who);ok(get(B,'ot.pzR')=='1511' and get(B,'ot.zz7')=='v7','a second device gets everything')
    put(A,'ot.zz2','fromA');ok(till(B,'ot.zz2','fromA'),'a change reaches the other device');put(B,'ot.zz3','fromB');ok(till(A,'ot.zz3','fromB'),'and back')
    A.reload();A.wait_for_timeout(12000)# (it reloads by itself when hidden after a change from another device)
    put(A,'ot.zz4','now');hide(A,True);A.wait_for_timeout(1500);ok(A.evaluate("__n.k.some(k=>k.endsWith('ot.zz4'))"),'putting the app away sends it at once');hide(A,False)
    # without internet
    A.reload();A.wait_for_timeout(12000);A.evaluate("__net(false)");put(A,'ot.zz5','offA');put(B,'ot.zz6','onB');A.wait_for_timeout(7000);ok(get(B,'ot.zz5')=='v5','offline: not sent yet')
    A.evaluate("__net(true)");ok(till(B,'ot.zz5','offA') and till(A,'ot.zz6','onB'),'back online: both changes survive')
    # the app is opened with the database out of reach, while the other device goes on
    B.wait_for_timeout(1000);C=A.context;C.route('**/127.0.0.1:8399/**',lambda r:r.abort());A.reload();A.wait_for_timeout(16000)
    put(B,'ot.zz8','newerB');B.wait_for_timeout(7000);put(A,'ot.zz9','offA9');A.wait_for_timeout(1000);C.unroute('**/127.0.0.1:8399/**')
    ok(till(A,'ot.zz8','newerB') and get(B,'ot.zz8')=='newerB','opened without internet: does not put old data over the new');ok(till(B,'ot.zz9','offA9'),'and its own change is sent afterwards')
    # quota gone: writes never finish
    A.context.add_init_script("window.__stuck=1;addEventListener('ot-acc',()=>window.__acc=1)");put(A,'ot.zz10','q0');A.reload();A.wait_for_timeout(14000)
    ok(A.evaluate("!!window.__acc"),'quota gone: the app still starts its account');put(A,'ot.zz11','q1');A.wait_for_timeout(6000);put(A,'ot.zz11','q2');A.wait_for_timeout(6000);ok(n(A)['w']<=6,'and does not pile up writes')
    A.evaluate("()=>{window.__stuck=0}");A.context.add_init_script("window.__stuck=0");A.reload();ok(till(B,'ot.zz10','q0') and till(B,'ot.zz11','q2'),'quota back: everything is sent')
    ok(not errs,'no errors '+str(errs[:3]));print('FAILS',F);b.close()
