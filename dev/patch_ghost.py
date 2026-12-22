# finished games never come back as running (this device, other devices). python patch_ghost.py <repo>
import sys,io,os
def patch(f,R):
    p=os.path.join(sys.argv[1],f);s=io.open(p,encoding='utf-8',newline='').read()
    nl='\r\n' in s;s=s.replace('\r\n','\n')
    for a,b in R:
        assert s.count(a)==1,(f,s.count(a),a[:90]);s=s.replace(a,b)
    io.open(p,'w',encoding='utf-8',newline='').write(s.replace('\n','\r\n') if nl else s)
patch('index.html',[
("const BK_SKIP=new Set(['ot.liFr',","const BK_SKIP=new Set(['ot.lvEnd','ot.liFr',"),
("function botKept(){try{const r=JSON.parse(localStorage.getItem('ot.botG')||'null');return r&&","""/* games that ended, so an old copy of one (another device, a write that did not arrive) never comes back as running: the last ids, kept here
   and sent along in ot.live, and also the game history, which goes to every device */
function lvEnded(){try{const a=JSON.parse(localStorage.getItem('ot.lvEnd')||'[]');return Array.isArray(a)?a:[];}catch(e){return [];}}
function lvEndAdd(ids){const a=lvEnded(),n=[...new Set(ids)].filter(x=>typeof x==='string'&&x&&!a.includes(x));if(n.length)try{localStorage.setItem('ot.lvEnd',JSON.stringify(a.concat(n).slice(-30)));}catch(e){}}
function lvGone(id){return !!id&&(lvEnded().includes(id)||gmAll().some(x=>typeof x.id==='string'&&(x.id==='b:'+id||x.id.startsWith('d:'+id+':'))));}
function botKept(){try{const r=JSON.parse(localStorage.getItem('ot.botG')||'null');if(r&&lvGone(r.id)){localStorage.removeItem('ot.botG');return null;}return r&&"""),
("since:Date.now(),ready:false,quiet:false};","since:Date.now(),ready:false,quiet:false,touch:false};\n  for(const t of ['pointerdown','keydown'])addEventListener(t,()=>{LV.touch=true;},true);"),
("function lvSend(){clearTimeout(LV.t);LV.t=0;if(!LV.next)return;const r=LV.next();LV.next=null;if(r)window.ACC?.liveSet?.(JSON.stringify({...r,dev:","/* nothing is written before the cloud was read (it may say that the game ended) */\n  function lvSend(){clearTimeout(LV.t);LV.t=0;if(!LV.next||!LV.ready)return;const r=LV.next();LV.next=null;if(r)window.ACC?.liveSet?.(JSON.stringify({...r,done:lvEnded(),dev:"),
("function lvEnd(id){if(LV.quiet||!id)return;","function lvEnd(id){if(LV.quiet||!id)return;lvEndAdd([id]);"),
("e.lastChild.onclick=()=>lvEnter(LV.rec);","e.lastChild.onclick=()=>lvAsk(true);"),
("  function lvEnter(r){","""  /* the copy here may be old (the app was asleep): ask the server first. tap: without an answer, open it anyway */
  async function lvAsk(tap){const k=LV.rec;if(!k)return;const r=await window.ACC?.liveGet?.();if(!LV.rec||LV.rec.id!==k.id)return;
    if(r&&(r.id!==k.id||!r.k)){if(r.id===k.id)lvEndAdd([k.id]);LV.rec=null;lvPill();return;}
    if(tap||r&&!document.hidden&&!LV.touch&&!lvBusy())lvEnter(LV.rec);}
  function lvEnter(r){"""),
("const r=e.detail,first=!LV.ready,mine=lvId();LV.ready=true;P2.hold=0;","""let r=e.detail,mine=lvId(),fix=false;const first=!LV.ready;LV.ready=true;P2.hold=0;if(first){LV.next=null;clearTimeout(LV.t);LV.t=0;}
    if(r){if(Array.isArray(r.done))lvEndAdd(r.done);if(!r.k)lvEndAdd([r.id]);else if(lvGone(r.id)){r={...r,k:''};fix=true;}}
    if(mine&&mine!==(r&&r.id)&&lvGone(mine)){lvDrop();mine=null;}
    if(fix&&(!mine||mine===r.id))lvEnd(r.id);/* the cloud still had it as running */"""),
("Date.now()-LV.since<25000&&!lvBusy())","Date.now()-LV.since<25000&&!LV.touch&&!lvBusy())"),
("return;}LV.since=Date.now();\n    /* a moment for the newest copy to arrive */\n    if(LV.rec)setTimeout(()=>{if(LV.rec&&!document.hidden&&!lvBusy())lvEnter(LV.rec);},1200);});","return;}LV.since=Date.now();LV.touch=false;if(LV.rec)lvAsk();});"),
("try{r=JSON.parse(localStorage.getItem('ot.p2g')||'null');}catch(e){}\n    if(q&&","try{r=JSON.parse(localStorage.getItem('ot.p2g')||'null');if(r&&r.set&&lvGone(r.set.id)){localStorage.removeItem('ot.p2g');r=null;}}catch(e){}\n    if(q&&"),
("if(G.bot){const pic=prGet().pic||'';gmSave(","if(G.bot){const pic=prGet().pic||'';if(gmAll().some(x=>x.id==='b:'+G.id))return;gmSave("),
])
patch('account.js',[
("const SKIP=new Set([","const SKIP=new Set(['ot.lvEnd',"),
("/* the Lichess login, shared by your devices","/* what the server has now; undefined when it cannot say */\nasync function liveGet(){\n  if(!ready||!db||!googleOn())return;\n  try{return await Promise.race([fb.getDocFromServer(fb.doc(col(user.uid),'ot.live')).then(s=>parse(s.data()?.v)),new Promise(r=>setTimeout(r,5000))]);}catch(e){}\n}\n/* the Lichess login, shared by your devices"),
("const firstSnap=!gameSeen;gameSeen=true;if(firstSnap)game=null;","if(!gameSeen&&!snap.metadata?.fromCache){gameSeen=true;game=null;}"),
("  liveSet,\n","  liveSet,\n  liveGet,\n"),
])
