# Tree: gaps (the rival's most played reply without a line): which, order, mark, list, adding the line, no Lichess, and speed with 600 lines. python t330gaps.py <port> [folder for screenshots]
import sys,json,time
from playwright.sync_api import sync_playwright
port=sys.argv[1];out=sys.argv[2] if len(sys.argv)>2 else None;F=0
def ok(v,t):
    global F;print(('ok   ' if v else 'FAIL ')+t);F+=not v
IT=["e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O Re1 a6 Bb3 Ba7","e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Be7 O-O O-O Re1 d6 a4","e4 e5 Nf3 Nc6 Bc4 Nf6 d3 h6 O-O d6 c3 g6",
"e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Qe7 O-O d6 d4 Bb6","e4 e5 Nf3 Nc6 Bc4 d6 c3 Bg4 d3 Nf6","e4 e5 Nf3 Nc6 Bc4 Bc5 c3 d6 d4 exd4 cxd4 Bb6"]
def L(ms,side='w'):return [dict(id=f'{side}{i}',name=f'Line {i}',side=side,moves=m.split(),created=i+1) for i,m in enumerate(ms)]
with sync_playwright() as pw:
    b=pw.chromium.launch()
    def page(ls,kw,lang='es',seen=None):
        c=b.new_context(**kw,service_workers='block');c.add_init_script("localStorage.setItem('ot.lang',%s);if(!localStorage.getItem('ot.lines.v1'))localStorage.setItem('ot.lines.v1',%s)"%(json.dumps(lang),json.dumps(json.dumps(ls))))
        p=c.new_page();p.set_default_timeout(8000);p.er=[];p.on('pageerror',lambda e:p.er.append(str(e)))
        if seen is not None:p.on('request',lambda r:seen.append(r.url))
        p.goto(f'http://localhost:{port}/');p.wait_for_function("window.APP_OK&&!document.querySelector('#boot')");p.wait_for_timeout(1200);p.evaluate("()=>{const l=document.querySelector('#landing');if(l&&l.open)l.close()}");return p
    def tree(p,full=False):
        p.evaluate("full=>{tpOpen();(full?document.querySelector('#tpFull'):document.querySelector('#tpOv .tpC')).click()}",full)
    rows=lambda p:p.evaluate("()=>[...document.querySelectorAll('#trGapL .gpR button')].map(b=>[b.querySelector('b').textContent,b.querySelector('.gpP').textContent])")
    mvs=lambda p:p.evaluate("()=>JSON.parse(localStorage.getItem('ot.lines.v1')).map(l=>l.moves.join(' '))")
    PC={'viewport':{'width':1280,'height':760}}
    for n,kw in (('phone',pw.devices['Pixel 5']),('land',{'viewport':{'width':800,'height':360},'has_touch':True,'is_mobile':True}),('pc',PC)):
        seen=[];p=page(L(IT),kw,seen=seen);T=n+' ';tree(p);p.wait_for_selector('#trGapB')
        shot=lambda k:out and p.screenshot(path=f'{out}/{n}{k}.png')
        ok(p.inner_text('#trGapB').split()[-2:]==['faltan','(5)'] or 'Jugadas que faltan (5)' in p.inner_text('#trGapB'),T+'button '+p.inner_text('#trGapB').replace('\n',' '))
        ok(p.locator('#trG .tgap').count()==5,T+'5 marks');shot(1)
        p.click('#trGapB');r=rows(p);shot(2)
        ok(r==[['6...Bb4+','51%'],['4...Bc5','50%'],['5...Bc5','49%'],['7...Be6','32%'],['6...a5','26%']],T+'list in order '+str(r))
        bx=p.locator('#trGapL').bounding_box();vw=p.locator('#trView').bounding_box();ok(bx['y']>=vw['y'] and bx['x']+bx['width']<=vw['width'],T+'list fits')
        p.keyboard.press('Escape');ok(p.is_hidden('#trGapL') and p.is_visible('#treeOv'),T+'Escape closes only the list')
        p.click('#trGapB');p.locator('#trGapL .gpR button').nth(1).click();p.wait_for_timeout(500);shot(3)
        ok(p.inner_text('#trMv')=='4...Bc5' and p.is_hidden('#trGapL') and p.is_visible('#trSave'),T+'opens with the reply made')
        # answer with c3 on the tree's board, save: the gap is gone
        for q in ('c2','c3'):p.locator(f'#trBoard [data-s={q}]').click()
        p.wait_for_timeout(300);p.click('#trSave');p.wait_for_timeout(900)
        ok('e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Bc5 c3' in mvs(p),T+'line saved')
        p.click('#trGapB');r=[x[0] for x in rows(p)];ok('4...Bc5' not in r,T+'gap gone '+str(r));p.keyboard.press('Escape')
        # the mark itself
        p.click('#trPX');p.click('#trFit');p.wait_for_timeout(500)
        m=p.locator('#trG .tgap').first.bounding_box();p.mouse.click(m['x']+m['width']/2,m['y']+m['height']/2);p.wait_for_timeout(500);ok(p.is_visible('#trSave'),T+'tap on the mark opens it: '+p.inner_text('#trMv'))
        p.click('#trClose');ok(p.is_hidden('#treeOv'),T+'leaves')
        ok(not [u for u in seen if 'lichess' in u],T+'nothing asked to Lichess');ok(not p.er,T+'no errors '+str(p.er));p.context.close()
    # another order of moves: 1.d4 Nf6 2.c4 e6 has a line through 1.c4; and the other colour, in English
    p=page(L(["d4 d5 c4 e6 Nc3","c4 e6 d4 Nf6 Nc3"])+L(["e4 c5 Nf3 d6"],'b'),PC,'en');tree(p,True);p.wait_for_selector('#trGapB');p.click('#trGapB');w=[x[0] for x in rows(p)]
    ok(w==['3...Bb4','3...Nf6'],'White tree '+str(w));p.keyboard.press('Escape');p.click('#trSides [data-side=b]');p.wait_for_selector('#trGapB');p.wait_for_timeout(400);p.click('#trGapB');k=[x[0] for x in rows(p)]
    ok('1.d4' not in k and '3.d4' in k and p.inner_text('#trGapL .gpH b')=='Missing moves','Black: the rest of the line only (1.e4 is the top move) '+str(k));p.context.close()
    p=page(L(["d4 d5 c4 e6 Nc3 Nf6 Bg5","d4 Nf6 c4 e6 Nc3 Bb4 e3"]),PC);tree(p,True);p.wait_for_timeout(1500);p.evaluate("()=>document.querySelector('#trGapB').click()");k=[x[0] for x in rows(p)];ok('3...d5' not in k,'a reply that reaches a position of another line is no gap '+str(k));p.context.close()
    # 600 lines (12 first moves x 50 answers, then the same moves) on a slow phone: the tree never stops for long
    A=['a3','a4','b3','b4','c3','c4','g3','g4','h3','h4','d3','e3'];B=['a6','a5','b6','b5','c6','c5','g6','g5','h6','h5']
    C=[('Nf3','Rg1 Rg8 Rh1 Rh8'),('Nf3','Ng1 Ng8 Nh3 Nh6'),('Nh3','Rg1 Rg8 Rh1 Rh8'),('Nh3','Ng1 Ng8 Nf3 Nf6'),('f3','Kf2 Rg8 Ke1 Rh8')]
    big=[f'{x} {y} {z} Nf6 {k} {k}' for x in A for y in B for z,k in C]
    big=[' '.join(m.split()[:12]) for m in big]
    p=page(L(big),pw.devices['Pixel 5']);n=len(mvs(p));cd=p.context.new_cdp_session(p);cd.send('Emulation.setCPUThrottlingRate',{'rate':4})
    p.evaluate("()=>{window.LT=[];new PerformanceObserver(l=>l.getEntries().forEach(e=>LT.push([Math.round(e.startTime),Math.round(e.duration)]))).observe({entryTypes:['longtask']})}")
    t=time.time();tree(p,True);t1=time.time();p.wait_for_function("()=>{const b=document.querySelector('#trGapB');return !b.hidden}",timeout=30000);t2=time.time();p.wait_for_timeout(1500)
    print(f'     {n} lines, 4x slower: tree {t1-t:.1f} s, gaps {t2-t1:.1f} s later,',p.inner_text('#trGapB').replace('\n',' '),'long tasks',p.evaluate('LT'))
    ok(n==600 and t2-t1<30,'600 lines');ok(not p.er,'no errors '+str(p.er));b.close()
print('FAILS',F)
