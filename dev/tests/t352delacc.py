# Delete account, end to end: the real app and rules on the emulators (set up as in t314friendly.py; empty them between runs).
# python t352delacc.py <port> [folder for screenshots]     (serve the app's folder on that port). Expect FAILS 0.
import sys,json,urllib.request
from playwright.sync_api import sync_playwright
port=sys.argv[1];shots=sys.argv[2] if len(sys.argv)>2 else '';F=0;errs=[]
def ok(v,m):
    global F
    print('ok  ' if v else 'FAIL',m,flush=True)
    if not v:F+=1
R='http://127.0.0.1:8399/v1/projects/demo-daily/databases/(default)/documents'
def call(m,u,b=None):
    q=urllib.request.Request(u,method=m,data=json.dumps(b).encode() if b is not None else None,headers={'Authorization':'Bearer owner','content-type':'application/json'})
    return json.loads(urllib.request.urlopen(q).read() or b'{}')
def everything():# every document there is, whatever its folder
    out,todo=[],['']
    while todo:
        d=todo.pop()
        for c in call('POST',R+d+':listCollectionIds',{}).get('collectionIds',[]):
            for x in call('GET',R+d+'/'+c+'?pageSize=300&showMissing=true').get('documents',[]):
                p=x['name'].split('/documents')[1];todo.append(p)
                if 'fields' in x:out.append((p,json.dumps(x['fields'])))
    return out
users=lambda:[u['localId'] for u in call('POST','http://127.0.0.1:9399/identitytoolkit.googleapis.com/v1/projects/demo-daily/accounts:query',{}).get('userInfo',[])]
def acc(r):
    t=r.fetch().text();a="db=fsM.getFirestore(app);";assert t.count(a)==1
    t=t.replace("projectId:'cheopennigs'","projectId:'demo-daily'").replace(a,a+"authM.connectAuthEmulator(auth,'http://127.0.0.1:9399',{disableWarnings:true});fsM.connectFirestoreEmulator(db,'127.0.0.1',8399);fb.reauthenticateWithPopup=async()=>{window.__re=(window.__re||0)+1;if(window.__reErr)throw Object.assign(new Error('x'),{code:window.__reErr});};if(localStorage.getItem('zfail')){const d=fb.deleteDoc;fb.deleteDoc=r=>localStorage.getItem('zfail')&&r.path.startsWith('handles/')?Promise.reject(new Error('x')):d(r);}")
    t+="\nwindow.__login=async s=>{const r=await fb.signInWithCredential(auth,fb.GoogleAuthProvider.credential(JSON.stringify({sub:s,email:s+'@x.test',email_verified:true})));updateUser(r.user);};"
    r.fulfill(body=t,content_type='text/javascript')
with sync_playwright() as pw:
    b=pw.chromium.launch()
    def dev(who,phone=False,lang='en',login=True):
        c=b.new_context(**({**pw.devices['Pixel 5']} if phone else {'viewport':{'width':1366,'height':768}}),service_workers='block');c.calls=[]
        def worker(r):
            c.calls.append(r.request.url+' '+(r.request.post_data or ''));r.fulfill(json={'ok':True,'rows':[]},headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'})
        c.route('**/account.js',acc);c.route('https://*.workers.dev/**',worker);c.route('https://lichess.org/**',lambda r:r.fulfill(json={}));c.route('https://explorer.lichess.ovh/**',lambda r:r.fulfill(json={'moves':[]}))
        c.add_init_script("if(!localStorage.getItem('ot.lang')){localStorage.setItem('ot.lang','%s');localStorage.setItem('ot.prof',JSON.stringify({name:'%s',t:1}));localStorage.setItem('ot.lines.v1',JSON.stringify([{id:'l1',side:'w',moves:['e4','e5'],name:'mine'}]));}"%(lang,who))
        p=c.new_page();p.set_default_timeout(12000);p.on('pageerror',lambda e:errs.append(who+' '+str(e)) if 'Access is denied' not in str(e) else None);p.goto(f'http://localhost:{port}/');p.wait_for_timeout(2500)
        if login:p.evaluate("s=>window.__login(s)",who);p.wait_for_timeout(9000)
        return p
    get=lambda p,k:p.evaluate("k=>localStorage.getItem(k)",k)
    def till(p,f,n=60):
        for _ in range(n):
            try:
                if f():return True
            except Exception as e:
                if 'context was destroyed' not in str(e):raise
            p.wait_for_timeout(500)
        return False
    prof=lambda p:p.evaluate("()=>{const l=document.querySelector('#landing');if(l.open)document.querySelector('#landBoard').click();}") or p.wait_for_timeout(900) or p.evaluate("()=>document.querySelector('#bProf').click()")
    msg=lambda p:p.evaluate("()=>document.querySelector('#prAccStatus').textContent")
    def press(p):p.click('#prAccDel');p.wait_for_timeout(300)
    # Ann on two devices, her friend Bob, games between them
    A=dev('annie',phone=True);A2=dev('annie');B=dev('bobby',lang='es');U=lambda p:p.evaluate("ACC.uid()");a,bo=U(A),U(B);afid=get(A,'ot.fid')
    hit=lambda p,n:p.evaluate("n=>ACC.lookup(n)",n)
    till(A,lambda:hit(A,'bobby') and hit(A,'annie'));ok(A.evaluate("async n=>(await ACC.sendReq(await ACC.lookup(n))).ok",'bobby') and till(B,lambda:B.evaluate("async()=>(await ACC.listInbox()).length>0")) and B.evaluate("u=>ACC.acceptReq(u)",a),'two friends')
    new=lambda p,i,w,bl:p.evaluate("([i,w,b,me,f])=>ACC.dailyNew(i,{w,b,wf:'AAAAAA',bf:'BBBBBB',wn:'annie',bn:'bobby',days:3})",[i,w,bl,0,0])
    move=lambda p,i,m:p.evaluate("([i,m])=>ACC.dailyDo(i,x=>({m:[...x.m,m],t:1,st:'on',win:'',d:''}))",[i,m])
    for i in ('i'*16,'n'*16,'p'*16):new(A,i,a,bo)
    for i in ('n'*16,'p'*16):B.evaluate("i=>ACC.dailyDo(i,x=>({st:'on',t:1}))",i)
    move(A,'p'*16,'e2e4');move(B,'p'*16,'e7e5')
    A.evaluate("()=>{localStorage.setItem('ot.notes',JSON.stringify({k:'secret'}));localStorage.setItem('ot.liTok','tok');localStorage.setItem('ot.cond',JSON.stringify({abcdefgh:[{b:'',l:['e2e4','e7e5']}]}));}");A.wait_for_timeout(8000);A.reload();A.wait_for_timeout(9000)
    d=everything();ok(any(a in p for p,_ in d) and any('secret' in v for _,v in d),f'online before: {sum(a in p or a in v for p,v in d)} documents')
    # the question, No, and closing Google's window change nothing
    prof(A);A.wait_for_timeout(600);ok(A.is_visible('#prAccDel'),'the button is there')
    if shots:
        A.screenshot(path=shots+'/profile.png');B.set_viewport_size({'width':360,'height':740});prof(B);B.wait_for_timeout(600);B.screenshot(path=shots+'/profile-es.png');B.set_viewport_size({'width':1366,'height':768})
    press(A);ok(A.is_visible('#dxOv'),'it asks first')
    if shots:A.screenshot(path=shots+'/ask.png')
    A.click('#dxNo');A.wait_for_timeout(500);ok(not A.evaluate("window.__re||0"),'No: nothing')
    A.evaluate("window.__reErr='auth/popup-closed-by-user'");press(A);A.click('#dxYes');A.wait_for_timeout(1500);ok(len(everything())>=len(d) and U(A)==a and A.is_enabled('#prAccDel'),"closing Google's window: nothing")
    A.evaluate("window.__reErr='auth/user-mismatch'");press(A);A.click('#dxYes');A.wait_for_timeout(1500);ok('Nothing was deleted' in msg(A) and U(A)==a,'another Google account: nothing')
    # yes
    A.evaluate("window.__reErr=''");A.context.calls.clear();press(A);A.click('#dxYes');ok(till(A,lambda:'has been deleted' in msg(A)),'deleted: '+msg(A));A.wait_for_timeout(3000)
    if shots:A.screenshot(path=shots+'/done.png')
    ok(any('/set' in c and '"lines":[]' in c for c in A.context.calls) and any('/forget' in c for c in A.context.calls),'the premove and Lichess friends servers are told '+str([c[:90] for c in A.context.calls]))
    ok(a not in users() and bo in users(),'the account is gone, the friend\'s is not')
    left=[(p,v) for p,v in everything() if a in p or a in v or afid in p];ok(all(p in('/daily/'+'n'*16,'/daily/'+'p'*16,'/users/'+bo+'/apps/main/kv/ot.friends') for p,_ in left),'nothing of hers left but what is in the friend\'s lists: '+str([p for p,_ in left]))
    g={p:json.loads(v) for p,v in left};q=lambda i,k:g['/daily/'+i*16][k]
    ok(q('p','st')['stringValue']=='resign' and q('p','win')['stringValue']=='b' and q('n','st')['stringValue']=='aborted' and '/daily/'+'i'*16 not in g,'games: resigned, aborted, invitation withdrawn')
    ok('mine' in (get(A,'ot.lines.v1') or '') and 'secret' in (get(A,'ot.notes') or '') and not get(A,'ot.accUid') and not get(A,'ot.handle'),'what is on the device stays');ok(not A.is_visible('#prAccDel') and A.is_visible('#prAccB'),'signed out')
    # the other device leaves by itself and puts nothing back
    ok(till(A2,lambda:not U(A2)),'the other device is out');ok('mine' in (get(A2,'ot.lines.v1') or ''),'and keeps its lines');A2.evaluate("()=>localStorage.setItem('ot.notes',JSON.stringify({k:'again'}))");A2.wait_for_timeout(7000);A2.reload();A2.wait_for_timeout(6000)
    ok(not any(p.startswith('/users/'+a) for p,_ in everything()),'nothing comes back')
    # the friend is untouched and sees the end of the game
    B.evaluate('frOpen()');ok(till(B,lambda:'annie' not in (get(B,'ot.friends') or '')),'and she leaves the friend\'s list when it is opened');ok(hit(B,'annie') is None and hit(B,'bobby') is not None,'the username is free, the friend keeps theirs')
    # signing in again: a new account, with what the device has
    A.evaluate("s=>window.__login(s)",'annie');A.wait_for_timeout(9000);n=U(A);ok(n and n!=a and any(p.startswith('/users/'+n) and 'secret' in v for p,v in everything()),'signing in again starts a new account with this device\'s data')
    # something cannot be deleted: the account stays and it can be tried again
    A.evaluate("localStorage.setItem('zfail','1')");A.reload();A.wait_for_timeout(9000);prof(A);A.wait_for_timeout(500);press(A);A.click('#dxYes');ok(till(A,lambda:'Try again' in msg(A)) and n in users(),'a failure: the account stays');A.wait_for_timeout(5000)
    ok(any(p.startswith('/users/'+n) and 'secret' in v for p,v in everything()),'and its data is back')
    A.evaluate("localStorage.removeItem('zfail')");press(A);A.click('#dxYes');ok(till(A,lambda:'has been deleted' in msg(A)) and n not in users(),'trying again works')
    # a guest
    G=dev('guest1',lang='es',login=False);prof(G);G.wait_for_timeout(500);ok(not G.is_visible('#prAccDel'),'no account: no button');G.evaluate("ACC.friendAccountReady()");G.wait_for_timeout(9000);gu=U(G)
    ok(G.is_visible('#prAccDel') and any(gu in p for p,_ in everything()),'a guest has it too: '+G.inner_text('#prAccDel'))
    if shots:G.screenshot(path=shots+'/guest.png')
    press(G);G.click('#dxYes');ok(till(G,lambda:gu not in users()),'guest deleted');G.wait_for_timeout(1500);ok(not any(gu in p or gu in v for p,v in everything()) and not G.evaluate("window.__re||0"),'with all it had, without asking Google')
    ok(not errs,'no errors '+str(errs[:3]));print('FAILS',F);b.close()
