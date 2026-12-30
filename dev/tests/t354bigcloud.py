# The big lists in IndexedDB and the Google account: a start where IndexedDB fails must never put a short list over the cloud's. Same emulator setup as
# t314friendly.py. python t354bigcloud.py <port> [path]   Expect FAILS 0.
import sys,json
from playwright.sync_api import sync_playwright
port=sys.argv[1];path=sys.argv[2] if len(sys.argv)>2 else '';F=0;errs=[]
def ok(v,m):
    global F
    print('ok  ' if v else 'FAIL',m,flush=True)
    if not v:F+=1
def acc(r):
    t=r.fetch().text();a="db=fsM.getFirestore(app);";assert t.count(a)==1
    t=t.replace("projectId:'cheopennigs'","projectId:'demo-daily'").replace(a,a+"authM.connectAuthEmulator(auth,'http://127.0.0.1:9399',{disableWarnings:true});fsM.connectFirestoreEmulator(db,'127.0.0.1',8399);")
    t+="\nwindow.__login=async s=>{const r=await fb.signInWithCredential(auth,fb.GoogleAuthProvider.credential(JSON.stringify({sub:s,email:s+'@x.test',email_verified:true})));updateUser(r.user);};window.__cloud=async k=>(await fb.getDocFromServer(fb.doc(db,'users',user.uid,'apps','main','kv',k))).data()?.v;window.__part=async()=>(await fb.getDocs(profileParts('main',user.uid))).docs.map(d=>d.data().data).join('');"
    r.fulfill(body=t,content_type='text/javascript')
G=lambda i,t:{'id':i,'src':'direct','san':['e4','e5','Nf3','Nc6','Bb5'],'t':t,'w':'Kit','b':'R '+i,'col':'w','res':'1-0','tc':'5+0','why':'resign'}
ADD="g=>{const a=JSON.parse(localStorage.getItem('ot.games')||'[]');a.unshift(g);localStorage.setItem('ot.games',JSON.stringify(a));}"
with sync_playwright() as pw:
    b=pw.chromium.launch()
    def ctx():
        c=b.new_context(service_workers='block');c.route('**/account.js',acc);c.route('https://*.workers.dev/**',lambda r:r.abort());c.route('https://lichess.org/**',lambda r:r.fulfill(json={}));return c
    def go(c,p=None):
        n=p is None;p=p or c.new_page()
        if n:p.on('pageerror',lambda e:errs.append(str(e)))
        p.goto(f'http://localhost:{port}/{path}');p.wait_for_function('window.APP_OK===true',timeout=30000);p.wait_for_timeout(6000);return p
    ids=lambda s:sorted(x['id'] for x in json.loads(s or '[]'));loc=lambda p:ids(p.evaluate("localStorage.getItem('ot.games')"));cl=lambda p:ids(p.evaluate("window.__cloud('ot.games')"))
    def till(p,f):return any(f() or p.wait_for_timeout(500) for _ in range(40))
    A=ctx();p=go(A);p.evaluate("s=>window.__login(s)",'big'+port+path.strip('/'));p.wait_for_timeout(7000)
    for i in range(5):p.evaluate(ADD,G('a%d'%i,1000+i))
    ok(till(p,lambda:len(cl(p))==5),'five games reach the cloud');p.wait_for_timeout(1000)
    A.add_init_script("if(localStorage.zbad){window.__BIGMS=500;const o=IDBFactory.prototype.open;IDBFactory.prototype.open=function(n){return n==='ot-big'?{}:o.apply(this,arguments);};}")
    p.evaluate("localStorage.zbad=1");go(A,p);ok(p.evaluate('BIG.hold'),'a start without IndexedDB')
    p.evaluate(ADD,G('alone',5000));p.wait_for_timeout(9000);ok(len(cl(p))==5,'the cloud keeps its five games '+str(cl(p)))
    # meanwhile another device plays
    B=ctx();q=go(B);q.evaluate("s=>window.__login(s)",'big'+port+path.strip('/'));q.wait_for_timeout(9000);ok(len(loc(q))==5,'another device gets the five')
    q.evaluate(ADD,G('other',6000));ok(till(q,lambda:'other' in cl(q)),'and plays one more')
    p.evaluate("localStorage.removeItem('zbad')");go(A,p);want=sorted(['a0','a1','a2','a3','a4','alone','other'])
    ok(till(p,lambda:loc(p)==want),'IndexedDB back: all seven here '+str(loc(p)));ok(till(p,lambda:cl(p)==want),'in the cloud '+str(cl(p)));ok(till(q,lambda:loc(q)==want),'and on the other device '+str(loc(q)))
    ok(not errs,'no errors '+str(errs[:3]));print('FAILS',F);b.close()
