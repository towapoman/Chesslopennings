# Epic checkmate animation (mate.js): starts with a mate you give, ends as the real board, can be skipped and turned off, and runs smooth.
# python t325mate.py <port> phone|pc [folder for shots] [times slower CPU]. Needs a graphics card.
import sys
from playwright.sync_api import sync_playwright
port,m=sys.argv[1],sys.argv[2];out=sys.argv[3] if len(sys.argv)>3 else None;slow=float(sys.argv[4]) if len(sys.argv)>4 else 1;F=0
def ok(v,t):
    global F;print(('ok   ' if v else 'FAIL ')+m+' '+t,flush=True);F+=not v
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chromium',args=['--enable-gpu','--use-angle=d3d11']);c=b.new_context(**({'viewport':{'width':1366,'height':768}} if m=='pc' else pw.devices['Pixel 5']),service_workers='block')
    c.add_init_script("""if(!localStorage.getItem('ot.lang'))localStorage.setItem('ot.lang','es');
      window.__snd=[];window.__gaps=[];(function f(l){requestAnimationFrame(n=>{if(window.MATE&&MATE.busy()&&l)__gaps.push(n-l);f(window.MATE&&MATE.busy()?n:0)})})(0)""")
    p=c.new_page();er=[];p.on('pageerror',lambda e:'Access is denied' in str(e) or er.append(str(e)));p.on('console',lambda x:print('     ',x.text) if x.text.startswith('at ') else x.type in('error','warning') and 'mate' in x.text and er.append(x.text));p.set_default_timeout(30000)
    if slow>1:c.new_cdp_session(p).send('Emulation.setCPUThrottlingRate',{'rate':slow})
    ready=lambda:p.wait_for_function('()=>window.MATE&&MATE.ready()',timeout=60000)
    busy=lambda:p.evaluate('()=>MATE.busy()')
    def home(r=True):
        p.goto('about:blank');p.goto(f'http://localhost:{port}/');p.wait_for_timeout(1500);p.evaluate("()=>{const l=document.querySelector('#landing');if(l.open)l.close()}");p.wait_for_timeout(300);r and ready()
    def at(q,el):
        r=p.locator(f'{el}>[data-s={q}]').bounding_box();return r['x']+r['width']/2,r['y']+r['height']/2
    def mv(u,el='#board',drag=False):
        a,z=at(u[:2],el),at(u[2:],el)
        if drag:p.mouse.move(*a);p.mouse.down();p.mouse.move((a[0]+z[0])/2,(a[1]+z[1])/2,steps=4);p.mouse.move(*z,steps=4);p.mouse.up()
        else:p.mouse.click(*a);p.wait_for_timeout(120);p.mouse.click(*z)
    def shot(k):out and p.screenshot(path=f'{out}/{m}_{k}.png')
    def smooth(t):
        p.wait_for_function('()=>!MATE.busy()',timeout=15000);g=p.evaluate('()=>{console.log("at "+__gaps.map((x,i)=>x>25?i+":"+Math.round(x):0).filter(Boolean));const g=__gaps.slice().sort((a,b)=>a-b);__gaps.length=0;return [g.length,g.reduce((a,b)=>a+b,0)/g.length,g[g.length*.95|0],g[g.length-1],g.filter(x=>x>25).length,window.__mateStat?.Q,window.__mateStat?.PR]}')
        print('     %s: %d frames, average %.1f ms, 95%% under %.1f, worst %.1f, late %d, quality %s, PR %s'%(t,*g));return g
    seven=['e2e4','e7e5','f1c4','b8c6','d1h5','g8f6']
    def six():
        for u in seven:mv(u);p.wait_for_timeout(260)
    home();six();ok(not busy(),'nothing without mate');mv('h5f7');p.wait_for_timeout(60);ok(busy(),'the board: starts');ok(p.evaluate("()=>getComputedStyle(document.querySelector('#board')).visibility")=='hidden','the real board waits')
    for t in(500,500,600,350):p.wait_for_timeout(t);shot('b%d'%t if t!=500 else 'b%d'%(p.evaluate('()=>performance.now()|0')))
    g=smooth('board');p.wait_for_timeout(300);shot('end')
    ok(p.evaluate("()=>getComputedStyle(document.querySelector('#board')).visibility==='visible'&&document.querySelector('#mateCv').style.display==='none'&&!!document.querySelector('#board>[data-s=f7] .wQ')"),'ends as the real board')
    ok(p.evaluate("()=>document.querySelector('#board').classList.contains('km')&&getComputedStyle(document.querySelector('#board>.chk .pc')).transform!=='none'"),'the king stays down')
    p.keyboard.press('ArrowLeft');p.wait_for_timeout(300);ok(p.evaluate("()=>!document.querySelector('#board').classList.contains('km')"),'and gets up when you go back');ok(not busy(),'going back does not play it')
    p.keyboard.press('ArrowRight');p.wait_for_timeout(200);ok(not busy(),'nor does looking at it again')
    p.keyboard.press('ArrowLeft');p.wait_for_timeout(200);mv('h5f7',drag=True);p.wait_for_timeout(80);ok(busy(),'dragged: starts');p.wait_for_timeout(400);shot('drag');p.mouse.click(20,200);p.wait_for_timeout(60);ok(not busy(),'a tap skips it')
    # computer
    BOT="()=>localStorage.setItem('ot.botG',JSON.stringify({k:'bot',id:'b1',lv:2,side:'w',san:['e4','e5','Bc4','Nc6','Qh5','Nf6'],t:Date.now()}))"
    p.evaluate(BOT);home();p.wait_for_timeout(600);p.evaluate('()=>{__gaps.length=0}');mv('h5f7','#onBoard');p.wait_for_timeout(700);ok(busy(),'computer: starts');ok(p.locator('.epic').count()==0,'VICTORY waits');shot('bot');smooth('computer');p.wait_for_timeout(600);ok(p.locator('.epic').count()==1,'then VICTORY');shot('botend')
    p.click('.epic');p.wait_for_timeout(400);ok(p.evaluate("()=>/mate/i.test(document.querySelector('#onRes').innerText)"),'the result')
    # with Confirm moves: it waits for the Yes
    p.evaluate(BOT.replace("'b1'","'b2'"));p.evaluate("()=>localStorage.setItem('ot.cfmL','1')");home();p.wait_for_timeout(600);mv('h5f7','#onBoard');p.wait_for_timeout(400);ok(not busy(),'confirm: not yet');p.click('#onCfY');p.wait_for_timeout(500);ok(busy(),'confirm: with the Yes');shot('conf');p.wait_for_function('()=>!MATE.busy()',timeout=15000);p.wait_for_timeout(700);ok(p.locator('.epic').count()==1,'then VICTORY');p.evaluate("()=>localStorage.removeItem('ot.cfmL')")
    # puzzles: a mate, and one that promotes
    def puz(fen,mv):
        c.unroute('**/puzzles/*/*.gz');c.route('**/puzzles/*/*.gz',lambda r:r.fulfill(body='\n'.join(f'{chr(65+i%26)}{i}{len(fen)}|{fen}|{mv}|{400+i*20}||' for i in range(140))))
        home();p.evaluate("()=>[...document.querySelectorAll('#appNav button')].find(x=>/Aprender/.test(x.textContent)).click()");p.wait_for_timeout(400);p.get_by_text('Práctica libre').locator('visible=true').first.click();p.wait_for_timeout(500)
        p.get_by_text('Empezar práctica').click();p.wait_for_function("()=>document.querySelector('#pzBoard>[data-s=h8] .bK')");p.wait_for_timeout(500);p.evaluate('()=>{__gaps.length=0}')
    puz('6k1/5ppp/8/8/8/8/5PPP/R5K1 b - -','g8h8 a1a8');mv('a1a8','#pzBoard');p.wait_for_timeout(400);ok(busy(),'puzzle: starts');shot('puzzle');smooth('puzzle');ok('\u2713' in p.inner_text('#pzMsg'),'puzzle: solved')
    puz('6k1/P4ppp/8/8/8/8/5PPP/6K1 b - -','g8h8 a7a8q');mv('a7a8','#pzBoard');p.locator('.pPick .wQ').click();p.wait_for_timeout(700);ok(busy(),'promotion: starts');shot('promo');p.keyboard.press('Escape');p.wait_for_timeout(100);ok(not busy(),'a key skips it');ok(p.locator('#pzBoard>[data-s=a8] .wQ').count()==1 and p.locator('#pzOv').is_visible(),'promotion: the queen, still in the puzzle')
    # settings
    home();p.click('#gear');p.click('#gTabs [data-g=b]');x=p.locator('label:has(#mateOn)');x.scroll_into_view_if_needed();ok('Animación épica de jaque mate' in x.inner_text() and p.locator('#mateOn').is_checked(),'setting: there and on');shot('set')
    x.click();ok(p.evaluate("()=>localStorage.getItem('ot.mate')")in('0','false'),'off is saved: %s'%p.evaluate("()=>localStorage.getItem('ot.mate')"));p.keyboard.press('Escape')
    home(False);p.wait_for_timeout(3500);ok(p.evaluate('()=>!window.MATE'),'off: mate.js is not even loaded');six();mv('h5f7');p.wait_for_timeout(200);ok(p.evaluate('()=>!window.MATE')and p.locator('#board>[data-s=f7] .wQ').count()==1,'off: the usual mate')
    p.evaluate("()=>localStorage.removeItem('ot.mate')")
    ok(not er,'no errors '+str(er));b.close()
print('FAILS',F);sys.exit(F>0)
