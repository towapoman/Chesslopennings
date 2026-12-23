"""Game-invite and friend-request notifications, end to end with a real push service (Edge) and a local relay on 8932.
   usage: t300push.py <repo root> <out dir>. Accounts are faked; everything else is the real app."""
import sys,tempfile,threading,http.server,functools,json
from playwright.sync_api import sync_playwright
root,out=sys.argv[1:3];DEV={}
ACC="""const q=(m,b)=>fetch('/__dev',{method:m,body:b&&JSON.stringify(b)});
window.ACC={signedIn:()=>true,uid:()=>'u'+localStorage.getItem('ot.fid'),handle:()=>localStorage.getItem('ot.handle'),validName:()=>true,lookup:async n=>n==='Bea'?{uid:'uBBBBB2',fid:'BBBBB2',user:'Bea'}:null,sendReq:async()=>{const isNew=!window.__sent;window.__sent=1;return {ok:true,status:'pending',isNew}},lookupCode:async()=>null,
codeUid:async f=>'u'+f,friendAccountReady:async()=>{},google:()=>true,profile:async()=>null,listInbox:async()=>window.__rows||[],declineReq:async()=>{window.__dec=1;return true},listOutbox:async()=>[],watchInbox:f=>{window.__inbox=f},linked:async()=>true,
pushSave:async(id,s)=>{await q('POST',s);return true},pushDrop:async()=>{await q('DELETE')},pushDevices:async(u,k)=>u==='uBBBBB2'?(await (await fetch('/__dev')).json()).filter(d=>k==='fr'?d.f===true:d.g!==false):[]};
setTimeout(()=>dispatchEvent(new Event('ot-acc')),300);"""
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def out(s,b,t='application/json'):
        s.send_response(200);s.send_header('content-type',t);s.send_header('content-length',str(len(b)));s.end_headers();s.wfile.write(b)
    def do_GET(s):
        if s.path.startswith('/account.js'):return s.out(ACC.encode(),'text/javascript')
        if s.path=='/__dev':return s.out(json.dumps(list(DEV.values())).encode())
        super().do_GET()
    def do_POST(s):DEV['x']=json.loads(s.rfile.read(int(s.headers['content-length'])));s.out(b'{}')
    def do_DELETE(s):DEV.clear();s.out(b'{}')
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8931),functools.partial(H,directory=root));threading.Thread(target=srv.serve_forever,daemon=True).start()
U='http://127.0.0.1:8931/';fails=0
def ck(n,v,x=''):
    global fails
    fails+=not v;print('ok  ' if v else 'FAIL',n,x)
def seed(fid,h,f,fn):return f"if(!localStorage.getItem('ot.fid')){{localStorage.setItem('ot.fid','{fid}');localStorage.setItem('ot.handle','{h}');localStorage.setItem('ot.friends',JSON.stringify([{{id:'{f}',name:'{fn}',uid:'u{f}',t:1}}]));}}window.__PUSH_RELAY='http://127.0.0.1:8932/';"
def sub(g):
    # the push service can take a while to answer
    for i in range(40):
        g.wait_for_timeout(500)
        if DEV:break
    g.wait_for_timeout(800)
NOTES="navigator.serviceWorker.ready.then(r=>r.getNotifications()).then(a=>a.map(n=>({t:n.title,b:n.body,d:n.data})))"
with sync_playwright() as p:
    b=p.chromium.launch_persistent_context(tempfile.mkdtemp(),channel='msedge',headless=False,args=['--window-position=-2400,-2400'],viewport={'width':1280,'height':800},permissions=['notifications'])
    b.add_init_script(seed('BBBBB2','Bea','AAAAA2','Ana'))
    B=b.pages[0];errs=[];B.on('pageerror',lambda e:errs.append(str(e)));B.goto(U);B.wait_for_timeout(6500)
    sub(B);B.screenshot(path=out+'/start-pc.png')
    ck('already allowed: on by itself, device saved',B.evaluate('PUSH.on()') and bool(DEV),str(DEV)[:90]);ck('both settings boxes are ticked',B.locator('#ntfOn').is_checked() and B.locator('#ntfFr').is_checked())
    cb=p.chromium.launch();a=cb.new_context(viewport={'width':1280,'height':800});a.add_init_script(seed('AAAAA2','Ana','BBBBB2','Bea')+"localStorage.setItem('ot.pushAsk','1');")
    A=a.new_page();A.on('pageerror',lambda e:errs.append('A '+str(e)));A.goto(U);A.wait_for_timeout(2500)
    def invite():
        A.evaluate("window.frOpen();document.querySelector('[data-fid=BBBBB2]').click();document.querySelector('#fpPlay').click()")
    def wait(n=20):
        for i in range(n):
            x=K.evaluate(NOTES)
            if x:return x
            K.wait_for_timeout(1000)
        return []
    # app closed: only an unrelated page of the same origin is left to look at the notifications
    K=b.new_page();K.goto(U+'CREDITS.md');B.close()
    # credits page counts as a window of the scope but is not the app; blank tab takes the focus
    Z=b.new_page();Z.goto('about:blank');Z.bring_to_front()
    invite();n=wait();ck('notification with the app closed',len(n)==1 and n[0]['t'].startswith('Ana') ,n)
    A.wait_for_timeout(6000);print('     sender:',A.evaluate("[...document.querySelectorAll('*')].filter(e=>!e.children.length&&/friend|Notification/i.test(e.textContent)&&e.offsetParent).map(e=>e.textContent.slice(0,80)).slice(-3)"))
    A.screenshot(path=out+'/sender.png')
    code=n[0]['d']['code'] if n else 'XXXXXX'
    # the Accept button: a made-up click cannot open windows, so only look at what would be opened; then the Spanish texts
    SW=b.service_workers[0]
    r=SW.evaluate('''async()=>{let url='';const o=self.clients.openWindow,m=self.clients.matchAll;self.clients.openWindow=async u=>{url=u;};self.clients.matchAll=async()=>[];
      const n=(await self.registration.getNotifications())[0],a=n.actions.map(x=>x.action+':'+x.title).join();
      self.dispatchEvent(new NotificationEvent('notificationclick',{notification:n,action:'join'}));await new Promise(r=>setTimeout(r,500));
      self.clients.openWindow=o;self.clients.matchAll=m;return [a,url];}''')
    ck('Accept button opens the game',r[0]=='join:Accept' and r[1].endswith('?p='+code),r)
    r=SW.evaluate('''async()=>{const c=await caches.open('ot-push'),k='./__push',was=await (await c.match(k)).text(),out=[];await c.put(k,new Response('{"es":true}'));
      for(const v of [{id:'AAAAA2',name:'Ana',code:'ABCDEF',tc:'10+5'},{t:'fr',id:'DDDDD2',name:'Dora'}]){self.dispatchEvent(new PushEvent('push',{data:JSON.stringify(v)}));await new Promise(r=>setTimeout(r,700));
        for(const n of await self.registration.getNotifications()){out.push([n.title,n.body,...n.actions.map(a=>a.title)].join(' | '));n.close();}}
      await c.put(k,new Response(was));return out;}''')
    ck('texts in Spanish',r==['Ana te desafía a jugar | 10+5 · Toca para entrar | Aceptar','Dora quiere ser tu amigo | Toca para responder'],r)
    B=b.new_page();B.on('pageerror',lambda e:errs.append(str(e)));B.goto(U+'?p='+code)
    for i in range(20):
        B.wait_for_timeout(1000)
        if A.evaluate("!!localStorage.getItem('ot.p2g')") and B.evaluate("!!localStorage.getItem('ot.p2g')"):break
    ck('tap from closed: both in the game',A.evaluate("!!localStorage.getItem('ot.p2g')") and B.evaluate("!!localStorage.getItem('ot.p2g')"),f'{i+1}s');B.screenshot(path=out+'/joined.png')
    for X in (A,B):X.evaluate("localStorage.removeItem('ot.p2g')")
    K.evaluate('navigator.serviceWorker.ready.then(r=>r.getNotifications()).then(a=>a.forEach(n=>n.close()))')
    A.goto(U);A.evaluate("localStorage.removeItem('ot.p2g')");A.reload();B.goto(U);B.evaluate("localStorage.removeItem('ot.p2g')");B.reload();B.wait_for_timeout(3000);A.wait_for_timeout(2500)
    # app open behind another tab; tapping sends the worker's message to it
    Z.bring_to_front();invite();n=wait();ck('notification with the app in the background',len(n)==1,n)
    if n:B.evaluate("c=>navigator.serviceWorker.dispatchEvent(new MessageEvent('message',{data:{t:'ot-join',code:c}}))",n[0]['d']['code'])
    for i in range(20):
        B.wait_for_timeout(1000)
        if A.evaluate("!!localStorage.getItem('ot.p2g')") and B.evaluate("!!localStorage.getItem('ot.p2g')"):break
    ck('tap with the app open: both in the game',A.evaluate("!!localStorage.getItem('ot.p2g')") and B.evaluate("!!localStorage.getItem('ot.p2g')"),f'{i+1}s')
    B.evaluate("localStorage.removeItem('ot.p2g')");B.reload();B.wait_for_timeout(2000)
    # friend request from someone who is not a friend
    K.evaluate('navigator.serviceWorker.ready.then(r=>r.getNotifications()).then(a=>a.forEach(n=>n.close()))')
    d=cb.new_context(viewport={'width':1280,'height':800});d.add_init_script(seed('DDDDD2','Dora','ZZZZZ2','Zed')+"localStorage.setItem('ot.pushAsk','1');localStorage.setItem('ot.friends','[]');")
    D=d.new_page();D.on('pageerror',lambda e:errs.append('D '+str(e)));D.goto(U);D.wait_for_timeout(2500)
    add="window.frOpen();document.querySelector('#frIn').value='Bea';document.querySelector('#frF').requestSubmit()"
    Z.bring_to_front();D.evaluate(add);n=wait();ck('friend request notification',len(n)==1 and n[0]['t'].startswith('Dora ') and 'friend' in n[0]['t'],n)
    ck('sender sees it was sent','sent' in D.locator('#frMsg').inner_text().lower(),D.locator('#frMsg').inner_text())
    B.evaluate("navigator.serviceWorker.dispatchEvent(new MessageEvent('message',{data:{t:'ot-fr'}}))");B.wait_for_timeout(800)
    ck('tap with the app open: Friends page',B.locator('#frOv').is_visible());ck('and the notification is closed',not K.evaluate(NOTES))
    D.evaluate(add);D.wait_for_timeout(5000);ck('asking again does not notify again',not K.evaluate(NOTES))
    B.goto(U+'?fr=1');B.wait_for_timeout(2500);ck('tap from closed: Friends page',B.locator('#frOv').is_visible() and 'fr=' not in B.url);B.screenshot(path=out+'/friends.png')
    B.goto(U);B.wait_for_timeout(2500)
    # a request nobody answers is not declined
    R="{fromUid:'uEEEEE2',fromFid:'EEEEE2',fromUser:'Eli',toUid:'uBBBBB2',toFid:'BBBBB2',toUser:'Bea',status:'pending',t:1}"
    B.evaluate("window.__rows=[%s];__inbox(__rows)"%R);B.wait_for_timeout(1000);seen=B.locator('#frToast').is_visible();B.wait_for_timeout(22000)
    ck('unanswered request stays in the list',seen and not B.locator('#frToast').is_visible() and not B.evaluate('window.__dec') and B.evaluate("JSON.parse(localStorage.getItem('ot.frIn')).length")==1 and not B.evaluate("JSON.parse(localStorage.getItem('ot.frIgnored')||'[]').length"))
    B.evaluate("localStorage.removeItem('ot.frIn');__inbox(__rows)");B.wait_for_timeout(500);B.click('#frTn');B.wait_for_timeout(500);ck('the button does decline',B.evaluate('window.__dec')==1)
    B.evaluate("window.__rows=[];localStorage.removeItem('ot.frIgnored')");B.goto(U);B.wait_for_timeout(2500)
    # settings
    if B.locator('#landing').evaluate('e=>e.open'):B.evaluate("document.querySelector('#landing').close()")
    B.evaluate("document.querySelector('#gear').click()");B.wait_for_timeout(300);B.screenshot(path=out+'/settings-pc.png')
    B.evaluate("document.querySelector('#ntfFr').click()");B.wait_for_timeout(2500)
    ck('requests off, invites still on',DEV.get('x',{}).get('f') is False and DEV['x']['g'] is True and B.locator('#ntfOn').is_checked() and not B.locator('#ntfFr').is_checked())
    Z.bring_to_front();D.evaluate('window.__sent=0');D.evaluate(add);D.wait_for_timeout(5000);ck('requests off: no notification',not K.evaluate(NOTES))
    B.evaluate("document.querySelector('#ntfFr').click()");B.wait_for_timeout(2500);B.evaluate("document.querySelector('#ntfOn').click()");B.wait_for_timeout(2500)
    ck('invites off, requests on',DEV.get('x',{}).get('f') is True and DEV['x']['g'] is False)
    B.evaluate("document.querySelector('#ntfFr').click()");B.wait_for_timeout(2500)
    ck('both turned off: device removed, no subscription',not DEV and not B.evaluate("PUSH.on()") and B.evaluate("navigator.serviceWorker.ready.then(r=>r.pushManager.getSubscription())") is None)
    B.evaluate("document.querySelector('#ntfOn').click()");sub(B);ck('turned on again',bool(DEV) and B.locator('#ntfOn').is_checked())
    # both off stays off after opening again
    B.evaluate("document.querySelector('#ntfOn').click()");B.wait_for_timeout(2000)
    if B.locator('#ntfFr').is_checked():B.evaluate("document.querySelector('#ntfFr').click()");B.wait_for_timeout(2000)
    B.reload();B.wait_for_timeout(6500);ck('turned off stays off after opening again',not DEV and not B.evaluate('PUSH.on()'))
    # not asked yet: the first real tap asks, once; the answer is made up because the browser's own question cannot be tapped from here
    for ans in ('default','denied'):
        f=cb.new_context(viewport={'width':1280,'height':800});f.add_init_script("window.__perm=sessionStorage.perm||'default';window.__n=0;Object.defineProperty(Notification,'permission',{get:()=>__perm});Notification.requestPermission=async()=>{__n++;window.__act=navigator.userActivation.isActive;__perm=sessionStorage.perm='%s';return __perm};"%ans)
        F=f.new_page();F.on('pageerror',lambda e:errs.append('F '+str(e)));F.goto(U);F.wait_for_timeout(6500);before=F.evaluate('__n')
        F.mouse.click(640,400);F.wait_for_timeout(600);F.mouse.click(640,420);F.wait_for_timeout(600);one=F.evaluate('[__n,__act]')
        F.reload();F.wait_for_timeout(5500);F.mouse.click(640,400);F.wait_for_timeout(600);ck('asked on the first tap, only once ('+ans+')',before==0 and one==[1,True] and F.evaluate('__n')==0,[before,one]);f.close()
    # phone, blocked permission, Spanish
    c=cb.new_context(**{**p.devices['Pixel 7'],'locale':'es-ES'});c.add_init_script(seed('CCCCC2','Cid','AAAAA2','Ana')+"localStorage.setItem('ot.lang','es');")
    C=c.new_page();C.on('pageerror',lambda e:errs.append('C '+str(e)));C.goto(U);C.wait_for_timeout(2000)
    C.evaluate("document.querySelector('#landing').close();document.querySelector('#gear').click();document.querySelector('#ntfOn').click()");C.wait_for_timeout(1200);C.screenshot(path=out+'/settings-phone-es.png')
    ck('not allowed: box stays off',not C.locator('#ntfOn').is_checked(),C.locator('#ntfMsg').inner_text())
    ck('no page errors',not errs,errs);b.close();cb.close()
print('FAILS',fails)
