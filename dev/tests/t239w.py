# move-time box while watching a friend's game
from playwright.sync_api import sync_playwright
import sys,os
P,M=sys.argv[1],sys.argv[2];V={'pc':(1366,768),'phone':(393,852)}[M]
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':V[0],'height':V[1]});er=[];pg.on('pageerror',lambda e:er.append(str(e)))
    pg.goto(f'http://127.0.0.1:{P}/');pg.wait_for_function('()=>window.gmWatch');pg.wait_for_timeout(800)
    pg.evaluate("""()=>{document.querySelector('#landing').close();const r={id:'g',t:1,src:'direct',w:'Alice',b:'Bob',res:'1-0',san:['e4','e5','Nf3','Nc6'],col:'b',tc:'10+0',clk:[[598000,600000],[598000,597000],[590000,597000],[590000,580000]],t0:[600000,600000],inc:[0,0]};gmWatch(r,{name:'Bob',ratings:{},games:[r],puzzles:[]})}""")
    pg.wait_for_timeout(800);o=[]
    for _ in range(3):
        pg.evaluate("()=>document.querySelector('[data-nv=\"-1\"]').click()");pg.wait_for_timeout(150)
        o.append(pg.evaluate("()=>{const e=document.querySelector('#onClkT b');if(!e)return null;const r=e.getBoundingClientRect();return [e.textContent,r.left,r.top,r.width]}"))
    print(P,M,o,er);pg.screenshot(path=os.path.join(os.path.dirname(__file__),'t239-out',f'{P}-{M}-watch.png'));b.close()
