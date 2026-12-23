"""The Engine and Drill menus: whole, never on top of their own button nor of the tab bar, closed by a second tap, and they follow the page. python t336popplace.py <port> [dir for pictures]   Expect FAILS 0."""
import json,sys
from playwright.sync_api import sync_playwright
port=sys.argv[1];D=sys.argv[2] if len(sys.argv)>2 else None;F=0
def ok(v,t):
    global F
    print(('ok   ' if v else 'FAIL ')+t,flush=True);F+=not v
L=['e4 e5 Nf3 Nc6 Bc4 Bc5 c3','e4 e5 Nf3 Nc6 Bc4 Nf6 d3','e4 e5 Nf3 Nc6 Bb5 a6','e4 c5 Nf3 d6 d4 cxd4','d4 d5 c4 e6 Nc3 Nf6']
ln=[dict(id=f'l{i}',name='',side='w',moves=x.split(),created=i+1) for i,x in enumerate(L)]
J="""([q,b])=>{const R=s=>document.querySelector(s).getBoundingClientRect(),r=R(q),o=s=>{const x=R(s);return r.left<x.right&&r.right>x.left&&r.top<x.bottom&&r.bottom>x.top},t=R(b),e=document.querySelector(q);
const pts=[[.5,.05],[.05,.5],[.95,.5],[.5,.95]].every(([x,y])=>document.elementFromPoint(r.left+r.width*x,r.top+r.height*y)?.closest(q));
return {in:r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,btn:o(b),tab:o('#appNav'),top:pts,gap:Math.round(Math.min(Math.abs(t.left-r.right),Math.abs(r.left-t.right),Math.abs(r.top-t.bottom),Math.abs(t.top-r.bottom))),over:r.bottom<=t.top,scr:e.scrollHeight>e.clientHeight+1}}"""
with sync_playwright() as pw:
    b=pw.chromium.launch();er=[]
    for m,k in [('phone',pw.devices['Pixel 5']),('small',dict(viewport=dict(width=360,height=640),has_touch=True,is_mobile=True)),('land',pw.devices['Pixel 5 landscape']),('pc',dict(viewport=dict(width=1366,height=768))),('tall',dict(viewport=dict(width=1080,height=1800)))]:
        c=b.new_context(**k,service_workers='block')
        c.add_init_script('for(const [k,v] of Object.entries(%s))localStorage.setItem(k,v)'%json.dumps({'ot.lang':'es','ot.lines.v1':json.dumps(ln),'ot.pos.v1':json.dumps(dict(line=L[0].split()[:5],ply=5,orient='w'))}))
        p=c.new_page();p.set_default_timeout(8000);p.on('pageerror',lambda e:er.append(str(e)));p.goto(f'http://localhost:{port}/');p.wait_for_timeout(1500);p.evaluate("document.querySelector('#landing').close()");p.wait_for_timeout(1500)
        good=lambda r:r['in'] and not r['btn'] and not r['tab'] and r['top'] and r['gap']==6
        for n,bt,q in [('eng','#bEng','#engMenu'),('drill','#bDrill','#drillPop')]:
            p.click(bt);p.wait_for_timeout(250);r=p.evaluate(J,[q,bt]);ok(good(r) and (n=='eng' or m=='land' or r['over']) and not r['scr'],f'{m} {n}: {r}')
            if D:p.screenshot(path=f'{D}/pop_{m}_{n}.png')
            y=p.evaluate('scrollY');p.evaluate('scrollBy(0,scrollY>60?-60:60)');p.wait_for_timeout(150)
            if p.evaluate('scrollY')!=y:r=p.evaluate(J,[q,bt]);ok(good(r),f'{m} {n}, page moved: {r}')
            if n=='drill':
                p.select_option('#dSel',index=0);p.wait_for_timeout(100);r=p.evaluate(J,[q,bt]);ok(good(r),f'{m} {n}, another opening: {r}')
            p.click(bt);p.wait_for_timeout(150);ok(not p.is_visible(q),'a second tap closes it')
            p.click(bt);p.mouse.click(3,3);p.wait_for_timeout(100);ok(not p.is_visible(q),'a tap outside closes it')
        p.click('#bDrill');p.click('#dAll');p.wait_for_timeout(500);ok(p.evaluate("document.body.classList.contains('drilling')"),'the drill starts')
        c.close()
    ok(not er,f'no errors {er}');print('FAILS',F);b.close()
