# Daily Lichess game (mocked): save premoves straight from Analyse. python t327anpre.py <port> phone|pc|land|small [en|es] [shots folder]
import sys,json
from playwright.sync_api import sync_playwright
port,vp=sys.argv[1],sys.argv[2];lang=sys.argv[3] if len(sys.argv)>3 else 'en';shots=sys.argv[4] if len(sys.argv)>4 else None
F=0
def ok(v,t):
    global F
    print(('ok   ' if v else 'FAIL ')+t)
    if not v:F+=1
gid='dly1';cur=['e2e4'];posts=[];synced=[]
OLD=[{'b':'e2e4','l':['c7c5','g1f3'],'s':111}]
def full():
    return {'type':'gameFull','id':gid,'rated':False,'variant':{'key':'standard'},'speed':'correspondence','clock':None,'daysPerTurn':3,
     'white':{'id':'tester','name':'tester','rating':1500},'black':{'id':'bob','name':'Bob','rating':1480},
     'state':{'type':'gameState','moves':cur[0],'wtime':259200000,'btime':259200000,'winc':0,'binc':0,'status':'started'}}
nd='application/x-ndjson'
def li(r):
    u=r.request.url
    if r.request.method=='POST':posts.append(u)
    if '/api/account/playing' in u:return r.fulfill(json={'nowPlaying':[{'gameId':gid,'color':'white','speed':'correspondence','isMyTurn':False,'fen':'x','opponent':{'username':'Bob','rating':1480}}]})
    if '/api/account' in u:return r.fulfill(json={'id':'tester','username':'tester'})
    if '/api/board/game/stream/' in u:return r.fulfill(content_type=nd,body=json.dumps(full())+'\n')
    if '/api/stream/event' in u or '/api/rel/following' in u:return r.fulfill(content_type=nd,body='')
    return r.fulfill(json={'ok':True} if '/move/' in u else [])
def pm(r):
    synced.append(r.request.post_data_json);r.fulfill(json={'ok':True},headers={'Access-Control-Allow-Origin':'*'})
with sync_playwright() as pw:
    b=pw.chromium.launch()
    V={'pc':{'viewport':{'width':1366,'height':768}},'phone':pw.devices['Pixel 5'],'land':pw.devices['Pixel 5 landscape'],'small':{'viewport':{'width':360,'height':640},'has_touch':True,'is_mobile':True}}[vp]
    c=b.new_context(**V,service_workers='block')
    c.route('https://lichess.org/**',li);c.route('https://openings-premove.towapoman.workers.dev/**',pm)
    c.route('https://explorer.lichess.ovh/**',lambda r:r.fulfill(json={'moves':[],'white':0,'black':0,'draws':0}))
    c.add_init_script("if(!localStorage.getItem('ot.liTok')){localStorage.setItem('ot.liTok','t');localStorage.setItem('ot.liScope','play');localStorage.setItem('ot.lang',%s);localStorage.setItem('ot.cond',%s);}"%(json.dumps(lang),json.dumps(json.dumps({gid:OLD}))))
    p=c.new_page();er=[];p.on('pageerror',lambda e:er.append(str(e)))
    p.goto(f'http://127.0.0.1:{port}/');p.wait_for_timeout(1500)
    p.evaluate("document.querySelector('#bOnline').click()");p.click('#onSide [data-dly]');p.wait_for_timeout(800)
    def sq(*a):
        for q in a:p.click(f'#onBoard [data-s="{q}"]');p.wait_for_timeout(130)
    btn=lambda:p.evaluate("(()=>{const b=document.querySelector('#onCdS');return b&&{t:b.textContent,off:b.classList.contains('off')}})()")
    cond=lambda:p.evaluate("(JSON.parse(localStorage.getItem('ot.cond')||'{}').dly1)||[]")
    nav=lambda n:(p.click(f'#onNav [data-nv="{n}"]'),p.wait_for_timeout(150))
    word='Guardar premoves' if lang=='es' else 'Save premoves'
    # looking back: not from the position now
    nav('-1');p.click('#onAnS');p.wait_for_timeout(200);sq('d2','d4','d7','d5');ok(btn() is None,'Analyse from an earlier position: no button')
    p.click('#onAnX');p.wait_for_timeout(200);nav('e')
    p.click('#onAnS');p.wait_for_timeout(200);ok(btn() is None,'Analyse, no moves: no button')
    sq('e7','e5');ok(btn() is None,'only their move: no button')
    sq('g1','f3');x=btn();ok(x=={'t':word,'off':False},f'their move and mine: button {x}')
    p.evaluate("document.querySelectorAll('#onOv,#onOv *').forEach(e=>{e.scrollTop=0;})")  # the clicks above scrolled the panel
    fit=p.evaluate("(()=>{const r=document.querySelector('#onCdS').getBoundingClientRect(),e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {in:r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight,hit:!!e&&e.id==='onCdS',sw:document.documentElement.scrollWidth<=innerWidth}})()")
    ok(all(fit.values()),f'the button is on screen and can be tapped {fit}')
    sq('b8','c6');nav('-1');nav('-1')
    if shots:p.screenshot(path=f'{shots}/an_{vp}_{lang}.png')
    p.click('#onCdS');p.wait_for_timeout(300);s=cond()
    ok(s[:1]==OLD,'the set saved before is untouched')
    ok(len(s)==2 and s[1]['l']==['e7e5','g1f3'] and s[1]['b']=='e2e4' and s[1]['s'] not in (0,111),f'a new set, without their last move, wherever the arrows are {s[1:]}')
    ok(btn() is None and 'Nc6' in p.inner_text('#onAnL'),'saved: still in Analyse with the line, no button')
    msg=p.inner_text('#onAnB .anH');ok(('guardadas' if lang=='es' else 'saved') in msg,f'it says so: {msg}')
    if shots:p.screenshot(path=f'{shots}/saved_{vp}_{lang}.png')
    ok(len(synced)==1 and synced[0]['gid']==gid and len(synced[0]['lines'])==2,'both sets sent to the premove server')
    # a line that is already in a saved set; then a longer one: a third set
    nav('s');sq('c7','c5','g1','f3');ok(btn() is None,'a line already saved in Premoves: no button')
    sq('d7','d6','d2','d4');ok(btn() is not None,'a longer line: button')
    p.click('#onCdS');p.wait_for_timeout(300);s2=cond();ok(s2[:2]==s and len(s2)==3 and s2[2]['l']==['c7c5','g1f3','d7d6','d2d4'],'saved as a third set, the others untouched')
    # opens in Premoves
    p.click('#onAnX');p.wait_for_timeout(200);p.click('#onCdP');p.wait_for_timeout(300)
    rows=p.evaluate("[...document.querySelectorAll('#onAnB .cdR .t')].map(e=>e.innerText.replace(/\\s+/g,' ').trim())")
    ok(len(rows)==3 and rows[1]=='1… e5 2. Nf3' and rows[2]=='1… c5 2. Nf3 d6 3. d4',f'the Premoves list {rows}')
    if shots:p.screenshot(path=f'{shots}/list_{vp}_{lang}.png')
    p.click('#onAnB .cdR >> nth=1');p.wait_for_timeout(300)
    t=p.inner_text('#onAnL').split();ok('e5' in t and 'Nf3' in t and btn() is None,f'the set opens with its line, nothing to save {t}')
    if shots:p.screenshot(path=f'{shots}/set_{vp}_{lang}.png')
    nav('e');sq('d7','d6','d2','d4');p.click('#onCdS');p.wait_for_timeout(300);s3=cond()
    ok(len(s3)==3 and any(e['s']==s[1]['s'] and e['l']==['e7e5','g1f3','d7d6','d2d4'] for e in s3),'changed in Premoves: the same set, longer')
    p.click('#onAnX');p.wait_for_timeout(200)
    ok(not any('/move/' in u for u in posts),'nothing sent yet')
    # they move while I am in Analyse with a line that could be saved
    p.click('#onAnS');p.wait_for_timeout(200);sq('b8','c6','d2','d4');ok(btn() is not None,'another line: button')
    cur[0]='e2e4 e7e5'
    for _ in range(30):
        p.wait_for_timeout(500)
        if any('/move/' in u for u in posts):break
    p.wait_for_timeout(500);ok([u.split('/move/')[1] for u in posts if '/move/' in u]==['g1f3'],'they play e5: the saved Nf3 is sent')
    ok(btn() is None,'the game moved on: no button')
    # my turn: nothing to save
    cur[0]='e2e4 e7e5 g1f3 b8c6'
    p.reload();p.wait_for_timeout(1500);p.evaluate("document.querySelector('#bOnline').click()");p.click('#onSide [data-dly]');p.wait_for_timeout(800)
    p.click('#onAnS');p.wait_for_timeout(200);sq('f1','b5','a7','a6','b5','a4');ok(btn() is None,'my turn: no button')
    print(vp,lang,'FAILS',F,'errors',er);b.close()
