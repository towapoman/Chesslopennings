# Lichess studies and PGN files, imported and compared with the original (offline: saved copies in dev/tests/studies).
# <id>.pgn = what Lichess gives; <id>.json = what is in it, read with another program (python-chess): lines, side, start, notes, arrows.
# python t331import.py <port> [Chesslopennings|Chesslopennings-test] [phone|pc]   (serve the folder that has the app's folder). Expect FAILS 0.
# Not in the repo: a real study with downloads off (its author did not want copies); that case is made here from one that allows them.
import sys,re,json,os,time
from playwright.sync_api import sync_playwright
port=sys.argv[1];app=sys.argv[2] if len(sys.argv)>2 else 'Chesslopennings';ph=len(sys.argv)>3 and sys.argv[3]=='phone'
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'studies');F=0
def rd(n):return open(os.path.join(D,n),encoding='utf8',newline='').read()
def ok(v,m):
    global F;print(('ok   ' if v else 'FAIL ')+m,flush=True);F+=0 if v else 1
norm=lambda s:re.sub(r'\s+',' ',re.sub(r'\[%[^\]]*\]',' ',s)).strip()
rows=lambda s:[x.strip() for x in re.sub(r'\[%[^\]]*\]','',s).split('\n') if x.strip()]
def compare(T,st):
    E=[];have={l['side']+'|'+' '.join(l['moves']) for l in st['lines']};want=set();N,M=st['notes'],st['marks']
    for c in T:
        at='@'+'_'.join(c['fen'].split()) if c['fen'] else ''
        if not c['leaves'] and at:want.add(c['side']+'|'+at)
        for l in c['leaves']:
            want.add(c['side']+'|'+l)
            if c['side']+'|'+l not in have:E.append(('line',c['name'],l[-80:]))
        for k,t in c['notes']:
            if k!='START' and any(r not in N.get(k,'') and norm(r) not in norm(N.get(k,'')) for r in rows(t)):E.append(('note',c['name'],k,norm(t)[:80]))
            elif len(rows(t))>len(rows(N.get(k,''))):E.append(('rows of a note',c['name'],k))
        for t in c['start']:
            ks=['^'+c['side']+':'+l for l in c['leaves']] if c['leaves'] and not at else [' '.join(c['fen'].split()[:4])] if at else [k for k in N if norm(t) in norm(N[k])][:1] or ['?']
            for k in ks:
                if norm(t) not in norm(N.get(k,'')):E.append(('start note',c['name'],norm(t)[:80]))
        C=dict(G='g',R='r',B='b')
        for k,a,s in c['marks']:
            v=M.get(k if k!='-' or not c['leaves'] else min(('^'+c['side']+':'+l for l in c['leaves']),key=lambda q:len(str(M.get(q,'')))),{'a':[],'s':[]})  # at the start they belong to each line
            for x in a:
                if [x[1:3],x[3:]] not in [y[:2] for y in v['a']]:E.append(('arrow',c['name'],x))
            for x in s:
                if x[1:] not in [y[0] for y in v['s']]:E.append(('square',c['name'],x))
    return E+[('extra line',x[-80:]) for x in have-want]
STATE="""()=>{const g=k=>JSON.parse(localStorage.getItem(k)||'null');return {lines:g('ot.lines.v1')||[],notes:g('ot.notes')||{},marks:g('ot.marks')||{},games:g('ot.games')||[],msg:document.querySelector('#bnote').innerText,card:document.querySelector('#bkCard')?.innerText||'',gm:document.querySelector('#gmMsg').innerText}}"""
CORS={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Authorization'}
with sync_playwright() as pw:
    b=pw.chromium.launch()
    def page(serve=None,ls={}):
        c=b.new_context(**({'viewport':{'width':393,'height':851},'is_mobile':True,'has_touch':True} if ph else {'viewport':{'width':1366,'height':768}}))
        c.add_init_script('window.__LIWAIT=5;for(const [k,v] of Object.entries(%s))if(localStorage.getItem(k)===null)localStorage.setItem(k,v);'%json.dumps({('tst.' if app.endswith('-test') else '')+k:v for k,v in ls.items()}))
        p=c.new_page();p.hits=[];p.busy=0;p.most=0;p.errs=[];p.on('pageerror',lambda e:p.errs.append(str(e)))
        def rt(r):
            u=r.request.url
            if u.startswith('http://localhost'):return r.continue_()
            x=serve and serve(u,r.request)
            if not x:return r.abort()
            p.hits.append(u)
            if x=='down':return r.abort()
            r.fulfill(status=x[0],body=x[1],headers={**CORS,'Content-Type':'application/json' if 'workers.dev' in u else 'application/x-chess-pgn; charset=utf-8'})
        c.route('**/*',rt);p.goto(f'http://localhost:{port}/{app}/');p.wait_for_function('window.APP_OK');p.wait_for_timeout(600);return p
    def imp(p,t):
        p.evaluate("t=>{document.querySelector('#bkCard')?.remove();document.querySelector('#bnote').innerHTML='';document.querySelector('#impTxt').value=t;document.querySelector('#impGo').click()}",t)
        p.wait_for_function("()=>{const t=document.querySelector('#bnote').innerText;return document.querySelector('#bkCard')||t&&!/^(Loading|Importing|Lichess asks)/.test(t)}",timeout=120000);return p.evaluate(STATE)
    ids=sorted(f[:-4] for f in os.listdir(D) if re.fullmatch(r'\w{8}\.pgn',f))
    # 1. real studies by link, and as a downloaded file
    for i in ids:
        T=json.loads(rd(i+'.json'))
        if i=='vIEKP8t3':T=[c for c in T if c['name']!='Formation of Pieces']   # a board without a black king
        for way in ('link','file'):
            p=page(lambda u,q:(200,rd(i+'.pgn')) if f'/api/study/{i}.pgn?orientation=true' in u else None)
            if way=='link':s=imp(p,'https://lichess.org/study/'+i)
            else:
                p.set_input_files('#restoreF',os.path.join(D,i+'.pgn'));p.wait_for_function("()=>/Imported/.test(document.querySelector('#bnote').innerText)",timeout=60000);s=p.evaluate(STATE)
            E=compare(T,s);ok(not E and not p.errs and s['lines'],f'{i} by {way}: {len(T)} chapters, {len(s["lines"])} lines, {len(s["notes"])} notes {E[:4]} {p.errs}')
            if i=='vIEKP8t3':ok("board that chess rules don't allow" in s['msg'],'the impossible board is said')
            if i=='4JQtS6iu' and way=='link':ok('without moves' not in s['msg'],'a text that names 1.e4 stays a text')
            p.context.close()
    # 2. downloads off: 403 for the whole study, each chapter apart
    i='KjivNw7F';G=[x.strip()+'\n' for x in re.split(r'(?=\[Event ")',rd(i+'.pgn')) if x.strip()];T=json.loads(rd(i+'.json'));ch=[{'id':'chap%04d'%n,'name':c['name']} for n,c in enumerate(T)]
    n429={'n':0};bad=set();dead=set()
    def off(u,q):
        if u.endswith('.workers.dev/'+i):return 200,json.dumps({'ch':ch})
        m=re.search(rf'/api/study/{i}/chap(\d+)\.pgn\?orientation=true',u)
        if m:
            k=int(m[1])
            if k in dead:return 'down'
            if k in bad:return 404,''
            if k==3 and n429['n']>0:n429['n']-=1;return 429,''
            return 200,G[k]
        if f'/api/study/{i}.pgn' in u:return 403,''
    p=page(off);s=imp(p,f'https://lichess.org/study/{i}');E=compare(T,s);cs=[u for u in p.hits if '/chap' in u]
    ok(not E and len(cs)==len(T),f'downloads off: one link brings all {len(T)} chapters {E[:3]}');base=s
    s2=imp(p,f'https://lichess.org/study/{i}');ok(s2['lines']==s['lines'] and s2['notes']==s['notes'] and s2['marks']==s['marks'] and 'already had' in s2['msg'],'the same link again changes nothing');p.context.close()
    n429['n']=2;p=page(off);s=imp(p,f'https://lichess.org/study/{i}');ok(not compare(T,s) and not s['card'] and sum('chap0003' in u for u in p.hits)==3,'Lichess says wait twice: it waits and gets everything');p.context.close()
    bad={5,9};dead={12};bad and None
    p=page(off);s=imp(p,f'https://lichess.org/study/{i}');gone=[T[k]['name'] for k in (5,9,12,13,14,15)]
    ok(all(g in s['card'] for g in gone) and '6 chapters are missing' in s['card'] and not compare([c for k,c in enumerate(T) if k not in (5,9,12,13,14,15)],s),'some fail: the rest comes in, and their names are said (after the connection drops it stops asking)')
    ok(p.evaluate("()=>{const r=document.querySelector('#bkCard').getBoundingClientRect();return r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth}"),'the card fits');bad=set();dead=set()
    s=imp(p,f'https://lichess.org/study/{i}');ok(not compare(T,s),'pasting it again completes it');p.context.close()
    n429['n']=99;p=page(off);s=imp(p,f'https://lichess.org/study/{i}');ok('chap0004' not in ' '.join(p.hits) and '13 chapters are missing' in s['card'],'Lichess keeps saying wait: it stops asking and says what is missing');n429['n']=0;p.context.close()
    p=page(lambda u,q:(403,''));s=imp(p,'https://lichess.org/study/privat01');ok('This study is private' in s['msg'] and not s['lines'],'a private study stays closed');p.context.close()
    p=page(lambda u,q:(502,'') if 'workers.dev' in u else (403,''));s=imp(p,'https://lichess.org/study/privat01');ok('list of chapters did not load' in s['msg'],'the list fails: said, with what to do');p.context.close()
    # 3. what you had is not touched
    old=json.dumps([{'id':'mine','name':'Mine','side':'w','moves':'d4 d5 Bf4'.split(),'created':1,'fav':7}]);fl=lambda s:re.sub(r'\s+',' ',s)
    on=dict((k,fl(v)) for k,v in base['notes'].items());k0=next(iter(on));on[k0]='My own words. '+on[k0]
    p=page(off,{'ot.lines.v1':old,'ot.notes':json.dumps(on)});s=imp(p,f'https://lichess.org/study/{i}')
    ok({k:v for k,v in s['lines'][0].items() if k!='unsynced'}==json.loads(old)[0] and s['notes']==on and not compare([{**c,'notes':[],'start':[]} for c in T],s),'lines and notes from an earlier import stay exactly the same, none twice '+str([(k,s['notes'].get(k,'')[:200],on.get(k,'')[:200]) for k in {**on,**s['notes']} if s['notes'].get(k)!=on.get(k)][:2])+str(s['lines'][0]));p.context.close()
    # 4. odd names, comments with | and [ ], other rules, a move that cannot be played
    X=lambda h,m:'[Event "S: x"]\n[StudyName "S"]\n'+h+'\n\n'+m+' *\n\n\n'
    P=X('[Variant "Standard"]\n[ChapterName "The \\"Best\\" [new] | line"]\n[Orientation "black"]','{ Read this | first } 1. e4 { Castle ♔ 0-0 “soon”\n\n[Look] } { [%cal Ge7e5] } 1... e5 $13 2. Nf3 $146 (2. f4 { side }) 2... Nc6')+X('[Variant "Crazyhouse"]\n[ChapterName "Zh"]\n[Orientation "white"]','1. e4 d5 2. exd5 Qxd5 3. P@e4')+X('[Variant "From Position"]\n[FEN "4k3/8/8/8/8/8/4P3/4K3 w - - 0 1"]\n[SetUp "1"]\n[ChapterName "He said \\"go\\""]\n[Orientation "black"]','1. e4 Kd7')+X('[Variant "Standard"]\n[ChapterName "Pass"]\n[Orientation "white"]','1. c4 e5 2. Nc9 Nc6')
    p=page();s=imp(p,P);L={l['side']+':'+' '.join(l['moves']):l['name'] for l in s['lines']}
    ok('b:e4 e5 Nf3 Nc6' in L and 'b:e4 e5 f4' in L and s['notes'].get('^b:e4 e5 Nf3 Nc6')=='Read this | first' and s['notes'].get('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq -')=='Castle ♔ 0-0 “soon”\n\n[Look]' and s['marks'].get('e4'),'comments as they were written '+json.dumps(s['notes'],ensure_ascii=False)[:300])
    ok(L.get('b:@4k3/8/8/8/8/8/4P3/4K3_w_-_-_0_1 e4 Kd7')=='He said "go"','a name with quotes')
    ok('w:c4 e5' in L and "move that can't be played" in s['msg'] and 'other kinds of chess' in s['msg'] and not any('d5 exd5' in k for k in L) and len(L)==4,'other rules and a move that cannot be played are said: '+s['msg'].replace('\n',' '));p.context.close()
    # 5. games downloaded from Lichess (computer analysis, clocks, side lines; three normal and one atomic)
    g=rd('games.pgn');one=re.split(r'(?=\[Event ")',g)[1]
    p=page();s=imp(p,g);ok(len(s['games'])==3 and not s['lines'] and all(x.get('site')=='Lichess' and len(x['san'])>10 and x['w'] and x.get('clk') for x in s['games']) and '3 games imported' in s['msg'] and 'left out' in s['msg'],'a file of games goes to Games: '+s['msg'].replace('\n',' '));p.context.close()
    p=page();s=imp(p,one);ok(len(s['games'])==1 and not s['lines'],'one analysed game goes to Games');p.context.close()
    def box(p,t):
        p.evaluate("t=>{document.querySelector('#gmOv').hidden=false;document.querySelector('#gmTx').value=t;document.querySelector('#gmImp').click()}",t);p.wait_for_function("()=>document.querySelector('#gmOv').hidden||!/^(Importing|)$/.test(document.querySelector('#gmMsg').innerText)",timeout=60000);p.wait_for_timeout(300);return p.evaluate(STATE)
    p=page();s=box(p,g);ok(len(s['games'])==3 and '3 games imported' in s['gm'],'Profile > Games > Import: the same file '+s['gm'].replace('\n',' '));s=box(p,rd('4JQtS6iu.pgn'));ok(len(s['games'])==3 and not compare(json.loads(rd('4JQtS6iu.json')),s),'and a study there goes to the lines');p.context.close()
    p=page();s=box(p,'1. e4 e5 2. Nf3');ok(len(s['games'])==1 and s['games'][0]['san']==['e4','e5','Nf3'],'plain moves there are still a game');p.context.close()
    fg=one.replace('[Variant "Standard"]','[Variant "From Position"]\n[FEN "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPP1/RNBQKBNR w KQkq - 0 1"]\n[SetUp "1"]');fg=re.sub(r'\n\n1\. .*','\n\n1. Rxh7 Rxh7 1-0\n',fg,flags=re.S)
    p=page();s=imp(p,one+'\n\n'+fg);ok(len(s['games'])==1 and len(s['lines'])==1 and s['lines'][0]['moves'][1:]==['Rxh7','Rxh7'] and s['games'][0]['w']=='GregorOnYT' and s['games'][0]['site']=='Lichess','a game from a set-up position beside a normal one: '+s['msg'].replace('\n',' '));p.context.close()
    b.close()
print(app,'phone' if ph else 'pc','FAILS',F);sys.exit(1 if F else 0)
