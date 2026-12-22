# Tree: "Delete moves after this" on a line that then belongs to another opening keeps the position and Undo on screen. python t322cutundo.py <port>
import sys
from playwright.sync_api import sync_playwright
port=sys.argv[1];F=0
def ok(v,t):
    global F;print(('ok   ' if v else 'FAIL ')+t);F+=not v
A='e2 e4 e7 e5 g1 f3';B='e2 e4 e7 e5 g1 f3 b8 c6 f1 b5 a7 a6'
with sync_playwright() as pw:
    b=pw.chromium.launch()
    for n,kw in (('phone',pw.devices['Pixel 5']),('pc',{'viewport':{'width':1366,'height':768}})):
        for name,ls,back in (('short',[A],1),('long',[B],4),('two',[B,'e2 e4 e7 e5 g1 f3 b8 c6 f1 b5 g8 f6'],3)):
            c=b.new_context(**kw,service_workers='block');c.add_init_script("localStorage.setItem('ot.lang','es')")
            p=c.new_page();p.set_default_timeout(6000);er=[];p.on('pageerror',lambda e:er.append(str(e)));js=p.evaluate
            p.goto(f'http://localhost:{port}/');p.wait_for_timeout(1500);js("()=>{const l=document.querySelector('#landing');if(l.open)l.close()}")
            for m in ls:
                js("()=>document.querySelector('#bReset').click()");p.wait_for_timeout(300)
                for a in m.split():p.click(f'#board [data-s={a}]')
                p.wait_for_timeout(300);js("()=>document.querySelector('#bSave').click()");p.wait_for_timeout(300)
            for _ in range(back):js("()=>document.querySelector('#bBack').click()")
            js("()=>document.querySelector('#bFind').click()");p.wait_for_timeout(900)
            saved=lambda:js("()=>{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/lines/i.test(k)&&/^\\[/.test(localStorage[k]))return JSON.stringify(JSON.parse(localStorage[k]).map(l=>l.moves).sort())}}")
            before,t0=saved(),p.inner_text('#trTitle');mv=p.inner_text('#trMv');T=f'{n} {name} '
            p.click('#trCut');p.wait_for_timeout(300);p.click('#trCut');p.wait_for_timeout(500)
            ok(saved()!=before,T+'cut');ok(p.is_visible('#trCut') and p.inner_text('#trCut')=='Deshacer' and p.inner_text('#trMv')==mv,T+'Undo on screen, title '+p.inner_text('#trTitle'))
            if p.is_visible('#trCut'):p.click('#trCut')
            p.wait_for_timeout(500);ok(saved()==before and p.inner_text('#trTitle')==t0 and p.is_visible('#trCut'),T+'undone, title '+t0);ok(not er,T+f'no errors {er}');c.close()
print('FAILS',F)
