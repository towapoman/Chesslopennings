# The "Blindfold" piece set: no pieces on the boards, and everything still works. python t321blind.py <port> phone|pc [folder for shots]
import sys
from playwright.sync_api import sync_playwright
port,m=sys.argv[1],sys.argv[2];out=sys.argv[3] if len(sys.argv)>3 else None;F=0
def ok(v,t):
    global F;print(('ok   ' if v else 'FAIL ')+m+' '+t);F+=not v
with sync_playwright() as pw:
    b=pw.chromium.launch();c=b.new_context(**({'viewport':{'width':1366,'height':768}} if m=='pc' else pw.devices['Pixel 5']),service_workers='block')
    c.add_init_script("if(!localStorage.getItem('ot.lang'))localStorage.setItem('ot.lang','%s')"%('en' if m=='pc' else 'es'))
    p=c.new_page();er=[];p.on('pageerror',lambda e:er.append(str(e)));p.set_default_timeout(30000)
    def home():p.goto(f'http://localhost:{port}/');p.wait_for_timeout(1500)
    close=lambda:(p.evaluate("()=>{const l=document.querySelector('#landing');if(l.open)l.close()}"),p.wait_for_timeout(400))
    seen=lambda q:p.evaluate("q=>[...document.querySelectorAll(q)].filter(e=>getComputedStyle(e).backgroundImage!=='none').length",q)
    n=lambda q:p.evaluate("q=>document.querySelectorAll(q).length",q)
    shot=lambda k:out and p.screenshot(path=f'{out}/{m}_{k}.png')
    home();close();ok(seen('#board .pc')==32,'board: pieces before')
    p.click('#gear');p.click('#gTabs [data-g=b]');x=p.locator('#pcs [data-p=blind]');x.scroll_into_view_if_needed();x.click()
    ok(x.inner_text().strip()==('Blindfold' if m=='pc' else 'A ciegas'),'its name');ok(x.evaluate("e=>e.scrollWidth<=e.clientWidth+1"),'the name fits')
    ok(n('#board .pc')==32 and seen('#board .pc')==0,'board: none seen');shot('settings');p.keyboard.press('Escape')
    home();ok(seen('#landBoard i')==0,'menu after a reload: none seen');close();ok(seen('#board .pc')==0,'board after a reload: none seen')
    def tap(q):
        r=p.locator(f'#board [data-s={q}]').bounding_box();p.mouse.click(r['x']+r['width']/2,r['y']+r['height']/2);p.wait_for_timeout(350)
    tap('e2');shot('picked');tap('e4');ok(n('#board [data-s=e4] .wP')==1,'tapping moves')
    a,z=[p.locator(f'#board [data-s={q}]').bounding_box() for q in ('d7','d5')];h=a['width']/2
    p.mouse.move(a['x']+h,a['y']+h);p.mouse.down();p.mouse.move(z['x']+h,z['y']+h+4,steps=5);ok(seen('.pc:not(.viCol .pc,#viBoard .pc)')==0,'dragging: none seen');p.mouse.move(z['x']+h,z['y']+h);p.mouse.up();p.wait_for_timeout(350)
    ok(n('#board [data-s=d5] .bP')==1,'dragging moves');tap('e4');tap('d5');ok(seen('.capr i')>=1,'the captured piece is shown');shot('board')
    ok(seen('.viCol .pc')==2,'Vision: the colours are shown')
    ok(p.evaluate("()=>{const d=document.createElement('div');d.className='pPick';d.innerHTML='<div><button><i class=wQ></i></button></div>';document.body.append(d);const v=getComputedStyle(d.querySelector('i')).backgroundImage!=='none';d.remove();return v}"),'promotion: the choice is shown')
    p.evaluate("()=>document.querySelector('#pcs [data-p=cburnett]').click()");ok(seen('#board .pc')==n('#board .pc')>0,'back to Classic')
    home();p.click('#landLinks button');p.wait_for_timeout(1500);p.go_back();p.wait_for_timeout(1500);k=seen('#landBoard i');ok(k>=30,f'menu, back from the board: the pieces with Classic {k}')
    p.evaluate("()=>document.querySelector('#pcs [data-p=blind]').click()");ok(n('#landBoard i.wK')==1 and seen('#landBoard i')==0,'and none with Blind');shot('menu')
    ok(not er,'no errors '+str(er))
    b.close()
print('FAILS',F);sys.exit(F>0)
