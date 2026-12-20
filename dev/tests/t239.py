# profile widths + Ratings space, one colour in history, move-time box in analysis, bigger notes after a drill
from playwright.sync_api import sync_playwright
import sys, os, json
PORT,MODE=sys.argv[1],sys.argv[2]
OUT=os.path.join(os.path.dirname(__file__),'t239-out');os.makedirs(OUT,exist_ok=True)
VP={'pc':(1366,768,0),'wide':(1920,1080,0),'phone':(393,852,1),'tall':(412,1300,1),'small':(360,640,1),'land':(851,393,1)}[MODE]
fails=0
def exp(ok,l,x=''):
    global fails;print('ok  ' if ok else 'FAIL',PORT,MODE,l,x);fails+=not ok
san="e4 e5 Nf3 Nc6 Bc4 Nf6".split()
clk=[[598000,600000],[598000,597000],[590000,597000],[590000,580000],[515000,580000],[515000,579500]]
G=lambda i,c:dict(id='g%d'%i,t=1766000000000+i,src='direct',w='Alice',b='Bob',res='1-0',san=san,col=c,tc='10+0',cat='rapid',clk=clk,t0=[600000,600000],inc=[0,0])
games=[G(2,'w'),G(1,'b')]
note='\n\n'.join(['Black is doing very well here. We plan to activate the queen and connect the rooks.']*5)
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':VP[0],'height':VP[1]},is_mobile=bool(VP[2]),has_touch=bool(VP[2]),service_workers='block')
    pg=c.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)))
    ln={'id':'l1','name':'Test','side':'w','moves':['e4'],'t':1}
    pg.add_init_script("if(!localStorage.getItem('ot.games')){localStorage.setItem('ot.games',%r);localStorage.setItem('ot.lines.v1',%r);localStorage.setItem('ot.notes',%r);localStorage.setItem('ot.friends',%r);localStorage.setItem('ot.fid','ME1234')}"%(json.dumps(games),json.dumps([ln]),json.dumps({'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq -':note}),json.dumps([{'id':'PAL001','name':'Bob','t':1}])))
    shot=lambda n:pg.screenshot(path=f'{OUT}/{PORT}-{MODE}-{n}.png')
    home=lambda:(pg.goto(f'http://127.0.0.1:{PORT}/',wait_until='domcontentloaded'),pg.wait_for_selector('#landLinks button'),pg.wait_for_function('()=>window.ACC&&window.frOpen'))
    home();pg.locator('#landLinks button').last.click();pg.wait_for_timeout(500)
    box=lambda s:pg.evaluate("s=>{const r=[...document.querySelectorAll(s)].find(e=>e.offsetParent).getBoundingClientRect();return [r.left,r.width]}",s)
    own=box('#prOv .prPanel:has(#prRt)')
    sides=pg.evaluate("()=>[...document.querySelectorAll('#prList .prGameSides')].map(e=>[...e.children].map(i=>i.className).join())")
    exp(sides==['side w','side b'],'one colour per game',sides);shot('own')
    pg.evaluate("g=>{ACC.codeUid=async()=>'u';ACC.profile=async()=>({name:'Bob',ratings:{},games:g,puzzles:[]})}",games)
    pg.click('#prFr');pg.click('[data-fid=PAL001]');pg.wait_for_selector('#fpDetails .prPanel')
    pg.wait_for_timeout(400);fr=box('#fpDetails .prPanel')
    exp(abs(own[0]-fr[0])<1 and abs(own[1]-fr[1])<1,'same width',(own,fr))
    gap=pg.evaluate("()=>{const a=document.querySelector('#fpDetails .prPanel');return a.querySelector('h2').getBoundingClientRect().top-a.getBoundingClientRect().top}")
    exp(gap>=12,'space above Ratings',gap);shot('friend')
    home();pg.locator('#landLinks button').last.click();pg.locator('#prList [data-gi="0"]').click();pg.wait_for_timeout(700)
    t=lambda:pg.evaluate("()=>{const e=document.querySelector('#gmClk .u b'),r=e.getBoundingClientRect();return [e.textContent,Math.round(r.left),Math.round(r.top),Math.round(r.width),r.bottom<=innerHeight]}")
    seen=[]
    for k in range(3):
        pg.evaluate("()=>document.querySelector('#bBack').click()" if k else "()=>0");pg.wait_for_timeout(200);seen.append(t())
    vals=[x[0] for x in seen];print(seen)
    fwd=seen if seen[0][0]!='–' else None
    if not fwd:
        seen=[]
        for k in range(6):pg.evaluate("()=>document.querySelector('#bFwd').click()");pg.wait_for_timeout(120);seen.append(t())
    print(seen);exp(len({tuple(x[1:4]) for x in seen})==1 and len({x[0] for x in seen})>2,'time box stays put, only number changes')
    exp(all(x[4] for x in seen),'time box on screen');shot('review')
    ck=pg.evaluate("()=>{const B=document.querySelector('#board').getBoundingClientRect();return ['#capT','#capB'].map(q=>{const e=document.querySelector(q+' .gmCk'),r=e.getBoundingClientRect();return {t:e.textContent,side:e.dataset.side,on:e.classList.contains('on'),vis:r.height>0&&r.bottom<=innerHeight,above:r.bottom<=B.top+1,below:r.top>=B.bottom-1,right:Math.abs(r.right-B.right)<3}})}")
    if MODE!='land':exp(ck[0]['vis'] and ck[1]['vis'] and ck[0]['above'] and ck[1]['below'] and ck[0]['right'] and ck[0]['side']=='b' and ck[1]['side']=='w','clock boxes above and below the board',ck)
    if MODE!='land':
        pg.evaluate("()=>document.querySelector('#bFlip').click()");exp(pg.evaluate("()=>document.querySelector('#capT .gmCk').dataset.side")=='w','clocks flip with the board');pg.evaluate("()=>document.querySelector('#bFlip').click()")
    exp(pg.evaluate("()=>document.querySelector('#gmClk .u b').offsetHeight")<=24,'small move-time box')
    if MODE=='phone':exp(pg.evaluate("()=>document.documentElement.scrollWidth<=innerWidth"),'no sideways scroll')
    pg.evaluate("()=>localStorage.removeItem('ot.gmRev')");home();pg.evaluate("()=>localStorage.setItem('ot.pos.v1',JSON.stringify({line:[],ply:0,orient:'w'}))");home();pg.locator('#landLinks button').first.click();pg.wait_for_timeout(1000)
    pg.evaluate("()=>document.querySelector('#bDrill').click()");pg.wait_for_timeout(300)
    pg.evaluate("()=>console.log([...document.querySelectorAll('#drillPop button')].map(x=>x.textContent).join('|'))||[...document.querySelectorAll('#drillPop button')].find(x=>x.offsetParent&&/all/i.test(x.textContent)).click()");pg.wait_for_timeout(700)
    for _ in range(6):
        if pg.locator('#dNote').is_visible():break
        pg.evaluate("()=>document.querySelector('#dHint').click()");pg.wait_for_timeout(900)
    r=pg.evaluate("()=>{const n=document.querySelector('#dNote'),s=document.querySelector('.side-col'),d=document.documentElement;return {h:n.offsetHeight,full:n.scrollHeight,side:s.scrollHeight-s.clientHeight,page:d.scrollHeight-innerHeight,stop:Math.round(document.querySelector('#dStop').getBoundingClientRect().bottom),vh:innerHeight}}")
    exp(r['h']>98 or MODE=='small','note is bigger',r);shot('note')
    pg.evaluate("()=>noteOv.hidden=false");shot('edit')
    exp(not pg.locator('.gmCk').count(),'no clocks outside a review');exp(not er,'no errors',er[:3]);b.close()
print('FAILS',fails)
