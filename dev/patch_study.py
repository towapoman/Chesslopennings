# A Lichess study is one card in Trees, with Lichess's mark. python patch_study.py <index.html>
import sys
p=sys.argv[1];s=open(p,encoding='utf8',newline='').read()
cr='\r\n' in s;s=s.replace('\r\n','\n')
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]);s=s.replace(a,b)
# --- which group a line is in
r('''function family(l){
  if(base0''','''/* a line that came with a Lichess study has st:{i: the study's id, n: its name}: the whole study is one opening of its own, so its
   dozens of openings do not mix with yours. famOwn = the opening its moves are from */
const stOk=x=>x&&typeof x==='object'&&typeof x.i==='string'&&/^\\w{1,12}$/.test(x.i)&&typeof x.n==='string'&&x.n.trim()?{i:x.i,n:x.n.replace(/\\s+/g,' ').trim().slice(0,80)}:null;
const family=l=>l.st&&l.st.n||famOwn(l);
function famOwn(l){
  if(base0''')
r('const fo=new Map(lines.map(l=>[l.id,family(l)])),fs=new Map(),reg=[];','const own=TR.g&&TR.g.length>1&&trFams(TR.g).length===1/* inside a study: its openings */,fo=new Map(lines.map(l=>[l.id,own?famOwn(l):family(l)])),fs=new Map(),reg=[];')
# a move saved from inside a study's tree stays in the study
r('''name:name.slice(0,80),side,moves,created:Date.now()};
  if(store)''','''name:name.slice(0,80),side,moves,created:Date.now()};
  {const f=trFams(TR.g),x=f&&f.length===1&&lines.find(o=>o.side===side&&o.st&&o.st.n===f[0]);if(x)l.st={...x.st};}
  if(store)''')
# --- the card
r('''    return `<button class="tpC${sub''','''    const st=ls.some(l=>l.st),fs=st&&!sub?[...new Set(ls.map(famOwn))]:sub;
    return `<button class="tpC${sub''')
r('''<div class="tpB">${sq}</div>''','''<div class="tpB">${sq}</div>${st?'<svg class="tpLi" viewBox="-5 -5 34 34" role="img" aria-label="Lichess"><title>Lichess</title><path d="M10.457 6.161a.237.237 0 0 0-.296.165c-.8 2.785 2.819 5.579 5.214 7.428.653.504 1.216.939 1.591 1.292 1.745 1.642 2.564 2.851 2.733 3.178a.24.24 0 0 0 .275.122c.047-.013 4.726-1.3 3.934-4.574a.257.257 0 0 0-.023-.06L18.204 3.407 18.93.295a.24.24 0 0 0-.262-.293c-1.7.201-3.115.435-4.5 1.425-4.844-.323-8.718.9-11.213 3.539C.334 7.737-.246 11.515.085 14.128c.763 5.655 5.191 8.631 9.081 9.532.993.229 1.974.34 2.923.34 3.344 0 6.297-1.381 7.946-3.85a.24.24 0 0 0-.372-.3c-3.411 3.527-9.002 4.134-13.296 1.444-4.485-2.81-6.202-8.41-3.91-12.749C4.741 4.221 8.801 2.362 13.888 3.31c.056.01.115 0 .165-.029l.335-.197c.926-.546 1.961-1.157 2.873-1.279l-.694 1.993a.243.243 0 0 0 .02.202l6.082 10.192c-.193 2.028-1.706 2.506-2.226 2.611-.287-.645-.814-1.364-2.306-2.803-.422-.407-1.21-.941-2.124-1.56-2.364-1.601-5.937-4.02-5.391-5.984a.239.239 0 0 0-.165-.295z"/></svg>':\'\'}''')
r("${sub?esc(sub.join(' · ')):esc(san","${fs&&(sub||fs.length>1)?esc(fs.join(' · ')):esc(san")
r('.tpC.on:after{','.tpC{position:relative}.tpLi{position:absolute;top:6px;right:6px;width:30px;height:30px;border-radius:50%;background:#262421;fill:#fff;box-shadow:0 1px 4px #0008}.tpC.on .tpLi{display:none}\n.tpC.on:after{')
# --- export keeps the study
r("""['Orientation',side==='w'?'white':'black']];""","""['Orientation',side==='w'?'white':'black']],st=!mgOf(k)&&ls[0].st;if(st){h[1][1]='https://lichess.org/study/'+st.i;h.push(['StudyName',st.n]);}""")
r("const st=at?[at]:[];out.push(h.map","const s0=at?[at]:[];out.push(h.map")
r("(ex(st)+go(root,st,true))","(ex(s0)+go(root,s0,true))")
# --- backup
r("moves:l.moves,created:l.created})),marks","moves:l.moves,created:l.created,...(l.st?{st:l.st}:{})})),marks")
r("created:Number(x&&x.created)||Date.now()+nl};\n","created:Number(x&&x.created)||Date.now()+nl};{const st=stOk(x&&x.st);if(st)l.st=st;}\n")
# --- import
r("chunks.push({side:or?or[0].toLowerCase():null,","chunks.push({st:pgnStudy(gm.h),side:or?or[0].toLowerCase():null,")
r("||nameFor(mv)||c.name,moves:mv}));});","||nameFor(mv)||c.name,moves:mv,st:c.st}));});")
r("function parseLines(txt,why={}){","""/* the study a chapter is from, by its tags */
function pgnStudy(h){const u=[pgnTag(h,'ChapterURL'),pgnTag(h,'Site')].map(x=>x.match(/lichess\\.org\\/study\\/(\\w{8})/)).find(Boolean),cn=pgnTag(h,'ChapterName'),ev=pgnTag(h,'Event');
  return u?stOk({i:u[1],n:pgnTag(h,'StudyName')||(cn&&ev.endsWith(': '+cn)?ev.slice(0,-cn.length-2):ev.split(': ')[0])||'Lichess'}):null;}
function parseLines(txt,why={}){""")
r("  for(const x of arr){\n    const l={id:'l'","""  /* a study keeps the name it has here; one named like an opening or like another study gets a name apart */
  const ST=new Map(),used=new Set();for(const l of lines)if(l.st){if(!ST.has(l.st.i))ST.set(l.st.i,l.st);used.add(l.st.n);}
  const stOf=s=>{if(!s)return null;let v=ST.get(s.i);if(!v){if(!OPF){OPF=new Set();for(const k in names)OPF.add(names[k][1].split(':')[0].trim());if(!OPF.size)OPF=null;}
    let n=OPF&&OPF.has(s.n)?s.n+' (Lichess)':s.n,k=2;const b=n;while(used.has(n))n=`${b} (${k++})`;used.add(n);v={i:s.i,n};ST.set(s.i,v);}return {...v};};
  /* lines imported before studies were kept together (saved in a burst, never by hand) join their study when it is imported again */
  const TW=new Map(),burst=new Set();if(arr.some(x=>x.st)){const o=lines.filter(l=>l.created).sort((a,b)=>a.created-b.created);o.forEach((l,i)=>{if([o[i-1],o[i+1]].some(q=>q&&Math.abs(q.created-l.created)<500))burst.add(l);});for(const l of lines)TW.set(l.side+'|'+l.moves.join(' '),l);}
  for(const x of arr){
    const l={id:'l'""")
r("NEW.add(k);if(HAVE.has(k)){had++;continue;}}","""NEW.add(k);const st=stOf(x.st);if(HAVE.has(k)){had++;const o=st&&TW.get(k);if(o&&!o.st&&burst.has(o)){o.st=st;if(store)store.col.doc(o.id).set({...o}).catch(()=>{o.unsynced=true;saveCache();});}continue;}if(st)l.st=st;}""")
r("async function importText(raw){","let OPF=null;/* the names of the openings the app knows */\nasync function importText(raw){")

# === the study as a whole: a box with its colours, and Start study: chapter by chapter
r("leaves=[],stack=[],br={w:0,b:0};let cur=[]","leaves=[],stack=[],br={w:0,b:0},O=new Map(),put=()=>{const k=cur.join(' ');leaves.push(cur);if(!(O.get(k)<=o))O.set(k,o);};let o=0,seq=0,cur=[]")
r("stack.push({cur,prev,bad});if(prev&&!bad){cur=prev.slice();load(cur);br[","stack.push({cur,prev,bad,o});o=++seq;if(prev&&!bad){cur=prev.slice();load(cur);br[")
r("if(!bad&&cur.length)leaves.push(cur);({cur,prev,bad}=stack.pop());load(cur);","if(!bad&&cur.length)put();({cur,prev,bad,o}=stack.pop());load(cur);")
r("  if(cur.length)leaves.push(cur);\n  const M=","  if(cur.length)put();\n  const M=")
r("return {leaves:[...M.values()],br,cut};}","return {leaves:[...M.values()],br,cut,ord:[...M.keys()].sort((a,b)=>O.get(a)-O.get(b))/* the main line first, then the side lines as they are written */};}")
r("function parseLines(txt,why={}){why.cut=0;","function parseLines(txt,why={}){why.cut=0;why.ch=[];/* the chapters of a study, in order */")
r("chunks.push({st:pgnStudy(gm.h),side","chunks.push({st:pgnStudy(gm.h),ch:cn&&cn!=='?'?cn:'',cid:(pgnTag(gm.h,'ChapterURL')||pgnTag(gm.h,'Site')).split('/').pop(),side")
r("    if(!t.leaves.length)return /","""    if(c.st){const x=((c.mv.slice(isAt(c.mv.split(' ')[0])?c.mv.indexOf(' '):0).match(/^(\\s*\\{[^}]*\\})+/)||[''])[0]).replace(/\\[%[^\\]]*\\]/g,' ').replace(/\\}\\s*\\{/g,' ').replace(/[{}]/g,' ').replace(/\\s+/g,' ').replace(/ ?\\u0002 ?/g,'\\n').replace(/\\n{3,}/g,'\\n\\n').trim();
      why.ch.push({st:c.st,c:c.cid,n:c.ch,s:side,m:t.ord,t:x});}
    if(!t.leaves.length)return /""")
r("  let full=!saveCache();renderLines();\n  const xt","  let full=!saveCache();if(PC.ch?.length&&!stAdd(PC.ch,stOf))full=true;renderLines();\n  const xt")
r("'Ya tenías estas líneas'):LI2('No moves to import','No hay jugadas que importar'))","'Ya tenías estas líneas'):LI2('No moves to import','No hay jugadas que importar'))+(PC.ch?.length&&arr.length?`<br><small>${LI2('The study is in Tree','El estudio está en Árbol')}</small>`:'')")
r("let OPF=null;","""/* studies: ot.studies = [{id, n: name, p: the chapter you were at, u: when, ch: [{c: the chapter's id, n: its name, s: side, l: [ids of its lines, the
   main one first], t: the text before its first move}]}]. The lines, notes and arrows are the app's own. Read each time: another device may change it. */
const stLoad=()=>{try{const a=JSON.parse(localStorage.getItem('ot.studies')||'[]');return Array.isArray(a)?a.filter(x=>x&&typeof x.id==='string'&&typeof x.n==='string'&&Array.isArray(x.ch)):[];}catch(e){return [];}};
const stSave=a=>{try{localStorage.setItem('ot.studies',JSON.stringify(a));return true;}catch(e){return false;}};
function stAdd(C,stOf){const A=stLoad(),id=new Map(lines.map(l=>[l.side+'|'+l.moves.join(' '),l.id])),by=new Map();
  for(const c of C){if(!by.has(c.st.i))by.set(c.st.i,[]);by.get(c.st.i).push({c:c.c,n:String(c.n||'').slice(0,120),s:c.s,l:c.m.map(m=>id.get(c.s+'|'+m)).filter(Boolean),...(c.t?{t:c.t}:{})});}
  for(const [i,ch] of by){let s=A.find(x=>x.id===i);if(!s){s={id:i,n:stOf({i,n:C.find(c=>c.st.i===i).st.n}).n,p:0,ch:[]};A.push(s);}
    const at=s.ch[s.p]?.c,had=new Set(s.ch.map(x=>x.c)),nw=new Map(ch.map(x=>[x.c,x]));
    /* the whole study again: its order; a chapter alone: it takes its place or goes to the end */
    s.ch=ch.length>=s.ch.length?[...ch,...s.ch.filter(x=>!nw.has(x.c))]:[...s.ch.map(x=>nw.get(x.c)||x),...ch.filter(x=>!had.has(x.c))];
    s.p=Math.max(0,s.ch.findIndex(x=>x.c===at));s.u=Date.now();}
  return stSave(A);}
/* the chapters that still have something: moves not deleted, or text */
const stCh=(s,ID=new Map(lines.map(l=>[l.id,l])))=>s.ch.map((c,k)=>({...c,k,L:(Array.isArray(c.l)?c.l:[]).map(i=>ID.get(i)).filter(Boolean)})).filter(c=>c.L.length||c.t);
/* the chapter on the board: {id: study, k: its place in ch, t: its first text, n, N}. Loading any other line ends it (setLine) */
let STU=null;
function stGo(id,k){const s=stLoad().find(x=>x.id===id),C=s?stCh(s):[],c=C.find(x=>x.k>=k)||C[C.length-1];if(!c)return false;
  pgCloseAll();$('#repOv').hidden=true;$('#bnote').classList.remove('on');stopDrill(false);if(GRV.on)grvOff();GRV.from=null;gmRevSet(null);
  const L=c.L.map(l=>l.moves.slice());setLine(L[0]||[],0);if(L.length>1){variations=L;line=preferredPath(L[0],ply);}
  orient=c.s==='b'?'b':'w';sel=null;msg('');STU={id,k:c.k,t:c.t||''};
  if(s.p!==c.k){const A=stLoad(),x=A.find(y=>y.id===id);if(x){x.p=c.k;stSave(A);}}
  render();return true;}
const stName=(c,i)=>c.n||LI2('Chapter ','Capítulo ')+(i+1);
/* the bar over the moves: the chapter, the one before and the next, and the list of all */
function stuUI(){const b=$('#stuB'),on=!!STU&&!drill&&!GRV.on;if(b.hidden===on)b.hidden=!on;if(!on)return;
  if(STU.C===undefined){const s=stLoad().find(x=>x.id===STU.id);STU.C=s?stCh(s).map(c=>({k:c.k,n:c.n})):[];STU.n=s?s.n:'';}
  const C=STU.C,i=C.findIndex(c=>c.k===STU.k);if(i<0){STU=null;b.hidden=true;return;}
  $('#stuT').innerHTML=`<small>${i+1}/${C.length}</small><span>${esc(stName(C[i],i))}</span>`;$('#stuP').disabled=!i;$('#stuN2').disabled=i===C.length-1;
  $('#stuN2').classList.toggle('pri',i<C.length-1&&ply===line.length);}
const stStep=d=>{const i=STU?STU.C.findIndex(c=>c.k===STU.k)+d:-1;if(STU&&STU.C[i])stGo(STU.id,STU.C[i].k);};
$('#stuP').onclick=()=>stStep(-1);$('#stuN2').onclick=()=>stStep(1);$('#stuX').onclick=()=>{STU=null;render();};
$('#stuT').onclick=()=>{if(!STU)return;$('#repOv .noteHd b').textContent=STU.n;$('#repB').innerHTML=`<div id="stuL">${STU.C.map((c,i)=>`<button data-k="${c.k}"${c.k===STU.k?' class="on" aria-current="true"':''}><small>${i+1}</small><span>${esc(stName(c,i))}</span></button>`).join('')}</div>`;$('#repOv').hidden=false;$('#stuL .on')?.scrollIntoView({block:'center'});};
$('#repB').addEventListener('click',e=>{const b=e.target.closest('#stuL button');if(b&&STU)stGo(STU.id,+b.dataset.k);});
{const w=(id,e,x)=>{const b=$(id);b.title=LI2(e,x);b.setAttribute('aria-label',LI2(e,x));};w('#stuP','Previous chapter','Capítulo anterior');w('#stuN2','Next chapter','Capítulo siguiente');w('#stuX','Close the study','Cerrar el estudio');}
let OPF=null;""")
# the board
r("function setLine(moves,n=moves.length){","function setLine(moves,n=moves.length){STU=null;")
r("  noteFit();\n  if(!drill){try{localStorage.setItem('ot.pos.v1',JSON.stringify({line,ply,orient,","  stuUI();noteFit();\n  if(!drill){try{localStorage.setItem('ot.pos.v1',JSON.stringify({stu:STU?[STU.id,STU.k]:undefined,line,ply,orient,")
r("if(active){variations=p.variations;line=preferredPath(active,ply);}\n    }\n","if(active){variations=p.variations;line=preferredPath(active,ply);}\n    }\n    if(Array.isArray(p.stu)){const s=stLoad().find(x=>x.id===p.stu[0]),c=s&&s.ch[p.stu[1]];if(c)STU={id:s.id,k:p.stu[1],t:c.t||''};}\n")
r('    <div id="op2" class="op2"></div>','    <div id="stuB" hidden translate="no" class="notranslate"><button id="stuP"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button><button id="stuT" aria-haspopup="dialog"></button><button id="stuN2"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button><button id="stuX">✕</button></div>\n    <div id="op2" class="op2"></div>')
r("if(v.height&&t.height){room=t.top-(v.bottom+scrollY)-60;","if(v.height&&t.height){room=t.top-(v.bottom+scrollY)-60-($('#stuB').offsetHeight?$('#stuB').offsetHeight+10:0);")
# the text before a chapter's first move is the chapter's ('#st')
r("const noteKey=()=>{const k=cur()","const noteKey=()=>{if(STU&&!ply)return '#st';const k=cur()")
r("const noteAt=k=>k?","const noteAt=k=>k==='#st'?STU?.t||'':k?")
r("const k=$('#noteOv').dataset.k;if(v&&v.trim())","const k=$('#noteOv').dataset.k;if(k==='#st'){if(STU){STU.t=String(v||'').trim();const A=stLoad(),c=A.find(x=>x.id===STU.id)?.ch[STU.k];if(c){if(STU.t)c.t=STU.t;else delete c.t;stSave(A);}}noteClose();render();return;}if(v&&v.trim())")
r("""'<span class="empty">Make a move on the board.</span>';return;}""","""STU?'':'<span class="empty">Make a move on the board.</span>';return;}""")
# Trees: the box
r("function grpDel(g){const ls=groupsOf().get(g)||[],","function grpDel(g){const sid=(groupsOf().get(g)||[]).find(l=>l.st)?.st.i,ls=groupsOf().get(g)||[],")
r("for(const id of ids)dropFromRound(id);return ids.size;}","for(const id of ids)dropFromRound(id);if(sid&&!lines.some(l=>l.st&&l.st.i===sid)){const A=stLoad();if(A.some(x=>x.id===sid))stSave(A.filter(x=>x.id!==sid));if(STU?.id===sid)STU=null;}return ids.size;}")
r("const card=({k,ls,name,side,sub})=>{","const card=({k,ls,name,side,sub,box})=>{")
r("${st?'<svg class=\"tpLi\"","${st&&!box?LI_IC:''}@@'<svg class=\"tpLi\"")
i=s.index("@@'<svg class");j=s.index("</svg>':''}",i);LI=s[i+3:j+6];s=s[:i]+s[j+len("</svg>':''}"):]
r("let tpRet=false;","let tpRet=false;\nconst LI_IC='"+LI+"';")
r('<span class="tpN">${ic}${esc(name)}</span>',"${box?'':`<span class=\"tpN\">${ic}${esc(name)}</span>`}")
r("  const all=[...Ms,...Gs];for","""  /* a study: one box with its name, its colours and the button that goes through it */
  const SB=new Map();for(const x of Gs){const i=x.ls.find(l=>l.st)?.st.i;if(!i)continue;if(!SB.has(i))SB.set(i,{n:x.name,g:[],t:0});const b=SB.get(i);b.g.push({...x,box:true});b.t=Math.max(b.t,...x.ls.map(l=>l.created||0));}
  const SL=new Map(stLoad().map(s=>[s.id,s]));
  const boxes=[...SB].sort((a,b)=>b[1].t-a[1].t).map(([i,b])=>{const s=SL.get(i),n=s?stCh(s).length:0;b.g.sort((a,b)=>a.side<b.side?1:-1);
    return `<div class="tpSt${b.g.length===1?' one':''}"><div class="tpSh"><b>${esc(b.n)}</b>${LI_IC}</div>${n?`<button class="pri" data-st="${esc(i)}">${s.p?L2('Continue study','Continuar estudio'):L2('Start study','Comenzar estudio')}<small>${s.p?L2('Chapter ','Capítulo ')+(stCh(s).findIndex(c=>c.k>=s.p)+1)+'/'+n:n+' '+(n===1?L2('chapter','capítulo'):L2('chapters','capítulos'))}</small></button>`:''}<div class="tpSg">${b.g.map(card).join('')}</div></div>`;}).join('');
  const all=[...Ms,...Gs];for""")
r('<div class="tpG">${all.map(card).join(\'\')}</div>','<div class="tpG">${boxes}${all.filter(x=>x.sub||!x.ls.some(l=>l.st)).map(card).join(\'\')}</div>')
r("    const b=e.target.closest('#tpBar button');if(!b)return;const es","    const sb=e.target.closest('#tpOv [data-st]');if(sb){e.stopImmediatePropagation();stGo(sb.dataset.st,stLoad().find(x=>x.id===sb.dataset.st)?.p||0);return;}\n    const b=e.target.closest('#tpBar button');if(!b)return;const es")
r(".tpC.on .tpLi{display:none}\n",""".tpC.on .tpLi{display:none}
.tpG{grid-auto-flow:dense}.tpSt{grid-column:span 2;align-self:start;margin:0;padding:12px;background:#1f1d1a;border:1px solid #4a4640;border-radius:16px;display:flex;flex-direction:column;gap:10px;min-width:0}.tpSh{display:flex;align-items:flex-start;gap:10px}.tpSh b{flex:1;min-width:0;font-size:16px;line-height:1.25;overflow-wrap:anywhere}.tpSh .tpLi{position:static;flex:none;box-shadow:none;background:#3a3733}.tpSt>button.pri{display:flex;align-items:center;justify-content:center;gap:10px;margin:0;width:100%;min-height:44px}.tpSt>button.pri small{opacity:.85;font-weight:700}.tpSg{display:grid;grid-template-columns:1fr 1fr;gap:10px}.tpSt.one .tpSg{grid-template-columns:1fr}.tpSt.one .tpC{flex-direction:row}.tpSt.one .tpB{width:50%;flex:none;align-self:flex-start}.tpSt.one .tpI{min-width:0;flex:1}@media(max-width:340px){.tpSt{grid-column:1/-1}}
#stuB{display:flex;align-items:center;gap:6px;margin-bottom:10px}#stuB[hidden]{display:none}@media(max-height:500px) and (orientation:landscape){#stuB{margin-right:26px}}#stuB button{margin:0;min-height:40px;padding:0 10px;display:flex;align-items:center;justify-content:center;flex:none}#stuB #stuT{flex:1;min-width:0;justify-content:flex-start;gap:8px;text-align:left}#stuT small{color:var(--mut);flex:none}#stuT span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#stuB #stuX{background:none;box-shadow:none;border:0;color:var(--mut);padding:0 6px}
#stuL{display:flex;flex-direction:column;gap:4px;max-height:60vh;overflow:auto}#stuL button{display:flex;gap:10px;align-items:baseline;justify-content:flex-start;text-align:left;margin:0;padding:10px;min-height:42px;flex:none}#stuL small{color:var(--mut);min-width:20px;text-align:right}#stuL .on{background:#253219;color:#c6e7a2}
""")
r("re('ot.drills',x=>","re('ot.studies',x=>Array.isArray(x.ch)?{...x,ch:x.ch.map(c=>c&&Array.isArray(c.l)?{...c,l:c.l.map(i=>ids.get(i)||i)}:c)}:x);re('ot.drills',x=>")
# a file saved on Windows (rows end in \\r\\n) reads like any other
r("async function importText(raw){\n","async function importText(raw){raw=String(raw).replace(/\\r\\n?/g,'\\n');\n")
if cr:s=s.replace('\n','\r\n')
open(p,'w',encoding='utf8',newline='').write(s)
