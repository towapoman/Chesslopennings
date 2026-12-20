# Opening the app always gives a working menu: reopening on a reviewed game with clocks, a saved state that cannot be
# drawn, a page that arrives cut in half, a script that breaks. usage: t240boot.py <port> <pc|phone|land> [screenshot folder]
import sys,json
from playwright.sync_api import sync_playwright
PORT,MODE=sys.argv[1:3];OUT=sys.argv[3] if len(sys.argv)>3 else ''
U=f'http://127.0.0.1:{PORT}/';VP={'pc':(1333,817),'phone':(393,852),'land':(851,393)}[MODE];fails=0
def exp(ok,l,x=''):
    global fails;print('ok  ' if ok else 'FAIL',PORT,MODE,l,x);fails+=not ok
line=['d4','Nf6','c4','e6'];rev={'san':line,'clk':[[60000,60000]]*4,'t0':[60000,60000],'inc':[0,0]}
P=lambda n:json.dumps({'line':line,'ply':n,'orient':'w'})
S={'clean':{},'pos':{'ot.pos.v1':P(2)},'review0':{'ot.gmRev':json.dumps(rev)},'review2':{'ot.pos.v1':P(2),'ot.gmRev':json.dumps(rev)},'review4es':{'ot.lang':'es','ot.pos.v1':P(4),'ot.gmRev':json.dumps(rev)}}
NAV="()=>{const n=document.querySelector('#appNav').getBoundingClientRect();return document.body.className.includes('navN')?!n.width:/nav[BR]/.test(document.body.className)&&(n.width<90?n.height>innerHeight-2:n.width>innerWidth-2&&n.bottom>innerHeight-2)}"
with sync_playwright() as p:
    b=p.chromium.launch()
    def page(s={}):
        c=b.new_context(viewport={'width':VP[0],'height':VP[1]},service_workers='block');pg=c.new_page();pg.er=[];pg.on('pageerror',lambda e:pg.er.append(str(e)))
        pg.add_init_script("if(!sessionStorage.x){sessionStorage.x=1;for(const [a,b] of Object.entries(%s))localStorage.setItem(a,b)}"%json.dumps(s));return pg
    for k,s in S.items():
        pg=page(s);pg.goto(U);pg.wait_for_function('()=>!document.querySelector("#boot")')
        exp(pg.evaluate("()=>document.querySelector('#landing').open") and pg.evaluate(NAV),k+' menu opens',pg.er)
        pg.locator('#landLinks button').first.click();pg.wait_for_timeout(900)
        for t,o in (('tree','#tpOv'),('play','#onOv'),('learn','#learn'),('profile','#prOv'),('home',None)) if MODE!='land' else ():
            pg.click(f'#appNav [data-tab={t}]');pg.wait_for_timeout(150)
            exp(pg.evaluate('navCur()')==t,f'{k} tab {t}')
        if OUT:pg.screenshot(path=f'{OUT}/{PORT}-{MODE}-{k}.png')
        for i in range(8):
            if pg.evaluate("()=>document.querySelector('#landing').open"):break
            pg.evaluate('history.back()');pg.wait_for_timeout(900)
        exp(pg.evaluate("()=>document.querySelector('#landing').open"),k+' Back returns to the menu')
        pg.reload();pg.wait_for_function('()=>!document.querySelector("#boot")');exp(pg.evaluate(NAV) and not pg.er,k+' refresh',pg.er)
        pg.context.close()
    html=b.new_context().request.get(U).text();cut=html[:len(html)*8//10]
    tdz=html.replace("{const nav=$('#appNav')","throw Error('test');{const nav=$('#appNav')",1);bad=html.replace('\nfunction renderBoard(','\nfunction renderBoard(){if(gmRev)throw Error("test");renderBoard0();}\nfunction renderBoard0(',1);assert bad!=html!=tdz!=html
    def served(seq,s={}):
        pg=page(s);n=[0]
        def h(r):
            i=min(n[0],len(seq)-1);n[0]+=1;r.fulfill(body=seq[i],content_type='text/html')
        pg.route(U,h);pg.goto(U,wait_until='commit');return pg,n
    for k,x in (('cut page',cut),('broken script',tdz)):
        pg,n=served([x,html]);pg.wait_for_function('()=>window.APP_OK&&!document.querySelector("#boot")');exp(n[0]==2 and pg.evaluate(NAV),k+' once: recovers by itself')
        pg,n=served([x]);pg.wait_for_selector('#boot button');pg.wait_for_timeout(700);exp(n[0]==2,k+' always: Reload shown, no loop',n[0])
        exp(pg.evaluate("()=>!!document.elementFromPoint(20,20).closest('#boot')"),k+': half-built page stays covered')
        if OUT:pg.screenshot(path=f'{OUT}/{PORT}-{MODE}-{k[:3]}.png')
    pg,n=served([bad],{'ot.pos.v1':P(2),'ot.gmRev':json.dumps(rev)});pg.wait_for_function('()=>window.APP_OK');exp(n[0]==1 and pg.evaluate(NAV),'state that cannot be drawn: still opens')
print('FAILS',fails);sys.exit(fails>0)
