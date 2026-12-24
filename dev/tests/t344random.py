# Random use: taps, moves, Back, keys and reloads from inside a part of the app; no errors, no undefined/NaN on screen, nothing off the screen. Nothing outside localhost is reached.
# python t344random.py <port> <seed> phone|small|land|pc es|en <steps> [bot|rev|my|free|tree|drill]
# monkey.py <port> <seed> <phone|pc> <es|en> <steps>
import sys,random,re,collections
from playwright.sync_api import sync_playwright
port,seed,m,lang,N=sys.argv[1],int(sys.argv[2]),sys.argv[3],sys.argv[4],int(sys.argv[5]);START=sys.argv[6] if len(sys.argv)>6 else '';R=random.Random(seed)
FIND=r"""()=>{const out=[],bad=/google|gmail|copia de seguridad|backup|restaurar|restore|descargar|download|compart|share|iniciar ses|sign in|connect|conecta/i;
for(const e of document.querySelectorAll('button,[role=button],[role=tab],[role=switch],a,select,input,textarea,summary,label,[data-action],[data-tab],.row,.mv,li')){
 const r=e.getBoundingClientRect();if(r.width<6||r.height<6)continue;const x=r.x+r.width/2,y=r.y+r.height/2;if(x<0||y<0||x>=innerWidth||y>=innerHeight)continue;
 const h=document.elementFromPoint(x,y);if(!h||!(e===h||e.contains(h)))continue;if(e.disabled||e.classList.contains('sq')||e.classList.contains('pc')||e.type==='file'||e.closest('[target=_blank]'))continue;
 const t=(e.getAttribute('aria-label')||e.innerText||e.placeholder||e.id||'').trim().slice(0,40);if(bad.test(t+' '+(e.id||'')))continue;
 out.push({x,y,t,k:e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(e.className&&typeof e.className==='string'?'.'+e.className.split(' ')[0]:''),i:e.tagName==='INPUT'&&/text|search|number|^$/.test(e.type)||e.tagName==='TEXTAREA',r:e.type==='range',s:e.tagName==='SELECT',nav:!!e.closest('#appNav')});}
return out.slice(0,140)}"""
BOARD=r"""()=>{for(const q of ['#pzBoard','#onBoard','#trBoard','#board']){const b=document.querySelector(q);if(!b||!b.offsetParent)continue;const c=b.querySelector('[data-s=e4]');if(!c)continue;const r=c.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);if(!h||!b.contains(h))continue;
 const g={};b.querySelectorAll('[data-s]').forEach(s=>{const r=s.getBoundingClientRect(),p=s.querySelector('.pc');g[s.dataset.s]={x:r.x+r.width/2,y:r.y+r.height/2,p:p?p.className:'',c:s.className}});
 const hint=[...b.querySelectorAll('.sq.dot,.sq.cap')].map(e=>e.closest('[data-s]')?.dataset.s).filter(Boolean);return {q,g,hint};}return null}"""
CHK=r"""()=>{const o=[],w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const e=n.parentElement;if(!e||/SCRIPT|STYLE/.test(e.tagName)||!e.offsetParent)continue;if(/\bundefined\b|\bNaN\b|\[object |\bnull\b|\bInfinity\b/.test(n.data))o.push('TEXT '+e.tagName+'#'+e.id+'.'+e.className+' '+n.data.trim().slice(0,90));}
 if(document.documentElement.scrollWidth>innerWidth+2)o.push('WIDE '+document.documentElement.scrollWidth+'>'+innerWidth);
 for(const q of ['#board','#pzBoard','#onBoard']){const b=document.querySelector(q);if(b&&b.offsetParent&&b.querySelector('[data-s]')){const k=b.querySelectorAll('.pc').length;const wk=[...b.querySelectorAll('.pc')].filter(x=>/wK/.test(x.className)).length;if(k&&wk>1)o.push('KINGS '+q+' '+wk);}}
 for(const e of document.querySelectorAll('button,select,input')){if(!e.offsetParent)continue;const r=e.getBoundingClientRect();if(r.width<4||r.bottom<0||r.top>innerHeight)continue;if((r.right>innerWidth+3||r.left<-3)&&!e.closest('#trView,#treeOv,#landing')){let p=e.parentElement,sc=0;while(p){const s=getComputedStyle(p);if(/auto|scroll|hidden/.test(s.overflowX)&&p.scrollWidth>p.clientWidth+1&&p!==document.body){sc=1;break;}p=p.parentElement;}if(!sc)o.push('OFF '+e.id+'.'+e.className+' '+(e.innerText||'').slice(0,20)+' '+Math.round(r.left)+'-'+Math.round(r.right));}
  if(e.tagName==='BUTTON'&&e.scrollWidth>e.clientWidth+3&&e.clientWidth>0&&(e.innerText||'').trim()&&getComputedStyle(e).textOverflow!=='ellipsis')o.push('CUT '+e.id+'.'+e.className+' "'+(e.innerText||'').slice(0,30)+'" '+e.scrollWidth+'>'+e.clientWidth);}
 return o}"""
cov=collections.Counter();moves=0;found=collections.OrderedDict();log=collections.deque(maxlen=14)
def rep(x):
    k=re.sub(r'\d+','#',x)[:160]
    if k not in found:found[k]=1;print('FAIL',x[:400].replace('\n',' | '),'\n     after:',' > '.join(log),flush=True)
with sync_playwright() as pw:
    b=pw.chromium.launch();c=b.new_context(**({'viewport':{'width':1366,'height':768}} if m=='pc' else (pw.devices['Pixel 5'] if m=='phone' else pw.devices['Pixel 5 landscape'] if m=='land' else {**pw.devices['Pixel 5'],'viewport':{'width':360,'height':640}})),service_workers='block');c.set_default_timeout(8000)
    c.route(re.compile(r'^https?://(?!localhost)'),lambda r:r.abort())
    c.add_init_script("if(!localStorage.getItem('ot.lang'))localStorage.setItem('ot.lang','%s');"%lang+open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'t344seed.js'),encoding='utf-8').read())
    p=c.new_page();p.on('pageerror',lambda e:'Access is denied' in str(e) or rep('ERR '+str(e)+' '+(e.stack or '')[:300]));p.on('dialog',lambda d:(rep('DIALOG '+d.message),d.dismiss()));p.on('download',lambda d:None)
    c.on('page',lambda q:q.close() if q!=p else None)
    def home():
        p.goto(f'http://localhost:{port}/',timeout=60000);p.wait_for_timeout(1500);p.evaluate("()=>{const l=document.querySelector('#landing');if(l&&l.open)document.querySelector('#landBoard').click()}");p.wait_for_timeout(2200);start()
    def nav(q):p.evaluate("q=>document.querySelector('#appNav [data-tab='+q+']').click()",q);p.wait_for_timeout(600)
    def click(*names):
        for z in names:
            try:p.get_by_text(re.compile(z)).locator('visible=true').first.click(timeout=4000);p.wait_for_timeout(700)
            except Exception as ex:print('  start: no',z,flush=True)
    def start():
        try:
            if START=='bot':nav('play');click('Contra el ordenador|Jugar contra|Play the computer|omputer|rdenador','^(Jugar|Play|Empezar|Start)')
            elif START=='rev':nav('profile');click('^(Partidas|Games)');p.locator('.gmR,[data-g],.gmRow').locator('visible=true').first.click(timeout=4000)
            elif START=='my':nav('learn');p.locator('[data-action=mine]').click(timeout=4000)
            elif START=='free':nav('learn');click('Práctica libre|Free practice','Empezar práctica|Start practice')
            elif START=='tree':nav('tree');p.locator('#tpList button,.tpC').locator('visible=true').first.click(timeout=4000)
            elif START=='drill':nav('home');p.locator('#bDrill').click();p.wait_for_timeout(300);click('^(Todas|All|Empezar|Start)')
        except Exception as ex:print('  start failed',START,str(ex)[:150],flush=True)
        p.wait_for_timeout(700)
    home();n=0
    while n<N:
        n+=1
        try:
            x=R.random()
            if 'localhost' not in p.url:log.append('LEFT');home();continue
            if x<.45:
                bd=p.evaluate(BOARD)
                if bd:
                    sq=list(bd['g'])
                    own=[s for s in sq if bd['g'][s]['p']]
                    def tap(s):
                        g=bd['g'][s];(p.mouse.click if m=='pc' else p.touchscreen.tap)(g['x'],g['y'])
                    if own:
                        z=None
                        own=[s for s in own if ' mv' in bd['g'][s].get('c','')] or own
                        for _ in range(5):
                            a=R.choice(own);tap(a);p.wait_for_timeout(50);h=p.evaluate(BOARD)
                            if h and h['q']==bd['q'] and h['hint']:z=R.choice(h['hint']);break
                        if not z:z=R.choice(sq)
                        tap(z);log.append(bd['q']+' '+a+z);p.wait_for_timeout(120);moves+=1;continue
            if x<.52:p.keyboard.press(R.choice(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Escape','Escape','Enter',' ']));log.append('key')
            elif x<.58:p.evaluate("()=>history.back()");log.append('BACK')
            elif x<.60:log.append('RELOAD');home()
            elif x<.62:
                p.mouse.move(400 if m=='pc' else 200,500);p.mouse.wheel(0,R.choice([-600,600]));log.append('scroll')
            else:
                E=p.evaluate(FIND)
                if not E:
                    log.append('NOTHING');p.wait_for_timeout(1500)
                    if not p.evaluate(FIND):rep('STUCK nothing can be pressed');home()
                    continue
                E2=[e for e in E if not e['nav']] or E;e=R.choice(E2 if R.random()<.85 else E)
                cov[e['k'][:34]+'|'+re.sub(r'\d+','#',e['t'])[:22]]+=1;log.append((e['k']+'"'+e['t'].replace('\n',' ')+'"')[:60])
                (p.mouse.click if m=='pc' else p.touchscreen.tap)(e['x'],e['y'])
                if e['i']:p.keyboard.type(R.choice(['e4 e5 Nf3','hola','12','<b>x','  ','1. d4 d5 2. c4']),delay=5)
            p.wait_for_timeout(R.choice([60,150,400,1200]))
            for z in p.evaluate(CHK):rep(z)
        except Exception as ex:
            s=str(ex).split('\n')[0]
            if 'context was destroyed' in s or 'navigation' in s.lower():p.wait_for_timeout(1200);continue
            rep('EXC '+s);
            if 'crashed' in s or 'closed' in s:break
            try:home()
            except Exception as e2:rep('EXC home '+str(e2)[:120]);break
    print('DONE moves',moves,START,seed,m,lang,n,'found',len(found));print('COV',len(cov),'; '.join(k.replace(chr(10),' ')+' '+str(v) for k,v in cov.most_common()));b.close()
