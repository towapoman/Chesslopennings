# Daily games with a friend, end to end: the real app with the real firestore.rules on the Firebase emulators (auth 9399, firestore 8399, project demo-daily).
# python t314friendly.py <port> [folder for screenshots]     (serve the app's folder on that port). Expect FAILS 0.
import sys,json,time,urllib.request
from playwright.sync_api import sync_playwright
port=sys.argv[1];shots=sys.argv[2] if len(sys.argv)>2 else '';F=0;errs=[]
def ok(v,m):
    global F
    print('ok  ' if v else 'FAIL',m,flush=True)
    if not v:F+=1
DB='http://127.0.0.1:8399/v1/projects/demo-daily/databases/(default)/documents/'
def rest(m,p,b=None,tok='owner'):
    q=urllib.request.Request(DB+p,method=m,data=json.dumps(b).encode() if b else None,headers={'Authorization':'Bearer '+tok,'content-type':'application/json'})
    try:return json.loads(urllib.request.urlopen(q).read() or b'{}')
    except urllib.error.HTTPError as e:return {'err':e.code}
games=lambda:{d['name'].split('/')[-1]:d['fields'] for d in rest('GET','daily?pageSize=50').get('documents',[])}
def acc(r):
    t=r.fetch().text();a="db=fsM.getFirestore(app);";assert t.count(a)==1
    t=t.replace("projectId:'cheopennigs'","projectId:'demo-daily'").replace(a,a+"authM.connectAuthEmulator(auth,'http://127.0.0.1:9399',{disableWarnings:true});fsM.connectFirestoreEmulator(db,'127.0.0.1',8399);")
    t+="\nwindow.__login=async s=>{const r=await fb.signInWithCredential(auth,fb.GoogleAuthProvider.credential(JSON.stringify({sub:s,email:s+'@x.test',email_verified:true})));updateUser(r.user);};window.__fb=()=>({fb,db,user});"
    r.fulfill(body=t,content_type='text/javascript')
with sync_playwright() as pw:
    b=pw.chromium.launch()
    def dev(name,phone=False,lang='en'):
        c=b.new_context(**({**pw.devices['Pixel 5']} if phone else {'viewport':{'width':1366,'height':768}}),service_workers='block')
        c.route('**/account.js',acc);c.route('https://lichess.org/**',lambda r:r.fulfill(json={}));c.route('https://explorer.lichess.ovh/**',lambda r:r.fulfill(json={'moves':[]}))
        c.add_init_script("if(!localStorage.getItem('ot.lang')){localStorage.setItem('ot.lang','%s');localStorage.setItem('ot.prof',JSON.stringify({name:'%s',t:1}));}"%(lang,name))
        p=c.new_page();p.set_default_timeout(12000);p.on('pageerror',lambda e:errs.append(name+' '+str(e)) if 'Access is denied' not in str(e) else None);p.goto(f'http://localhost:{port}/');p.wait_for_timeout(2500);return p
    def till(p,js,arg=None,ms=12000):
        try:p.wait_for_function(js,arg=arg,timeout=ms);return True
        except Exception:return False
    login=lambda p,s:(p.evaluate("s=>window.__login(s)",s),till(p,"()=>ACC.google()&&!!ACC.handle()"),p.wait_for_timeout(3500))
    def play(p):p.evaluate("()=>{const l=document.querySelector('#landing');if(l.open)l.close();document.querySelector('#bOnline').click();}");p.wait_for_timeout(500)
    side=lambda p:p.inner_text('#onSide')
    def mv(p,a,z,yes=True):
        for s in (a,z):
            x=p.evaluate("s=>{const e=document.querySelector('#onBoard').getBoundingClientRect(),w=e.width/8;let c='abcdefgh'.indexOf(s[0]),r=8-+s[1];if(window.__ON.G.col==='b'){c=7-c;r=7-r;}return [e.x+(c+.5)*w,e.y+(r+.5)*w];}",s);p.mouse.click(*x);p.wait_for_timeout(150)
        if yes:p.click('#onCfY');p.wait_for_timeout(500)
    has=lambda p,m:till(p,"m=>window.__ON.G&&window.__ON.G.moves.join(' ')===m",m)
    pick=lambda p,col:(p.click('#p2B'),p.wait_for_timeout(300),p.click(f'[data-col={col}]'),p.click('#onTcB'),p.click('.tc[data-k=d3]'),p.wait_for_timeout(300))
    A=dev('Ana',True);B=dev('Beto')
    # without Google: told why, not a dead button
    play(A);pick(A,'white');ok('Google account' in side(A) and A.is_enabled('#dlSign') and not A.query_selector('#p2New'),'not signed in: says it needs Google, with the button')
    if shots:A.screenshot(path=shots+'/gate.png')
    A.click('.onBkB');login(A,'ana');login(B,'beto');A.reload();B.reload();A.wait_for_timeout(5000)
    hb=B.evaluate("ACC.handle()");r=A.evaluate("async n=>{const h=await ACC.lookup(n);return [h,await ACC.sendReq(h)]}",hb);B.wait_for_timeout(500)
    # not accepted yet: the rules refuse the invitation
    ids=dict(a=A.evaluate("[ACC.uid(),localStorage['ot.fid'],ACC.handle()]"),b=B.evaluate("[ACC.uid(),localStorage['ot.fid'],ACC.handle()]"))
    inv="async ([w,b,x])=>{try{await ACC.dailyNew(x.id||'abcdefghABCDEFGH',{w:w[0],b:b[0],wf:w[1],bf:b[1],wn:'x',bn:'y',days:3,...(x.o||{})});return 'done'}catch(e){return e.code||e.message}}"
    ok(A.evaluate(inv,[ids['a'],ids['b'],{}])=='permission-denied','no game with someone who has not accepted you')
    till(B,"()=>!document.querySelector('#frToast').hidden");B.click('#frTy');till(B,"()=>JSON.parse(localStorage['ot.friends']||'[]').length");B.wait_for_timeout(1500)
    for p,o in ((A,ids['b']),(B,ids['a'])):
        p.evaluate("([u,f,n])=>{const a=JSON.parse(localStorage['ot.friends']||'[]');if(!a.some(x=>x.id===f))a.push({id:f,uid:u,name:n,pic:'',rt:{},t:Date.now()});localStorage['ot.friends']=JSON.stringify(a);}",o)
    ok(A.evaluate(inv,[ids['a'],ids['b'],{'o':{'days':900}}])=='permission-denied','no made-up time limits')
    # invite
    play(A);pick(A,'white');ok(A.inner_text('#p2New')=='Choose a friend','signed in: asks for a friend');A.click('#p2New');ok('choose a friend' in side(A),'and says so when tapped')
    A.click(f"[data-pf='{ids['b'][1]}']");ok('Invite' in A.inner_text('#p2New') and A.is_enabled('#p2New'),'a daily invite can be sent: the button works')
    if shots:A.screenshot(path=shots+'/invite.png')
    A.click('#p2New');ok(till(A,"()=>/Waiting/.test(document.querySelector('#onSide').innerText)"),'the invite is listed as waiting')
    ok(till(B,"()=>!document.querySelector('#frToast').hidden&&/daily game/.test(document.querySelector('#frToast').innerText)"),'the friend sees it at once')
    if shots:B.screenshot(path=shots+'/toast.png');A.screenshot(path=shots+'/sent.png')
    g=list(games())[0];ok(A.evaluate("i=>ACC.dailyDo(i,()=>({st:'on',t:1})).then(()=>'done',e=>e.code)",g)=='permission-denied','you cannot accept your own invite')
    B.click('#frTy');ok(till(B,"()=>window.__ON.G&&window.__ON.G.fd&&window.__ON.G.col==='b'"),'accepted: the game opens, Black')
    ok(till(A,"()=>/Your turn/.test(document.querySelector('#onSide').innerText)"),'and shows in the other list with your turn');ok('3d' in side(A) or '2d 23h' in side(A),'with the time left')
    if shots:A.screenshot(path=shots+'/list.png')
    A.click('[data-df]');A.wait_for_timeout(500);mv(A,'e2','e4');ok(has(B,'e2e4'),'move arrives');ok(not B.query_selector('#onCdP') and B.query_selector('#onAnS') is not None,'Analyse yes, saved premoves no')
    if shots:B.screenshot(path=shots+'/game_pc.png');A.screenshot(path=shots+'/game_phone.png')
    tr="([i,c])=>ACC.dailyDo(i,x=>({...c,...(c.add?{m:x.m.concat(c.add)}:{}),add:undefined})).then(()=>'done',e=>e.code||e.message)"
    raw="async ([i,c])=>{const {fb,db}=__fb();if(c.t)c.t=fb.serverTimestamp();try{await fb.runTransaction(db,async x=>{x.update(fb.doc(db,'daily',i),c)});return 'done'}catch(e){return e.code}}"
    t=lambda p,c:p.evaluate(raw,[g,c])
    ok(t(A,{'m':['e2e4','e7e5'],'t':1})=='permission-denied',"cannot move for the friend")
    ok(t(B,{'m':['d2d4','e7e5'],'t':1})=='permission-denied','cannot change earlier moves')
    ok(t(B,{'st':'resign','win':'b'})=='permission-denied','cannot make the friend resign')
    ok(t(B,{'st':'outoftime','win':'b'})=='permission-denied','cannot claim time before it is up');ok(t(B,{'days':14})=='permission-denied','cannot change the time limit')
    # both can leave; the friend moves with the app closed
    A.click('#onClose');A.wait_for_timeout(300);ok(not A.evaluate("!!window.__ON.G"),'Back leaves the game');A.goto('about:blank')
    mv(B,'e7','e5');A.goto(f'http://localhost:{port}/?dly={g}');ok(has(A,'e2e4 e7e5'),'app closed meanwhile: tapping the notification opens the game with the move')
    A.wait_for_timeout(500);mv(A,'g1','f3',False);A.click('#onCfN');ok(has(A,'e2e4 e7e5'),'No takes the move back');mv(A,'d1','h5');ok(has(B,'e2e4 e7e5 d1h5'),'and it goes on')
    # draw offer declined, then mate
    B.click('#onDraw');B.click('#onDraw');ok(till(A,"()=>!!document.querySelector('#onDn')"),'draw offered');A.click('#onDn');A.wait_for_timeout(600);ok(games()[g]['d']['stringValue']=='','and declined')
    mv(B,'b8','c6');has(A,'e2e4 e7e5 d1h5 b8c6');mv(A,'f1','c4');has(B,'e2e4 e7e5 d1h5 b8c6 f1c4');mv(B,'g8','f6');has(A,'e2e4 e7e5 d1h5 b8c6 f1c4 g8f6')
    B.click('#onClose');B.wait_for_timeout(300);mv(A,'h5','f7');ok(till(A,"()=>window.__ON.G.over&&/You won/.test(document.querySelector('#onRes').innerText)"),'mate: won')
    hist="()=>(JSON.parse(localStorage['ot.games']||'[]')[0]||{})"
    h=A.evaluate(hist);ok(h.get('res')=='1-0' and h.get('src')=='direct' and h.get('cat')=='correspondence' and h.get('tc')=='3 days' and len(h['san'])==7,'saved in the history')
    ok(till(B,"()=>/You lost/.test(document.querySelector('#onSide').innerText)"),'the friend sees the result in the list');B.click('[data-df]');ok(till(B,"()=>window.__ON.G.over"),'and can look at it');B.wait_for_timeout(1500)
    if shots:B.screenshot(path=shots+'/end.png')
    ok(B.evaluate(hist).get('res')=='1-0' and not games(),'saved for both, and the finished game leaves the cloud')
    # decline, cancel, time out
    for p in (A,B):p.reload();p.wait_for_timeout(5000);play(p)
    def send():
        pick(A,'white');A.click(f"[data-pf='{ids['b'][1]}']");A.click('#p2New');till(A,"()=>/Waiting/.test(document.querySelector('#onSide').innerText)")
    send();till(B,"()=>!!document.querySelector('[data-dx]')");B.evaluate("document.querySelector('#frTn').click()");ok(till(A,"()=>/declined/.test(document.querySelector('#onMsg').innerText)"),'declined: the other one is told')
    send();A.click('[data-dx]');ok(till(B,"()=>!document.querySelector('[data-da]')") and not games() and till(B,"()=>document.querySelector('#frToast').hidden"),'an invite can be cancelled, and its notice goes')
    send();till(B,"()=>!!document.querySelector('[data-da]')");B.wait_for_timeout(300);B.evaluate("(document.querySelector('#frToast').hidden?document.querySelector('[data-da]'):document.querySelector('#frTy')).click()");till(B,"()=>window.__ON.G&&window.__ON.G.fd");A.click('[data-df]');A.wait_for_timeout(400)
    mv(A,'e2','e4');has(B,'e2e4');mv(B,'e7','e5');has(A,'e2e4 e7e5');g=list(games())[0]
    old=time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime(time.time()-4*86400));rest('PATCH',f'daily/{g}?updateMask.fieldPaths=t',{'fields':{'t':{'timestampValue':old}}})
    ok(till(B,"()=>window.__ON.G.over&&/You won/.test(document.querySelector('#onRes').innerText)") and till(A,"()=>window.__ON.G.over&&/You lost/.test(document.querySelector('#onRes').innerText)"),'three days without moving: lost on time')
    # a stranger sees nothing
    B.wait_for_timeout(1000);A.reload();A.wait_for_timeout(5000);play(A);send();g=list(games())[0]
    C=dev('Eva');login(C,'eva');ok(C.evaluate("async i=>{const {fb,db}=__fb();try{await fb.getDoc(fb.doc(db,'daily',i));return 'read'}catch(e){return e.code}}",g)=='permission-denied','nobody else can read the game')
    ok(not errs,'no errors '+str(errs[:3]));print('FAILS',F);b.close()
