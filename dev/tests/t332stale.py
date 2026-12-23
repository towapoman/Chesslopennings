# No account needed (it is faked): a daily game with a friend moved on another device at the same time, restoring drills and a damaged rating,
# and the engine's memory near the 50-move draw. python t332stale.py <port>   Expect FAILS 0.
import sys,json,re,os,tempfile
from playwright.sync_api import sync_playwright
port=sys.argv[1];F=0;errs=[]
def ok(v,m):
    global F
    print('ok  ' if v else 'FAIL',m,flush=True)
    if not v:F+=1
J=json.dumps
with sync_playwright() as pw:
    b=pw.chromium.launch()
    def page(st={}):
        c=b.new_context(viewport={'width':1366,'height':768},service_workers='block');c.route('https://www.gstatic.com/**',lambda r:r.abort());c.route('https://lichess.org/**',lambda r:r.fulfill(json={}));c.route('https://explorer.lichess.ovh/**',lambda r:r.fulfill(json={'moves':[]}))
        c.add_init_script("if(!localStorage.getItem('ot.lang')){for(const [k,v] of Object.entries(%s))localStorage.setItem(k,v);}"%J({'ot.lang':'en','ot.prof':J({'name':'Me','t':1}),'ot.cfmD':'0',**st}))
        p=c.new_page();p.on('pageerror',lambda e:errs.append(str(e)));p.goto(f'http://localhost:{port}/');p.wait_for_timeout(2000);return p
    # --- the daily board
    p=page();p.evaluate("""()=>{window.__row=m=>({id:'abcdefghABCDEFGH',w:'me',b:'you',wf:'AAAAAA',bf:'BBBBBB',wn:'Me',bn:'You',by:'me',days:3,st:'on',win:'',d:'',m,t:Date.now()});
      Object.assign(window.ACC,{google:()=>true,uid:()=>'me',dailyWatch:f=>{window.__cb=f;},dailySeen:async()=>{},pushDevices:async()=>[],dailyDo:(id,fn)=>new Promise((yes,no)=>{window.__no=()=>no(new Error('stale'));window.__yes=()=>{const x=window.__row([]);yes({...x,...fn(x)});};})});
      dispatchEvent(new Event('ot-acc'));window.__cb([__row([])]);const l=document.querySelector('#landing');if(l.open)l.close();document.querySelector('#bOnline').click();}""")
    p.wait_for_timeout(500);p.click('#onSide .dRow button');p.wait_for_timeout(500)
    at=lambda s:p.evaluate("s=>!!document.querySelector(`#onBoard [data-s=\"${s}\"] .pc`)",s)
    mv=lambda x,y:(p.click(f'#onBoard [data-s="{x}"]'),p.wait_for_timeout(150),p.click(f'#onBoard [data-s="{y}"]'),p.wait_for_timeout(300))
    mv('d2','d4');ok(at('d4'),'my move is on the board while it is sent')
    p.evaluate("()=>{__cb([__row(['e2e4'])]);__no();}");p.wait_for_timeout(500);ok(at('e4') and not at('d4') and at('d2'),'the other device was first: its move is shown, not the old position')
    p.evaluate("()=>__cb([__row([])])");p.wait_for_timeout(300);mv('d2','d4');p.evaluate("()=>{__cb([__row(['d2d4','d7d5'])]);__yes();}");p.wait_for_timeout(500);ok(at('d4') and at('d5'),'the friend answered while mine was being confirmed: the answer is shown')
    # --- backup: drills find their lines, also where the line exists under another id
    L=lambda i:{'id':i,'name':'Ruy Lopez','side':'w','moves':['e4','e5','Nf3'],'created':5};K={'ot.lines.v1':J([L('Lold')]),'ot.drillSets':J([{'id':'s1','t':3000,'ids':['Lold']}]),'ot.drills':J([{'id':'d1','t':3000,'nm':'Ruy Lopez','f':'Ruy Lopez','s':'w','len':3,'m':0,'h':0,'e':[],'lid':'Lold','r':'s1'}])}
    a=page({**K,'ot.pzR':'1820','ot.pzN':'100'})
    with a.expect_download() as dl:a.evaluate("()=>document.querySelector('#bBackup').click()")
    f=os.path.join(tempfile.gettempdir(),'t332.json');dl.value.save_as(f);get=lambda q,k:q.evaluate("k=>localStorage.getItem(k)",k)
    for name,st in (('an empty device',{}),('a device with the line under another id',{'ot.lines.v1':J([L('Lnew')])}),('a device where that id is another line',{'ot.lines.v1':J([{**L('Lold'),'moves':['d4','d5']}])})):
        n=page(st);n.set_input_files('#restoreF',f);n.wait_for_timeout(4500);ls={x['id']:x for x in json.loads(get(n,'ot.lines.v1'))};s=json.loads(get(n,'ot.drillSets'))[0]['ids'];d=json.loads(get(n,'ot.drills'))[0]['lid']
        ok(len(s)==1 and s[0] in ls and ls[s[0]]['moves']==['e4','e5','Nf3'] and d==s[0],'restored on '+name+': the drill points to its line '+str(s));ok(get(n,'ot.pzR')=='1820','rating brought back')
    B=json.load(open(f,encoding='utf-8'));g=os.path.join(tempfile.gettempdir(),'t332b.json')
    for r,q in (('?','101'),('NaN','101'),('1900','x'),('99999','101')):
        B['ls']['ot.pzR']=r;B['ls']['ot.pzN']=q;json.dump(B,open(g,'w',encoding='utf-8'));n=page({'ot.pzR':'1820','ot.pzN':'100'});n.set_input_files('#restoreF',g);n.wait_for_timeout(4000);ok((get(n,'ot.pzR'),get(n,'ot.pzN'))==('1820','100'),f'damaged rating {r}/{q}: mine stays')
    # --- engine memory
    src=p.evaluate("async()=>(await (await fetch('index.html')).text()).match(/const engKey=.*/)[0]");k=p.evaluate("s=>{const f=new Function(s+';return engKey')();return ['0 1','3 9','99 51'].map(x=>f('7k/8/8/8/8/8/R7/K7 w - - '+x));}",src);ok(k[0]==k[1]!=k[2],'engine memory: a position near the 50-move draw is its own '+str(k))
    ok(not errs,'no errors '+str(errs[:3]));print('FAILS',F);b.close()
