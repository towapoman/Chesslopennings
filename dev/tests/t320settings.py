# Settings in four explained tabs, and where the popular moves come from. python t320settings.py <port> phone|pc|land [folder for shots]
import sys,json
from playwright.sync_api import sync_playwright
port,m=sys.argv[1],sys.argv[2];out=sys.argv[3] if len(sys.argv)>3 else None;F=0
def ok(v,t):
    global F;print(('ok   ' if v else 'FAIL ')+m+' '+t);F+=not v
with sync_playwright() as pw:
    b=pw.chromium.launch();kw={'phone':pw.devices['Pixel 5'],'land':pw.devices['Pixel 5 landscape'],'pc':{'viewport':{'width':1366,'height':768}}}[m]
    es=m!='pc';c=b.new_context(**kw,service_workers='block');hits=[];down=[0]
    def exp(r):
        hits.append(r.request.url)
        if down[0]:r.abort();return
        r.fulfill(json={'moves':[{'san':'h4','white':500,'draws':100,'black':400}]},headers={'access-control-allow-origin':'*'})
    c.route('https://explorer.lichess.ovh/**',exp);c.route('https://lichess.org/**',lambda r:r.fulfill(status=200,content_type='application/json',body='{}'))
    c.add_init_script("if(!localStorage.getItem('ot.lang'))localStorage.setItem('ot.lang','%s')"%('es' if es else 'en'))
    p=c.new_page();er=[];p.on('pageerror',lambda e:er.append(str(e)));p.set_default_timeout(6000)
    def home(q=''):
        p.goto(f'http://localhost:{port}/{q}');p.wait_for_timeout(1200);p.evaluate("()=>{const l=document.querySelector('#landing');if(l.open)l.close()}");p.wait_for_timeout(400)
    vis=lambda q:p.evaluate("q=>{const e=document.querySelector(q);return !!e&&e.offsetHeight>0}",q)
    tab=lambda t:(p.click(f'#gTabs [data-g={t}]'),p.wait_for_timeout(150))
    fit=lambda:p.evaluate("()=>{const g=document.querySelector('#gearMenu'),r=g.getBoundingClientRect();return g.scrollWidth<=g.clientWidth&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&[...g.querySelectorAll('button,label,small,b')].every(e=>!e.offsetHeight||e.closest('#pcs')||e.scrollWidth<=e.clientWidth+1||getComputedStyle(e).display==='inline')}")
    shot=lambda n:out and p.screenshot(path=f'{out}/{m}_{n}.png')
    ls=lambda k:p.evaluate("k=>localStorage.getItem(k)",k)
    top=lambda:p.evaluate("()=>(document.querySelector('#ex tbody tr')||{dataset:{}}).dataset.san||''")
    home();p.evaluate("()=>{if(document.querySelector('#exTog').getAttribute('aria-expanded')!=='true')document.querySelector('#exTog').click()}");p.click('#gear')
    for t,ids in (('b','#thm #pcs #coordOn #animOn #legalOn'),('e','#arrOpts #ebarOn #elnOn #popSeg'),('l','#bImport #bExport #bBackup #bRestore'),('a','#bAcc #bLichess #langSeg #sndOn #ntfOn #ntfFr #bCredits')):
        tab(t);bad=[i for i in ids.split() if not vis(i)];ok(not bad,f'tab {t} shows everything {bad}');ok(fit(),f'tab {t} fits');shot(t)
        ok(not p.evaluate("()=>[...document.querySelectorAll('#gearMenu .gmOnly')].some(e=>e.offsetHeight)"),'no playing options outside a game')
    if es:
        tx=p.evaluate("()=>document.querySelector('#gearMenu').textContent");en=[w for w in ('Your','Arrows','Popular moves','Board','Connect','Type of','games','Pieces','Save','Open') if w in tx];ok(not en,f'all in Spanish {en}')
    # board
    tab('b');p.click('#thm [data-t=blue]');ok(ls('ot.theme')=='blue','colour');p.click('#pcs [data-p=cubist]');ok(ls('ot.pieces')=='cubist' and p.evaluate("()=>document.documentElement.classList.contains('ps-cubist')"),'pieces');p.click('#coordOn');ok(p.evaluate("()=>document.body.classList.contains('nocoord')"),'coordinates off');p.click('#coordOn');p.click('#pcs [data-p=cburnett]');p.click('#thm [data-t=green]')
    # analysis: the app's games
    tab('e');ok(not vis('#eloOpts') and not vis('.sPills'),"filters hidden with the app's games");p.click('#arrOpts [data-s=me] [data-v=pop]');p.wait_for_timeout(500);ok(ls('ot.arrMe')=='pop','arrows');a0=top();ok(a0 and a0!='h4',"the app's moves "+a0)
    p.click('#popSeg [data-v=li]');p.wait_for_timeout(150);ok(vis('#liAsk') and fit() and ls('ot.popSrc') is None,'Only Lichess without a login: explains and asks');shot('ask');p.click('#liNo');ok(not vis('#liAsk'),'cancel')
    tab('a');p.click('#bLichess');ok(vis('#liAsk'),'also from General');shot('ask2');p.click('#bLichess');ok(not vis('#liAsk'),'again closes it');tab('l');p.click('#bImport');ok(vis('#impTxt') and fit(),'import box');shot('imp');p.click('#impNo')
    ok(not hits,'nothing asked to Lichess without a login')
    # with a login
    p.evaluate("()=>localStorage.setItem('ot.liTok','T')");home();p.wait_for_timeout(1200);ok(top()=='h4',"login, nothing chosen: Lichess, as always "+top())
    p.click('#gear');tab('e');ok(vis('#eloOpts') and vis('.sPills') and fit(),'filters shown');shot('li')
    p.evaluate("()=>document.querySelector('#eloOpts').scrollIntoView({block:'end'})");shot('li2')
    p.locator('.spdB[value=bullet]').click();p.wait_for_timeout(700);ok('bullet' not in hits[-1].split('speeds=')[1].split('&')[0].split(',') and 'blitz' in hits[-1],'type of games reaches Lichess')
    h=p.locator('.rs[data-s=me] .lo');h.focus();p.keyboard.press('ArrowRight');p.keyboard.press('ArrowRight');p.wait_for_timeout(800);ok(hits[-1].split('ratings=')[1].split('&')[0].startswith('1200'),'Elo reaches Lichess '+p.inner_text('#eloVme'))
    n=len(hits);p.click('#popSeg [data-v=app]');p.wait_for_timeout(900);ok(top()==a0 and len(hits)==n and ls('ot.liTok')=='T' and not vis('#eloOpts'),"the app's games without disconnecting "+top())
    home();p.wait_for_timeout(900);ok(top()==a0 and len(hits)==n,'kept after a reload');p.click('#gear');tab('e');p.click('#popSeg [data-v=li]');p.wait_for_timeout(900);ok(top()=='h4','back to Lichess')
    p.evaluate("()=>{localStorage.removeItem('ot.elo');localStorage.removeItem('ot.spd')}");down[0]=1;home();p.wait_for_timeout(1500);tx=p.inner_text('#exSrc');ok(top()==a0 and ('no responde' in tx or 'not answering' in tx),"Lichess down: says these are the app's "+tx)
    p.click('#gear');tab('a');p.click('#langSeg [data-v=%s]'%('en' if es else 'es'));p.wait_for_timeout(1500);ok(ls('ot.lang')==('en' if es else 'es'),'language')
    ok(not er,'no errors '+str(er[:3]));b.close()
print('FAILS',F)
