# Two devices of one account that change things at the same time, on the emulators (set up as in t314friendly.py): notes and lines of both stay,
# deleted premoves stay deleted, one refused write does not hold back the others. python t331twodev.py <port>   Expect FAILS 0.
import sys,json
from playwright.sync_api import sync_playwright
port=sys.argv[1];F=0;errs=[]
def ok(v,m):
    global F
    print('ok  ' if v else 'FAIL',m,flush=True)
    if not v:F+=1
def acc(r):
    t=r.fetch().text()
    for a,b in (("projectId:'cheopennigs'","projectId:'demo-daily'"),("fb={...authM,...fsM};","fb={...authM,...fsM};{const s=fb.setDoc;fb.setDoc=(r,...a)=>{const k=r.path.split('/').pop();if(k===window.__bad){(window.__tried=(window.__tried||0)+1);return Promise.reject(Object.assign(new Error('x'),{code:'internal'}));}return s(r,...a);};}"),("30000*2**c.tries++","3000*2**c.tries++"),("db=fsM.getFirestore(app);","db=fsM.getFirestore(app);authM.connectAuthEmulator(auth,'http://127.0.0.1:9399',{disableWarnings:true});fsM.connectFirestoreEmulator(db,'127.0.0.1',8399);")):
        assert t.count(a)==1,a;t=t.replace(a,b)
    t+="\nwindow.__login=async s=>{const r=await fb.signInWithCredential(auth,fb.GoogleAuthProvider.credential(JSON.stringify({sub:s,email:s+'@x.test',email_verified:true})));updateUser(r.user);};window.__net=v=>v?fb.enableNetwork(db):fb.disableNetwork(db);"
    r.fulfill(body=t,content_type='text/javascript')
with sync_playwright() as pw:
    b=pw.chromium.launch();who='two'+port
    def dev():
        c=b.new_context(viewport={'width':1366,'height':768},service_workers='block')
        c.route('**/account.js',acc);c.route('https://*.workers.dev/**',lambda r:r.abort());c.route('https://lichess.org/**',lambda r:r.fulfill(json={}));c.route('https://explorer.lichess.ovh/**',lambda r:r.fulfill(json={'moves':[]}))
        c.add_init_script("if(!localStorage.getItem('ot.lang')){localStorage.setItem('ot.lang','en');localStorage.setItem('ot.prof',JSON.stringify({name:'%s',t:1}));}"%who)
        p=c.new_page();p.on('pageerror',lambda e:errs.append(str(e)) if 'Access is denied' not in str(e) else None);p.goto(f'http://localhost:{port}/');p.wait_for_timeout(2500)
        p.evaluate("s=>window.__login(s)",who);p.wait_for_timeout(9000);board(p);return p
    board=lambda p:p.evaluate("()=>{const l=document.querySelector('#landing');if(l&&l.open)document.querySelector('#landBoard').click();}")
    get=lambda p,k:json.loads(p.evaluate("k=>localStorage.getItem(k)",k) or 'null')
    def till(p,k,f,n=40):
        for _ in range(n):
            if f(get(p,k)):return True
            p.wait_for_timeout(500)
        return False
    def note(p,sqs,text):   # plays the moves on the board and writes a note there
        for _ in range(12):p.keyboard.press('ArrowLeft')
        for s in sqs:p.click(f'#board [data-s="{s}"]');p.wait_for_timeout(250)
        p.evaluate("()=>document.querySelector('#bNote').click()");p.fill('#noteTx',text);p.click('#noteOk');p.wait_for_timeout(200)
    vals=lambda o:sorted((o or {}).values())
    A=dev();B=dev()
    note(A,['e2','e4'],'zero');ok(till(B,'ot.notes',lambda o:vals(o)==['zero']),'a note reaches the other device')
    B.reload();B.wait_for_timeout(9000);board(B)
    note(A,['d2','d4'],'from A');ok(till(B,'ot.notes',lambda o:'from A' in vals(o)),'B has it stored, not refreshed yet')
    note(B,['c2','c4'],'from B');ok(vals(get(B,'ot.notes'))==['from A','from B','zero'],'B writes another: both stay '+str(vals(get(B,'ot.notes'))))
    ok(till(A,'ot.notes',lambda o:vals(o)==['from A','from B','zero']),'and on A too '+str(vals(get(A,'ot.notes'))))
    # at the same moment, before either has seen the other's
    note(A,['g1','f3'],'A2');note(B,['b1','c3'],'B2');all5=['A2','B2','from A','from B','zero']
    ok(till(A,'ot.notes',lambda o:vals(o)==all5) and till(B,'ot.notes',lambda o:vals(o)==all5),'at the same time: both stay '+str(vals(get(A,'ot.notes')))+str(vals(get(B,'ot.notes'))))
    # one without internet
    A.evaluate("__net(false)");note(A,['f2','f4'],'A3');note(B,['b2','b3'],'B3');B.wait_for_timeout(6000);A.evaluate("__net(true)");w=lambda o:'A3' in vals(o) and 'B3' in vals(o)
    ok(till(A,'ot.notes',w) and till(B,'ot.notes',w),'one offline: both stay')
    # a deleted note stays deleted
    A.reload();B.reload();A.wait_for_timeout(9000);B.wait_for_timeout(9000);board(A);board(B)
    for s in ['e2','e4']:A.click(f'#board [data-s="{s}"]');A.wait_for_timeout(250)
    note(A,['e2','e4'],'');ok(till(B,'ot.notes',lambda o:'zero' not in vals(o)),'deleted on A: gone on B');note(B,['a2','a3'],'B4');ok('zero' not in vals(get(B,'ot.notes')),'and B saving another does not bring it back');ok(till(A,'ot.notes',lambda o:'B4' in vals(o) and 'zero' not in vals(o)),'nor on A')
    # premoves deleted here do not come back from the cloud
    put=lambda p,k,v:p.evaluate("([k,v])=>localStorage.setItem(k,v)",[k,v])
    put(A,'ot.cond',json.dumps({'gameid01':[{'b':'e2e4','l':['e7e5','g1f3']}]}));ok(till(B,'ot.cond',lambda o:bool(o)),'premoves on both');put(A,'ot.cond','{}');ok(till(B,'ot.cond',lambda o:o=={}),'deleted on both')
    A.reload();A.wait_for_timeout(9000);ok(get(A,'ot.cond')=={},'and after opening again '+str(get(A,'ot.cond')))
    # one write fails
    A.evaluate("()=>{const ks=[];for(let i=0;i<localStorage.length;i++)ks.push(localStorage.key(i));window.__bad='ot.zz1'}");put(A,'ot.zz1','"bad"')
    for i in range(2,6):put(A,'ot.zz%d'%i,'"v%d"'%i)
    ok(till(B,'ot.zz5',lambda o:o=='v5') and till(B,'ot.zz2',lambda o:o=='v2'),'one write fails: the others are sent');A.wait_for_timeout(8000);n=A.evaluate('window.__tried');ok(2<=n<=5,'it is tried again, slower each time: %d times'%n)
    A.evaluate("()=>{window.__bad=''}");ok(till(B,'ot.zz1',lambda o:o=='bad',60),'and it arrives in the end without touching anything');ok(A.evaluate("document.querySelector('#prAccStatus').textContent")=='','no error left on screen')
    ok(not errs,'no errors '+str(errs[:3]));print('FAILS',F);b.close()
