# The queen's checkmate film (mate-queen.js): starts in the real app with its sound, ends as the real board, can be skipped, leaves promotions alone, and runs smooth.
# python t341queen.py <port> phone|pc [folder for shots] [times slower CPU]. Needs a graphics card.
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
    busy=lambda:p.evaluate('()=>MATE.busy()');queen=lambda:p.evaluate('()=>MATE.queen.busy()')
    def shot(k):out and p.screenshot(path=f'{out}/{m}_{k}.png')
    def puz(fen,mv):
        c.unroute('**/puzzles/*/*.gz');c.route('**/puzzles/*/*.gz',lambda r:r.fulfill(body='\n'.join(f'{chr(65+i%26)}{i}{len(fen)}|{fen}|{mv}|{400+i*20}||' for i in range(140))))
        p.goto('about:blank');p.goto(f'http://localhost:{port}/');p.wait_for_timeout(1500);p.evaluate("()=>{const l=document.querySelector('#landing');if(l.open)l.close()}")
        p.wait_for_function('()=>window.MATE&&MATE.queen&&MATE.queen.info().snd',timeout=150000)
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
    SM='r1bqkb1r/pppp1ppp/2n5/4p2Q/2B1n3/8/PPPP1PPP/RNB1K1NR b KQkq -','a7a6 h5f7'
    puz(*SM);print('     ',p.evaluate('()=>JSON.stringify(MATE.queen.info())'),'blocked for',p.evaluate('()=>JSON.stringify(__lt.filter(x=>x>90))'))
    p.evaluate("()=>{window.__mateStat=null;window.__snd=[];const o=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){__snd.push([+this.buffer.duration.toFixed(1),this.context.state]);return o.apply(this,a);}}")
    go('h5f7');p.wait_for_timeout(450);ok(queen(),'takes: starts');s=done('clicked') # nothing photographed: the true speed
    ok(s and s.get('queen') and s['slow']<=s['cnt']*(.04 if slow==1 else .15),'smooth')
    sn=p.evaluate('()=>__snd');ok([6,'running'] in sn and [2.3,'running'] in sn,'its sound is played, and the one of the piece it takes '+str(sn))
    ok(p.evaluate("()=>getComputedStyle(document.querySelector('#pzBoard')).visibility==='visible'&&getComputedStyle(document.querySelector('#mateQn')).display==='none'&&!!document.querySelector('#pzBoard>[data-s=f7] .wQ')&&document.querySelector('#mateQn').width===1"),'ends as the real board, memory given back');ok('\u2713' in p.inner_text('#pzMsg'),'puzzle solved');shot('end')
    puz(*SM);go('h5f7',True);p.wait_for_timeout(300);ok(queen(),'dragged: starts');film('drag');done('dragged')
    puz(*SM);go('h5f7');p.wait_for_timeout(1500);p.mouse.click(30,300);p.wait_for_timeout(80);ok(not busy(),'a tap skips it');ok(p.evaluate("()=>getComputedStyle(document.querySelector('#pzBoard')).visibility")=='visible','the board is back')
    puz(*SM);go('h5f7');p.wait_for_timeout(2300);p.keyboard.press('Escape');p.wait_for_timeout(80);ok(not busy() and p.locator('#pzOv').is_visible(),'Esc skips it, still in the puzzle')
    puz('rnbqkbnr/pppp1ppp/8/4p3/8/5P2/PPPPP1PP/RNBQKBNR w KQkq -','g2g4 d8h4');ok(p.locator('#pzBoard>div').first.get_attribute('data-s')=='h1','black: board turned');go('d8h4');p.wait_for_timeout(300);ok(queen(),'black: starts');film('black');done('black')
    puz('6k1/P4ppp/8/8/8/8/5PPP/6K1 b - -','g8h8 a7a8q');go('a7a8');p.locator('.pPick .wQ').click();p.wait_for_timeout(500);ok(busy() and not queen(),'a pawn that becomes a queen: not this one');p.keyboard.press('Escape')
    # only a queen in line with the king with nothing in between
    r=p.evaluate("""()=>{const o={from:'a1',to:'a8',before:{a1:'wQ',h8:'bK',e1:'wK'},after:{a8:'wQ',h8:'bK',e1:'wK'}},K=MATE.queen,f=(a,x={})=>K.can({...o,...x,after:{e1:'wK',...a}});return[K.can(o),f({a8:'wQ',h8:'bK',d8:'bR'}),f({a8:'wQ',h7:'bK'}),f({a8:'wQ',b7:'bK'}),f({a8:'wQ',h8:'bK'},{pr:'q'}),f({a8:'wR',h8:'bK'})]}""");ok(r==[True,False,False,True,False,False],'only the queen that checks: '+str(r))
    ok(not er,'no errors '+str(er[:3]));b.close()
print('FAILS',F);sys.exit(F>0)
