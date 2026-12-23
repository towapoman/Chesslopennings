# The bishop's checkmate film (mate-bishop.js): starts in the real app, ends as the real board, can be skipped, near and far, takes, and runs smooth.
# python t339bishop.py <port> phone|pc [folder for shots] [times slower CPU]. Needs a graphics card.
import sys
from playwright.sync_api import sync_playwright
port,m=sys.argv[1],sys.argv[2];out=sys.argv[3] if len(sys.argv)>3 and sys.argv[3]!='-' else None;slow=float(sys.argv[4]) if len(sys.argv)>4 else 1;F=0
def ok(v,t):
    global F;print(('ok   ' if v else 'FAIL ')+m+' '+t,flush=True);F+=not v
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chromium',args=['--enable-gpu','--use-angle=d3d11','--autoplay-policy=no-user-gesture-required']);c=b.new_context(**({'viewport':{'width':1366,'height':768},'device_scale_factor':2} if m=='pc' else pw.devices['Pixel 5']),service_workers='block')
    c.add_init_script("if(!localStorage.getItem('ot.lang'))localStorage.setItem('ot.lang','es');window.__lt=[];new PerformanceObserver(l=>l.getEntries().forEach(e=>__lt.push(Math.round(e.duration)))).observe({entryTypes:['longtask']});")
    p=c.new_page();er=[];p.on('pageerror',lambda e:'Access is denied' in str(e) or er.append(str(e)));p.on('console',lambda x:x.type in('error','warning') and ('mate' in x.text or 'WebGL' in x.text) and er.append(x.text[:300]));p.set_default_timeout(30000)
    if slow>1:c.new_cdp_session(p).send('Emulation.setCPUThrottlingRate',{'rate':slow})
    busy=lambda:p.evaluate('()=>MATE.busy()');bish=lambda:p.evaluate('()=>MATE.bishop.busy()')
    def shot(k):out and p.screenshot(path=f'{out}/{m}_{k}.png')
    def puz(fen,mv):
        c.unroute('**/puzzles/*/*.gz');c.route('**/puzzles/*/*.gz',lambda r:r.fulfill(body='\n'.join(f'{chr(65+i%26)}{i}{len(fen)}|{fen}|{mv}|{400+i*20}||' for i in range(140))))
        p.goto('about:blank');p.goto(f'http://localhost:{port}/');p.wait_for_timeout(1500);p.evaluate("()=>{const l=document.querySelector('#landing');if(l.open)l.close()}")
        p.wait_for_function('()=>window.MATE&&MATE.bishop&&MATE.bishop.info().snd',timeout=150000)
        p.evaluate("()=>[...document.querySelectorAll('#appNav button')].find(x=>/Aprender/.test(x.textContent)).click()");p.wait_for_timeout(400);p.get_by_text('Práctica libre').locator('visible=true').first.click();p.wait_for_timeout(500);p.get_by_text('Empezar práctica').click()
        u=mv.split()[0];p.wait_for_function("q=>document.querySelector('#pzBoard>[data-s='+q+'] .pc')",arg=u[2:]);p.wait_for_timeout(900)
    def at(q):r=p.locator(f'#pzBoard>[data-s={q}]').bounding_box();return r['x']+r['width']/2,r['y']+r['height']/2
    def go(u,drag=False):
        a,z=at(u[:2]),at(u[2:])
        if drag:p.mouse.move(*a);p.mouse.down();p.mouse.move((a[0]+z[0])/2,(a[1]+z[1])/2,steps=4);p.mouse.move(*z,steps=4);p.mouse.up()
        else:p.mouse.click(*a);p.wait_for_timeout(120);p.mouse.click(*z)
    def film(k):
        for i in range(9):p.wait_for_timeout(480);shot(f'{k}{i}')
    def done(t):
        p.wait_for_function('()=>!MATE.busy()',timeout=20000);s=p.evaluate('()=>window.__mateStat');print('     ',t,s);p.wait_for_timeout(400);return s
    A='2kr1bnr/p2n1ppp/2p1p3/7q/3P1B2/2N5/PPP2PPP/R3KB1R b KQ -','h5g6 f1a6'
    puz(*A);print('     ',p.evaluate('()=>JSON.stringify(MATE.bishop.info())'),'blocked for',p.evaluate('()=>JSON.stringify(__lt.filter(x=>x>90))'))
    p.evaluate('()=>{window.__mateStat=null}');go('f1a6');p.wait_for_timeout(450);ok(bish(),'starts');s=done('clicked') # nothing photographed: the true speed
    ok(s and s.get('bishop') and s['slow']<=s['cnt']*(.05 if slow==1 else .15),'smooth')
    ok(p.evaluate("()=>getComputedStyle(document.querySelector('#pzBoard')).visibility==='visible'&&getComputedStyle(document.querySelector('#mateBp')).display==='none'&&!!document.querySelector('#pzBoard>[data-s=a6] .wB')&&document.querySelector('#mateBp').width===1"),'ends as the real board, memory given back');ok('\u2713' in p.inner_text('#pzMsg'),'puzzle solved');shot('end')
    puz(*A);go('f1a6',True);p.wait_for_timeout(300);ok(bish(),'dragged: starts');film('drag');done('dragged')
    puz(*A);go('f1a6');p.wait_for_timeout(1500);p.mouse.click(30,300);p.wait_for_timeout(80);ok(not busy(),'a tap skips it');ok(p.evaluate("()=>getComputedStyle(document.querySelector('#pzBoard')).visibility")=='visible','the board is back')
    puz(*A);go('f1a6');p.wait_for_timeout(2300);p.keyboard.press('Escape');p.wait_for_timeout(80);ok(not busy() and p.locator('#pzOv').is_visible(),'Esc skips it, still in the puzzle')
    # black takes, and gives mate from next to the king (board turned round)
    puz('4r1rk/pbp2p1p/1p6/8/8/2P5/PP2QPPP/4RRBK w - -','e2d2 b7g2');ok(p.locator('#pzBoard>div').first.get_attribute('data-s')=='h1','black: board turned');go('b7g2');p.wait_for_timeout(300);ok(bish(),'black takes: starts');film('black');done('black')
    # from the other end of the board
    puz('7k/5b1p/8/8/8/8/8/2B3K1 b - -','f7g8 c1b2');go('c1b2');p.wait_for_timeout(300);ok(bish(),'far away: starts');film('far');done('far')
    r=p.evaluate("""()=>{const o={from:'c1',to:'b2',before:{c1:'wB',h8:'bK',e1:'wK'},after:{b2:'wB',h8:'bK',e1:'wK'}},K=MATE.bishop;return[K.can(o),K.can({...o,after:{...o.after,e5:'bP'}}),K.can({...o,after:{b2:'wB',b8:'bK',e1:'wK'}}),K.can({...o,pr:'b'})]}""");ok(r==[True,False,False,False],'only the bishop that checks: '+str(r))
    ok(not er,'no errors '+str(er[:3]));b.close()
print('FAILS',F);sys.exit(F>0)
