# The big lists (games, analyses, history) in IndexedDB: moved without loss, kept over reloads, two tabs, a start without IndexedDB, an interrupted move,
# an older version of the app writing meanwhile, backup and restore, more than 5 MB. python t353bigstore.py <port> [pc|phone] [path, e.g. Chesslopennings-test/]   Expect FAILS 0.
import sys,json,os
from playwright.sync_api import sync_playwright
port=sys.argv[1];kind=sys.argv[2] if len(sys.argv)>2 else 'pc';path=sys.argv[3] if len(sys.argv)>3 else '';F=0;errs=[]
U='http://localhost:%s/%s'%(port,path)
def ok(v,m):
    global F
    print('ok  ' if v else 'FAIL',m,flush=True)
    if not v:F+=1
def game(i,t,**x):return {'id':i,'src':'direct','san':['e4','e5','Nf3','Nc6','Bb5'],'t':t,'w':'Kit','b':'Rival '+i,'col':'w','res':'1-0','tc':'5+0','why':'resign',**x}
KEYS=['ot.games','ot.ccGames','ot.liGm','ot.anOp','ot.anPart','ot.engM','ot.pzHist','ot.drills']
DATA={'ot.games':[game('g%d'%i,1700000000000-i*1000) for i in range(120)],'ot.pzHist':[{'id':'p%d'%i,'fen':'8/8/8/8/8/8/4K3/7k w - -','mv':'e2e3','r':1500,'res':'ok','t':1700000000000-i} for i in range(300)],
 'ot.drills':[{'t':1700000000000+i,'lid':'l1','r':'s1','res':'ok'} for i in range(50)],'ot.anOp':[['pos%d'%i,20,'e2e4'] for i in range(500)],
 'ot.anPart':[],'ot.engM':[],'ot.ccGames':{'u':'someone','list':[]},'ot.liGm':[]}
RAW='()=>{const f=document.createElement("iframe");f.src="about:blank";document.body.append(f);const g=f.contentWindow.Storage.prototype.getItem,o={};for(const k of %s)o[k]=g.call(localStorage,k);o.j=Object.keys(localStorage).filter(k=>k.startsWith("bigj."));f.remove();return o;}'%json.dumps(KEYS)
IDB='()=>new Promise(r=>{const q=indexedDB.open("ot-big");q.onsuccess=()=>{const d=q.result,t=d.transaction("kv").objectStore("kv"),a=t.getAll(),k=t.getAllKeys();k.onsuccess=()=>{d.close();r(Object.fromEntries(k.result.map((x,i)=>[x,a.result[i].v])));};};})'
with sync_playwright() as pw:
    b=getattr(pw,os.environ.get('BR','chromium')).launch()
    def ctx(init='',seed=None):
        c=b.new_context(**({'viewport':{'width':390,'height':844},'has_touch':True,'is_mobile':True} if kind=='phone' else {'viewport':{'width':1280,'height':800}}),service_workers='block')
        c.route(lambda u:not u.startswith('http://localhost'),lambda r:r.abort())
        c.route('**/__seed',lambda r:r.fulfill(body='x',content_type='text/html'))
        p=c.new_page();p.goto('http://localhost:%s/__seed'%port)
        p.evaluate('o=>{for(const k in o)localStorage.setItem(k,typeof o[k]=="string"?o[k]:JSON.stringify(o[k]));}',{'ot.lang':'en',**(DATA if seed is None else seed)});p.close()
        if init:c.add_init_script(init)
        return c
    def go(c,p=None):
        p=p or c.new_page()
        if not getattr(p,'_e',0):p._e=1;p.on('pageerror',lambda e:errs.append(str(e)))
        p.goto(U);up(p);return p
    def up(p):p.wait_for_function('window.APP_OK===true',timeout=20000);p.wait_for_timeout(300)
    def get(p,k):return json.loads(p.evaluate('k=>localStorage.getItem(k)',k) or 'null')
    def idle(p):p.wait_for_function('BIG.saved()',timeout=8000)
    J=lambda o:json.dumps(o,separators=(',',':'))

    c=ctx();p=go(c);raw=p.evaluate(RAW);db=p.evaluate(IDB)
    ok(all(get(p,k)==DATA[k] for k in KEYS),'moved: the app reads every list as it was')
    ok(all(json.loads(db[k])==DATA[k] for k in KEYS),'moved: IndexedDB has every list')
    ok(all(raw[k] is None for k in KEYS) and not raw['j'],'moved: localStorage no longer has them')
    ok(p.evaluate('localStorage.getItem("ot.lang")')=='en','other keys stay')
    p.reload();up(p);ok(all(get(p,k)==DATA[k] for k in KEYS),'after a reload all still there')
    # written and the page reloaded at once
    for n in range(8):
        p.evaluate('g=>{const a=JSON.parse(localStorage.getItem("ot.games"));a.unshift(g);setTimeout(()=>{localStorage.setItem("ot.games",JSON.stringify(a));location.reload();},20);}',game('quick%d'%n,1800000000000+n));p.wait_for_timeout(250);up(p)
    G=get(p,'ot.games');ok([g['id'] for g in G[:8]]==['quick%d'%n for n in range(7,-1,-1)] and len(G)==128,'a game saved just before a reload, 8 times')
    # closed at once
    p.evaluate('g=>{const a=JSON.parse(localStorage.getItem("ot.games"));a.unshift(g);localStorage.setItem("ot.games",JSON.stringify(a));}',game('closed',1800000000100));p.close();p=go(c)
    ok(get(p,'ot.games')[0]['id']=='closed','a game saved just before closing')
    # two tabs
    q=go(c);p.evaluate('g=>{const a=JSON.parse(localStorage.getItem("ot.games"));a.unshift(g);localStorage.setItem("ot.games",JSON.stringify(a));}',game('tabA',1800000000200));p.wait_for_timeout(200)
    q.evaluate('g=>{const a=JSON.parse(localStorage.getItem("ot.games"));a.unshift(g);localStorage.setItem("ot.games",JSON.stringify(a));}',game('tabB',1800000000300));q.wait_for_timeout(300)
    ok([g['id'] for g in get(p,'ot.games')[:2]]==['tabB','tabA'],'two tabs: each sees and keeps the other\'s game');q.close();idle(p)
    # an older version of the app (test app not updated, old copy) left its own list in localStorage
    s=c.new_page();s.goto('http://localhost:%s/__seed'%port);s.evaluate('v=>localStorage.setItem("ot.games",v)',J([game('old1',1800000000400),game('g3',1700000000000-3000)]));s.close()
    p=go(c,p);idle(p);G=get(p,'ot.games');ids=[g['id'] for g in G];ok(ids[0]=='old1' and len(ids)==len(set(ids))==132,'a list left by an older version is joined, nothing lost or twice (%d)'%len(ids))
    ok(p.evaluate(RAW)['ot.games'] is None,'and taken out of localStorage');p.reload();up(p);ok(len(get(p,'ot.games'))==132,'still joined after a reload')
    # removing
    p.evaluate('localStorage.removeItem("ot.engM")');idle(p);p.reload();up(p);ok(get(p,'ot.engM') is None,'a removed list stays removed')
    # the app shows them
    ok(p.evaluate('BIG.keys().length')>=6,'keys listed for the backup and the cloud')
    # backup and restore on another device
    with p.expect_download(timeout=15000) as dl:p.evaluate('document.querySelector("#bBackup").click()')
    f=dl.value.path();B=json.load(open(f,encoding='utf-8'));ok(len(json.loads(B['ls']['ot.games']))==132 and len(json.loads(B['ls']['ot.pzHist']))==300,'the backup file has the games and the puzzle history')
    c2=ctx(seed={'ot.games':[game('mine',1800000000500)]});r=go(c2);r.on('dialog',lambda d:d.accept());r.set_input_files('#restoreF',files=[{'name':'b.json','mimeType':'application/json','buffer':open(f,'rb').read()}]);r.wait_for_timeout(4000);up(r)
    ids=[g['id'] for g in get(r,'ot.games')];ok('mine' in ids and 'old1' in ids and len(ids)==133,'restored next to the games it had (%d)'%len(ids));c2.close();c.close()

    # the move fails halfway: the copy does not get written
    c=ctx('if(!sessionStorage.zok){IDBObjectStore.prototype.put=function(){throw new Error("no");};}');p=go(c)
    ok(all(get(p,k)==DATA[k] for k in KEYS),'move failed: the app works as before');raw=p.evaluate(RAW);ok(all(raw[k] for k in KEYS),'move failed: localStorage untouched')
    p.evaluate('sessionStorage.zok=1');p.reload();up(p);ok(all(get(p,k)==DATA[k] for k in KEYS) and p.evaluate(RAW)['ot.games'] is None,'and moved at the next start');c.close()
    # closed in the middle of the move
    c=ctx()
    for t in (0,5,15,30,60,100,160,250,400,600):
        p=c.new_page();p.goto(U,wait_until='commit');p.wait_for_timeout(t);p.close()
    p=go(c);ok(all(get(p,k)==DATA[k] for k in KEYS),'closed at 10 moments of the first start: all there');c.close()
    # IndexedDB never answers, already moved: a game played then is joined later, and the cloud gets nothing of these lists
    c=ctx();p=go(c);p.close();p=c.new_page();p.on('pageerror',lambda e:errs.append(str(e)));p.add_init_script('if(!localStorage.zok){window.__BIGMS=600;const o=IDBFactory.prototype.open;IDBFactory.prototype.open=function(n){return n==="ot-big"?{}:o.apply(this,arguments);};}');p.goto(U);up(p)
    ok(p.evaluate('BIG.hold&&BIG.held("ot.games")'),'IndexedDB hangs: the app opens, these lists are kept from the cloud')
    p.evaluate('v=>localStorage.setItem("ot.games",v)',J([game('hang',1800000000600)]));p.evaluate('localStorage.zok=1');p.reload();up(p);idle(p)
    ids=[g['id'] for g in get(p,'ot.games')];ok(ids[0]=='hang' and len(ids)==121,'the game of that time is joined to the rest');c.close()
    # never had IndexedDB
    c=ctx('delete window.indexedDB;Object.defineProperty(window,"indexedDB",{value:undefined});');p=go(c);ok(get(p,'ot.games')==DATA['ot.games'] and not p.evaluate('BIG.hold'),'no IndexedDB at all: as before, cloud included');c.close()
    # the connection breaks while in use
    c=ctx();p=go(c);p.evaluate('()=>{const o=IDBDatabase.prototype.transaction;let n=0;IDBDatabase.prototype.transaction=function(){if(n++<1)throw new DOMException("lost","InvalidStateError");return o.apply(this,arguments);};}')
    p.evaluate('v=>localStorage.setItem("ot.games",v)',J([game('lost',1800000000700)]));idle(p);p.reload();up(p);ok(get(p,'ot.games')[0]['id']=='lost','connection lost: opened again and saved')
    # more than localStorage can hold
    p.evaluate('()=>localStorage.setItem("ot.pzHist",JSON.stringify([{id:"big",t:1,x:"y".repeat(12e6)}]))');idle(p);p.reload();up(p);ok(p.evaluate('localStorage.getItem("ot.pzHist").length')>12e6,'12 MB in one list')
    ok(p.evaluate('()=>{try{localStorage.setItem("ot.zz","y".repeat(3e6));localStorage.removeItem("ot.zz");return true}catch(e){return false}}'),'and localStorage still has room')
    c.close()
    # a full localStorage is moved too
    c=ctx();s=c.new_page();s.goto('http://localhost:%s/__seed'%port);s.evaluate('()=>{let n=4e6,i=0;while(n>10){try{localStorage.setItem("fill"+i++,"y".repeat(n));}catch(e){n=n>>1;}}}');s.close()
    p=go(c);ok(all(get(p,k)==DATA[k] for k in KEYS) and p.evaluate(RAW)['ot.games'] is None,'full localStorage: moved whole');c.close()
    # brand new user
    c=ctx(seed={});p=go(c);ok(get(p,'ot.games') is None,'new user: starts empty, no errors');c.close();b.close()
errs=[e for e in errs if 'peer' not in e.lower()]
ok(not errs,'no script errors '+str(errs[:3]));print('FAILS',F)
