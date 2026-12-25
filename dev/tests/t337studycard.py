# The Lichess studies have their own page in Trees, whose button is there only while you have one. A study is one box (name, Lichess's mark, a card per colour) and is gone through chapter by chapter; your own openings stay as they were. (offline: dev/tests/studies)
# python t337studycard.py <port> [phone|pc|land] [es]   (serve the app's folder; SHOTS = folder for pictures). Expect FAILS 0.
import sys,re,json,os
from playwright.sync_api import sync_playwright
port=sys.argv[1];vp=sys.argv[2] if len(sys.argv)>2 else 'phone';es='es' in sys.argv[3:]
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'studies');F=0
def ok(v,m):
    global F;print(('ok   ' if v else 'FAIL ')+m,flush=True);F+=0 if v else 1
VP=dict(phone=(390,844),pc=(1366,768),land=(844,390))[vp]
CORS={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Authorization'}
OWN=[dict(id='o1',name='Sicilian Defense',side='b',moves=['e4','c5','Nf3','d6'],created=1000),dict(id='o2',name='Italian Game',side='w',moves=['e4','e5','Nf3','Nc6','Bc4','h6'],created=900000)]
CARDS="()=>[...document.querySelectorAll('#tpOv .tpC,#stOv .tpC')].map(c=>({g:c.dataset.g,n:c.querySelector('.tpN')?.innerText,li:!!c.closest('.tpSt')?.querySelector('.tpSh .tpLi'),m:c.querySelector('.tpM').innerText,mv:c.querySelector('.tpMv').innerText}))"
LN="()=>JSON.parse(localStorage.getItem('ot.lines.v1')||'[]')"
def shot(p,n):
    if os.environ.get('SHOTS'):p.screenshot(path=os.path.join(os.environ['SHOTS'],f'{n}-{vp}.png'))
with sync_playwright() as pw:
    b=pw.chromium.launch()
    def page(lines):
        c=b.new_context(viewport=dict(width=VP[0],height=VP[1]),has_touch=vp!='pc',service_workers='block');er=[]
        def li(r):
            m=re.search(r'/api/study/(\w+)\.pgn',r.request.url)
            r.fulfill(status=200,content_type='application/x-chess-pgn',body=open(os.path.join(D,m[1]+'.pgn'),encoding='utf8',newline='').read(),headers=CORS) if m else r.fulfill(json={},headers=CORS)
        c.route('https://lichess.org/**',li);c.route('https://explorer.lichess.ovh/**',lambda r:r.fulfill(json=dict(moves=[]),headers=CORS))
        def pg(r):# the app's own functions, reached from the test
            x=r.fetch();r.fulfill(response=x,body=x.text().replace('window.tpOpen=tpOpen;','window.tpOpen=tpOpen;Object.assign(window,{importText,tpPgn,tpToggle});Object.defineProperty(window,"TR",{get:()=>TR});',1))
        c.route(f'http://localhost:{port}/',pg)
        c.add_init_script("if(!localStorage.getItem('ot.lines.v1')){localStorage.setItem('ot.lines.v1',%s);localStorage.setItem('ot.lang','%s')}"%(json.dumps(json.dumps(lines)),'es' if es else 'en'))
        p=c.new_page();p.on('pageerror',lambda e:er.append(str(e)));p.er=er;p.goto(f'http://localhost:{port}/');p.wait_for_timeout(1500)
        if p.locator('#landBoard').is_visible():p.evaluate("document.querySelector('#landBoard').click()");p.wait_for_timeout(900)
        return p
    def imp(p,t):p.evaluate('async t=>{await importText(t)}',t);p.wait_for_timeout(400)
    def cards(p):p.evaluate('tpOpen()');p.wait_for_timeout(300);p.evaluate("document.querySelector('#tpStu')?.click()");p.wait_for_timeout(300);return p.evaluate(CARDS)
    vis=lambda p,q:p.evaluate("q=>{const e=document.querySelector(q);return !!e&&e.offsetParent!==null}",q);wide=lambda p,q:p.evaluate("q=>{const e=document.querySelector(q);return e.scrollWidth-e.clientWidth}",q)
    p=page(OWN);cards(p);ok(p.locator('#tpStu').count()==0 and p.locator('.tpMore button').count()==1+p.locator('#tpGames').count() and not vis(p,'#stBody'),'no studies: no button');shot(p,'none')
    p.evaluate("document.querySelector('#tpOv .pgX').click()");imp(p,'https://lichess.org/study/8c8bmUfy');L=p.evaluate(LN);new=[l for l in L if l['id'] not in('o1','o2')]
    ok(len(new)>5 and all(l.get('st',{}).get('i')=='8c8bmUfy' for l in new),f'every line knows its study ({len(new)})')
    ok(not any(l.get('st') for l in L if l['id'] in('o1','o2')),'your lines are not touched')
    C=cards(p);S=[c for c in C if c['li']];print(C)
    ok(len(S)==len({l['side'] for l in new}) and all('Sicilian Defense ♦' in c['g'] for c in S),'one card per colour, in the box of the study with the mark');ok(p.locator('.tpSt').count()==1,'one box')
    ok(len([c for c in C if not c['li']])==2,'your openings have their own cards, without the mark')
    shot(p,'cards'+('es' if es else ''));ok(wide(p,'#stBody')<=0 and p.evaluate("()=>!document.querySelector('#tpOv .tpSt')&&document.querySelectorAll('#stOv .tpC').length>0&&!document.querySelector('#stOv .tpMore')"),'studies on their own page')
    p.click('#stOv .pgX');p.wait_for_timeout(300);ok(vis(p,'#tpStu') and p.inner_text('#tpStu')==('Estudios de Lichess' if es else 'Lichess studies') and p.locator('#tpOv .tpC').count()==2,'Back: your openings and the third button');shot(p,'main'+('es' if es else ''))
    b3=p.evaluate("()=>[...document.querySelectorAll('.tpMore button')].map(e=>[e.scrollWidth-e.clientWidth,Math.round(e.getBoundingClientRect().height)])");print(b3);ok(wide(p,'#tpBody')<=0 and all(x[0]<=0 for x in b3),'the three buttons fit')
    p.click('#tpStu');p.wait_for_timeout(200)
    # start the study: chapter by chapter, in the order of the study
    J=re.findall(r'\[ChapterName "(.*)"\]',open(os.path.join(D,'8c8bmUfy.pgn'),encoding='utf8').read());print(len(J),J[:6])
    B="()=>({b:!document.querySelector('#stuB').hidden,t:document.querySelector('#stuT').innerText.replace(/\\s+/g,' '),note:document.querySelector('#posNote').hidden?'':document.querySelector('#posNote').textContent,m:document.querySelector('#moves').innerText.replace(/\\s+/g,' '),pg:document.querySelector('#tpOv').hidden,nx:document.querySelector('#stuN2').className,p:JSON.parse(localStorage.getItem('ot.pos.v1'))})"
    bt=p.locator('.tpSt [data-st]');print(bt.inner_text());bt.click();p.wait_for_timeout(500);a=p.evaluate(B);shot(p,'ch1')
    ok(a['b'] and a['pg'] and a['t'].startswith('1/') and J[0] in a['t'],'Start study opens chapter 1 on the board '+a['t']);ok(a['p']['ply']==0,'at its start')
    T=[a]
    for i in range(1,len(J)):
        if p.locator('#stuN2').is_disabled():break
        p.click('#stuN2');p.wait_for_timeout(60);T.append(p.evaluate(B))
        if i==2:p.wait_for_timeout(300);shot(p,'ch3')
        if i==3:
            p.keyboard.press('End');p.wait_for_timeout(200);x=p.evaluate(B);ok('pri' in x['nx'],'at the end of a chapter the next one stands out');shot(p,'ch4end')
            p.reload();p.wait_for_timeout(1500)
            if p.locator('#landBoard').is_visible():p.evaluate("document.querySelector('#landBoard').click()");p.wait_for_timeout(900)
            y=p.evaluate(B);ok(y['b'] and y['t']==x['t'] and y['m']==x['m'],'still there after a reload '+y['t'])
    ok([re.sub(r'^\d+/\d+ ','',x['t']) for x in T]==[re.sub(r'\s+',' ',n).strip() for n in J],f'every chapter, in the order of the study ({len(T)} of {len(J)})')
    ok(any(x['note'] for x in T),'with its text');p.click('#stuT');p.wait_for_timeout(200);shot(p,'list');ok(p.locator('#stuL button').count()==len(J),'the list has them all')
    p.locator('#stuL button').nth(4).click();p.wait_for_timeout(200);ok(p.evaluate(B)['t'].startswith('5/'),'and goes to any');cards(p);q0=bt.inner_text();print(q0);ok('5/' in q0,'Trees: go on where you were');bt.click();p.wait_for_timeout(200);ok(p.evaluate(B)['t'].startswith('5/'),'at that chapter')
    p.evaluate("document.querySelector('#bReset').click()");ok(not p.evaluate(B)['b'],'New ends it');cards(p)
    k=S[0]['g'];p.evaluate("k=>[...document.querySelectorAll('#stOv .tpC')].find(c=>c.dataset.g===k).click()",k);p.wait_for_timeout(700);shot(p,'tree')
    ok(p.evaluate("()=>!document.querySelector('#treeOv').hidden&&TR.all.length>5"),'its tree opens');p.evaluate("document.querySelector('#trClose').click()");p.wait_for_timeout(300);ok(vis(p,'#stBody') and p.locator('#stOv .tpC').count()>0,'closing it goes back to the studies')
    p.reload();p.wait_for_timeout(1500);ok([c['g'] for c in cards(p)]==[c['g'] for c in C],'the same after a reload')
    imp(p,'https://lichess.org/study/8c8bmUfy');ok([c['g'] for c in cards(p)]==[c['g'] for c in C],'the same after importing it again')
    # backup and restore
    with p.expect_download() as d:p.evaluate("document.querySelector('#bBackup').click()")
    f=d.value.path();bk=json.load(open(f,encoding='utf8'));ok(sum(1 for l in bk['lines'] if l.get('st'))==len(new),'the backup keeps it')
    q=page([dict(id='z',name='x',side='w',moves=['a3'],created=1)]);import tempfile,shutil;t=os.path.join(tempfile.mkdtemp(),'b.json');shutil.copy(f,t);q.set_input_files('#restoreF',t);q.wait_for_timeout(6000)
    ok(sorted(c['g'] for c in cards(q) if c['li'])==sorted(c['g'] for c in S) and q.locator('.tpSt [data-st]').count()==1,'a restored backup too')
    # export -> import
    pg=p.evaluate('k=>tpPgn([k])',k);r=page([dict(id='z',name='x',side='w',moves=['a3'],created=1)]);imp(r,pg);ok([c['g'] for c in cards(r) if c['li']]==[k],'an exported study comes back as the study')
    # imported before studies were kept together
    old=[{**{a:v for a,v in l.items() if a!='st'},'created':5000000+i*3} for i,l in enumerate(new)]+[{**OWN[1]}]
    own=dict(id='own',name='mine',side=new[0]['side'],moves=new[0]['moves'],created=9000000);old=[own if i==0 else l for i,l in enumerate(old)]
    q=page(old);n0=len(cards(q));imp(q,'https://lichess.org/study/8c8bmUfy');C2=cards(q);L=q.evaluate(LN)
    ok(len(L)==len(old) and sum(1 for l in L if l.get('st'))==len(old)-2 and not next(l for l in L if l['id']=='own').get('st'),f'an older import joins its study when imported again ({n0} cards -> {len(C2)}); a line you saved by hand stays yours')
    # delete the card
    if es is False:
        q.evaluate("()=>{const k=[...document.querySelectorAll('#stOv .tpC')].find(c=>c.closest('.tpSt')).dataset.g;tpToggle(k)}");q.wait_for_timeout(200);shot(q,'picked');q.click('#tpDelS');q.click('#tpDelS');q.wait_for_timeout(300)
        ok(any(l['id']=='own' for l in q.evaluate(LN)) and len(q.evaluate(LN))<len(old),'deleting the card deletes the study only')
        for _ in range(3):
            if q.locator('#stOv .tpC').count()==0 or not vis(q,'#stBody'):break
            q.evaluate("()=>tpToggle(document.querySelector('#stOv .tpC').dataset.g)");q.click('#tpDelS');q.click('#tpDelS');q.wait_for_timeout(300)
        ok(not vis(q,'#stBody') and vis(q,'#tpBody') and q.locator('#tpStu').count()==0,'the last study deleted: back to your openings, no button');shot(q,'gone')
        q=page([dict(id='z',name='x',side='w',moves=['a3'],created=1)]);imp(q,'https://lichess.org/study/8c8bmUfy');cards(q);q.evaluate("()=>{tpToggle('w|'+(document.querySelector('#stOv .tpC[data-g^=\"w\"]')||{dataset:{g:'w|'}}).dataset.g.slice(2));document.querySelector('#stOv .pgX').click()}");q.wait_for_timeout(200)
        w=q.evaluate("()=>document.querySelector('#tpBar').hidden");print('picked in the other page, bar hidden:',w)
        q.evaluate("()=>{const c=document.querySelector('#tpOv .tpC');if(c&&c.dataset.g[0]==='w')tpToggle(c.dataset.g)}")
        if q.locator('#tpComb:not([disabled])').count():
            q.click('#tpComb');q.click('#tpSave');q.wait_for_timeout(300);ok(q.locator('#tpOv .tpC.mg').count()==1 and vis(q,'#tpStu'),'a study merged with an opening of yours: the merge with yours, the study still in its page');cards(q);ok(q.locator('#stOv .tpC').count()>0,'and there')
    # names that would clash
    P=lambda i,n:f'[Event "{n}: A"]\n[StudyName "{n}"]\n[ChapterName "A"]\n[ChapterURL "https://lichess.org/study/{i}/abcdefgh"]\n[Orientation "white"]\n\n1. e4 c5 2. {dict(a="Nf3",b="Nc3",c="c3")[i[0]]} *\n\n'
    imp(r,P('aaaaaaa1','Sicilian Defense')+P('bbbbbbb1','Mine')+P('ccccccc1','Mine'));ok({'w|Sicilian Defense (Lichess)','w|Mine','w|Mine (2)'}<={c['g'] for c in cards(r)},'a study named like an opening or like another study stays apart')
    ok(not(p.er+q.er+r.er),'no errors '+str((p.er+q.er+r.er)[:2]));b.close()
print('FAILS',F)
