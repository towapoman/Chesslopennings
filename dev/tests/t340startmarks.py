# drawings at the start position belong to their line; none on a bare board. python t340startmarks.py <port> pc|phone
import sys,json
from playwright.sync_api import sync_playwright
port,m=(sys.argv[1:]+['8811','pc'])[:2];F=0
def ok(v,t):
    global F
    print(('ok   ' if v else 'FAIL ')+t);F+=not v
L=[dict(id='a',name='A',side='w',moves='d4 d5 c4'.split(),created=1),dict(id='b',name='B',side='w',moves='e4 e5'.split(),created=2)]
OLD={'-':{'a':[['d2','d4','b']],'s':[['d4','b']]},'e4':{'a':[['e7','e5','g']],'s':[]}}
with sync_playwright() as pw:
    b=pw.chromium.launch();c=b.new_context(service_workers='block',**({'viewport':{'width':1366,'height':768}} if m=='pc' else pw.devices['Pixel 5']))
    c.add_init_script("if(!localStorage.getItem('ot.marks')){localStorage.setItem('ot.lang','es');localStorage.setItem('ot.lines.v1',%s);localStorage.setItem('ot.marks',%s);}"%(json.dumps(json.dumps(L)),json.dumps(json.dumps(OLD))))
    p=c.new_page();er=[];p.on('pageerror',lambda e:er.append(e.message));p.set_default_timeout(9000)
    def go(q=''):
        p.goto(f'http://localhost:{port}/{q}');p.wait_for_timeout(3300 if q else 1200);p.evaluate("()=>{const l=document.querySelector('#landing');if(l&&l.open)l.close();}")
    n=lambda:p.evaluate("()=>document.querySelectorAll('#mkG>g').length+document.querySelectorAll('#board [class*=\"mk-\"]').length")
    marks=lambda:p.evaluate("()=>JSON.parse(localStorage.getItem('ot.marks'))")
    def load(mv):
        p.evaluate("""mv=>{const a=JSON.parse(localStorage.getItem('ot.lines.v1')).find(x=>x.moves.join(' ')===mv),f=()=>document.querySelector(`li[data-id="${a.id}"] [data-a="load"]`);if(!f())document.querySelectorAll('[data-a="gtog"]').forEach(x=>{if(!f())x.click();});f().click();}""",mv);p.wait_for_timeout(300)
    def start():
        while not p.evaluate("()=>document.querySelector('#bBack').disabled"):p.click('#bBack');p.wait_for_timeout(90)
        p.wait_for_timeout(200)
    def draw(f,t):
        q=lambda s:p.evaluate("s=>{const r=document.querySelector(`#board .sq[data-s=\"${s}\"]`).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];}",s)
        p.mouse.move(*q(f));p.mouse.down(button='right');p.mouse.move(*q(t),steps=4);p.mouse.up(button='right');p.wait_for_timeout(150)
    reset=lambda:(p.click('#bReset'),p.wait_for_timeout(250))
    go();ok(n()==0,'opening the app: bare board clean');reset();ok(n()==0,'Reset: clean')
    load('d4 d5 c4');start();ok(n()==2,'old d4 drawing in the d4 line');p.reload();p.wait_for_timeout(1200);p.evaluate("()=>{const l=document.querySelector('#landing');if(l&&l.open)l.close();}");ok(n()==2,'still there after reopening the app on it')
    reset();ok(n()==0,'Reset takes it off');ok(marks()==OLD,'nothing saved was lost')
    load('e4 e5');start();ok(n()==0,'not in the e4 line');p.click('#bFwd');p.wait_for_timeout(200);ok(n()==1,'after e4, its own arrow');start()
    draw('g1','f3');ok(n()==1 and '^w:e4 e5' in marks(),'drawn in a saved line: kept with it');reset();ok(n()==0,'Reset: clean');load('e4 e5');start();ok(n()==1,'and it comes back with the line')
    reset();w=marks();draw('c2','c4');ok(n()==1 and marks()==w,'drawn on a bare board: seen, not saved');reset();ok(n()==0,'Reset takes it off')
    draw('c2','c4');draw('c2','c4');ok(n()==0,'the same again removes it')
    load('e4 e5');start();p.evaluate("()=>0");draw('g1','f3');ok(n()==0 and marks()['-']==OLD['-'],'removed from its line, the old one stays')
    from urllib.parse import quote
    T='[Event "S: Uno"]\n[Orientation "white"]\n\n{Intro [%cal Bd2d4][%csl Bd4]} 1. d4 d5 2. c4 *\n\n[Event "S: Dos"]\n[Orientation "white"]\n\n{[%cal Gc2c4]} 1. c4 c5 *'
    go('?imp=1&text='+quote(T));w=marks();ok('-' not in w and w['^w:d4 d5 c4']==OLD['-'] and w['^w:c4 c5']['a']==[['c2','c4','g']],'import: each line its own, the shared one gone '+json.dumps(w))
    reset();ok(n()==0,'bare after importing');load('c4 c5');start();ok(n()==1,'the imported line shows its own')
    go('?imp=1&text='+quote(T));ok(marks()==w,'imported again: same')
    ok(not er,'no errors '+str(er));b.close()
print('FAILS',F)
