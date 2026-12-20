# Drill history: "Last drills" (the sets of lines you drilled) replaces "Recent"; a set opens a page with
# Drill again and Show on tree (the tree opens with those lines picked).
from pathlib import Path

ROOTS = [
    Path(r"C:\Users\comer\OneDrive\Documentos\t3 bullshi\Chesslopennings"),
    Path(r"C:\Users\comer\OneDrive\Documentos\t3 bullshi\Chesslopennings-test"),
]

REPLACES = [
    # CSS
    (".dhR small{flex:none;margin:0!important;min-width:30px;text-align:right}",
     r""".dhR small{flex:none;margin:0!important;min-width:30px;text-align:right}
#learn .dsRow{display:flex;align-items:center;gap:10px;width:100%;padding:10px 4px;min-height:56px;background:transparent;border-top:1px solid var(--line);border-radius:0;text-align:left;color:#fff;box-shadow:none}
#learn .dsRow:first-of-type{border-top:0}
#learn .dsRow:hover{background:#ffffff08}
#learn .dsRow>span:not(.side){flex:1;min-width:0}
#learn .dsRow b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:15px}
#learn .dsRow small{margin-top:2px}
#learn .dsRow i{flex:none;font-style:normal;color:var(--secondary-text);font-size:13px;font-weight:700}
#learn .dsRow svg{flex:none;color:var(--secondary-text)}
.dsAct{display:flex;gap:8px;flex-wrap:wrap}
#learn .dsAct button{flex:1 1 140px;min-height:48px;font-size:16px;font-weight:800}
#learn .dsAct button:not(.pri){background:var(--panel);border:1px solid var(--line);color:var(--ink)}
.dhR.gone span{color:var(--secondary-text);font-weight:600}
#treeOv.overLearn{z-index:206}"""),
    # log the session on each logged line
    ("  if(a.length>600)a.splice(0,a.length-600);localStorage.setItem('ot.drills',JSON.stringify(a));}catch(e){}}",
     """  if(a.length>600)a.splice(0,a.length-600);localStorage.setItem('ot.drills',JSON.stringify(a));}catch(e){}
  dsetLog();}
/* the set of lines of this drill (Learn > Drill history > Last drills): saved on its first logged line, newest last, at most 30 */
function dsetLog(){if(!round)return;try{let a=JSON.parse(localStorage.getItem('ot.drillSets')||'[]');if(!Array.isArray(a))a=[];const now=Date.now();
  if(!round.sid)round.sid='s'+now.toString(36)+Math.random().toString(36).slice(2,6);
  let s=a.find(x=>x&&x.id===round.sid);if(!s){s={id:round.sid,t:now};a.push(s);}
  Object.assign(s,{u:now,ids:round.ids.slice(),mo:round.mode,from:round.from||null});
  if(a.length>30)a.splice(0,a.length-30);localStorage.setItem('ot.drillSets',JSON.stringify(a));}catch(e){}}
window.dsetDrill=(ids,mo,from)=>{startRound(ids,mo==='single'?'single':'all',from&&from.length?from:null);};"""),
    ("m:d.mistakes.length,h:d.peek.length,e:[...new Set(d.mistakes)].filter(p=>p<l.moves.length).map(p=>[p,l.moves[p]]),mo:round&&round.mode||'',...x});",
     "m:d.mistakes.length,h:d.peek.length,e:[...new Set(d.mistakes)].filter(p=>p<l.moves.length).map(p=>[p,l.moves[p]]),mo:round&&round.mode||'',lid:l.id,r:round&&(round.sid||(round.sid='s'+now.toString(36)+Math.random().toString(36).slice(2,6))),...x});"),
    # tree: open with lines picked, above Learn
    ("function closeTree(){tpRet=false;trCutOff();",
     """/* Learn > a drill set > Show on tree: the tree of those openings (the side with most of the lines), every line of the set picked */
window.treeForLines=ids=>{const ls=lines.filter(l=>ids.includes(l.id));if(!ls.length)return false;
  const s=ls.filter(l=>l.side==='w').length>=ls.filter(l=>l.side==='b').length?'w':'b',mine=ls.filter(l=>l.side===s);famFill(mine);
  const fams=[...new Set(mine.map(family))],g=s+'|'+fams.join('\\n');if(!trSaved(g).length)return false;
  window.treeFromBoard=false;tpRet=false;openTree(g);$('#treeOv').classList.add('overLearn');
  const want=new Set(mine.map(l=>l.id));for(const n of TR.all)if(n.ids.some(i=>want.has(i)&&!n.kids.some(c=>c.ids.includes(i))))TR.on.add(n.id);
  trDraw();return true;};
function closeTree(){$('#treeOv').classList.remove('overLearn');tpRet=false;trCutOff();"""),
    ("$('#trGo').onclick=()=>{const ids=[...trPicked()];if(!ids.length)return;closeTree();startRound(ids,'all');};",
     "$('#trGo').onclick=()=>{const ids=[...trPicked()];if(!ids.length)return;const fl=$('#treeOv').classList.contains('overLearn');closeTree();if(fl)$('#appNav [data-tab=home]').click();startRound(ids,'all');};"),
    # Learn: last drills list instead of recent
    ("""    /* recent */
    h+=`<div class="dhBox"><h3 style="margin:0 0 4px">${L('Recent','Recientes')}</h3>`+all.slice(-25).reverse().map(x=>{
      const r=x.sk?['',L('skip','salto')]:x.q?['bad',L('quit','dejada')]:x.m?['bad','✗'+x.m]:x.h?['h',L('hint','pista')]:['ok','✓'];
      return `<div class="dhR"><span class="side ${x.s==='b'?'b':'w'}"></span><span>${esc(x.nm||x.f||'?')}</span><em class="${r[0]}">${r[1]}</em><small>${ago(x.t)}</small></div>`;}).join('')+`</div>`;
    return h;""",
     """    /* last drills: the sets of lines you drilled, newest first; one opens its own page */
    {const S=dsetsGet().slice().reverse().slice(0,12);
      h+=`<div class="dhBox"><h3 style="margin:0 0 4px">${L('Last drills','Últimos entrenos')}</h3>`+(S.length?S.map(s=>{const I=dsetInfo(s,all);
        return `<button class="dsRow" data-action="dset" data-id="${esc(s.id)}"><span class="side ${I.side}"></span><span><b>${esc(I.title)}</b><small>${I.n} ${L(I.n===1?'line':'lines',I.n===1?'línea':'líneas')} · ${I.done} ${L('done','hechas')} · ${I.clean} ${L('clean','limpias')}</small></span><i>${ago(s.u||s.t)}</i><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>`;}).join(''):`<small>${L('Your next drill shows up here, ready to drill again.','Tu próximo entreno aparecerá aquí, listo para repetirlo.')}</small>`)+`</div>`;}
    return h;"""),
    ("    const ago=t=>{const s=(Date.now()-t)/1000;return s<60?L('now','ahora'):s<3600?Math.round(s/60)+'m':s<86400?Math.round(s/3600)+'h':Math.round(s/86400)+(es?'d':'d');};\n",
     "    const ago=dAgo;\n"),
    ("  const dClean=x=>!x.sk&&!x.q&&!x.m&&!x.h;\n",
     r"""  const dClean=x=>!x.sk&&!x.q&&!x.m&&!x.h;
  const dAgo=t=>{const s=(Date.now()-t)/1000;return s<60?L('now','ahora'):s<3600?Math.round(s/60)+'m':s<86400?Math.round(s/3600)+'h':Math.round(s/86400)+'d';};
  function dsetsGet(){try{const a=JSON.parse(ls.get('ot.drillSets')||'[]');return Array.isArray(a)?a.filter(x=>x&&x.id&&Array.isArray(x.ids)).sort((x,y)=>(x.u||x.t)-(y.u||y.t)):[];}catch{return [];}}
  /* a set: its lines that still exist, a title from their openings, and how that drill went */
  function dsetInfo(s,all){const ls=s.ids.map(id=>lines.find(l=>l.id===id)).filter(Boolean),E=(all||drillsGet()).filter(x=>x.r===s.id);
    const fc=new Map();for(const l of ls){const f=family(l);fc.set(f,(fc.get(f)||0)+1);}if(!ls.length)for(const x of E)fc.set(x.f||x.nm,(fc.get(x.f||x.nm)||0)+1);
    const fs=[...fc.entries()].sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
    const title=ls.length===1&&s.mo==='single'?ls[0].name:fs.length<=2?fs.join(' + '):`${fs[0]} + ${fs.length-1} ${L('more','más')}`;
    const sides=new Set((ls.length?ls:E).map(x=>x.side||x.s));
    const done=E.filter(x=>!x.sk&&!x.q);
    return {ls,E,title:title||L('Deleted lines','Líneas borradas'),side:[...sides][0]==='b'?'b':'w',n:s.ids.length,live:ls.length,done:done.length,clean:done.filter(dClean).length,
      secs:E.reduce((a,x)=>a+(x.dur||0),0),miss:E.reduce((a,x)=>a+(x.m||0),0)};}
  let dsetId=null;
  /* Learn > Drill history > a drill set: how it went, Drill again, Show on tree, and its lines */
  function dsetHtml(){const s=dsetsGet().find(x=>x.id===dsetId);if(!s)return `<div class="dhV"><b>${L('That drill is gone.','Ese entreno ya no está.')}</b></div>`;
    const I=dsetInfo(s),dur=t=>t>=60?Math.round(t/60)+'m':t+'s';
    const V=!I.done?L('Barely started. The lines are still waiting.','Apenas empezado. Las líneas siguen esperando.'):I.clean===I.done?L('Flawless. Do it again and make it look easy.','Impecable. Repítelo y que parezca fácil.'):I.clean/I.done>=.6?L('Decent. A rematch should fix the rest.','Decente. Una revancha arregla el resto.'):L('That one hurt. Time for a rematch.','Ese dolió. Toca revancha.');
    let h=`<div class="dhV"><b>${esc(I.title)}</b><small>${dAgo(s.u||s.t)} · ${I.n} ${L(I.n===1?'line':'lines',I.n===1?'línea':'líneas')} · ${I.done} ${L('done','hechas')} · ${I.clean} ${L('clean','limpias')}${I.miss?` · ${I.miss} ${L(I.miss===1?'mistake':'mistakes',I.miss===1?'fallo':'fallos')}`:''}${I.secs?' · '+dur(I.secs):''}<br>${V}</small></div>`;
    h+=`<div class="dsAct"><button class="pri" data-action="dsetGo"${I.live?'':' disabled'}>${L('Drill again','Entrenar otra vez')} (${I.live})</button><button data-action="dsetTree"${I.live?'':' disabled'}>${L('Show on tree','Ver en el árbol')}</button></div>`;
    const res=l=>{const x=[...I.E].reverse().find(e=>e.lid?e.lid===l.id:e.nm===l.name&&e.s===l.side);if(!x)return ['','—'];return x.sk?['',L('skip','salto')]:x.q?['bad',L('quit','dejada')]:x.m?['bad','✗'+x.m]:x.h?['h',L('hint','pista')]:['ok','✓'];};
    h+=`<div class="dhBox"><h3 style="margin:0 0 4px">${L('Lines','Líneas')}</h3>`+I.ls.map(l=>{const r=res(l);return `<div class="dhR"><span class="side ${l.side}"></span><span>${esc(l.name)}</span><em class="${r[0]}">${r[1]}</em></div>`;}).join('')+
      (I.n>I.live?`<div class="dhR gone"><span>${I.n-I.live} ${L(I.n-I.live===1?'line deleted since':'lines deleted since',I.n-I.live===1?'línea borrada desde entonces':'líneas borradas desde entonces')}</span></div>`:'')+`</div>`;
    return h;}
"""),
    ("    if(page==='drills'){$('#learnTitle').textContent=L('Drill history','Historial de entrenos');content.innerHTML=drillHist();return;}",
     "    if(page==='drills'){$('#learnTitle').textContent=L('Drill history','Historial de entrenos');content.innerHTML=drillHist();return;}\n    if(page==='dset'){$('#learnTitle').textContent=L('Last drill','Último entreno');content.innerHTML=dsetHtml();return;}"),
    ("  $('#learnBack').onclick=()=>{if(page==='learn')hub.hidden=true;else showHub('learn');};",
     "  $('#learnBack').onclick=()=>{if(page==='learn')hub.hidden=true;else showHub(page==='dset'?'drills':'learn');};"),
    ("    if(a==='drills'){showHub('drills');return;}",
     """    if(a==='drills'){showHub('drills');return;}
    if(a==='dset'){dsetId=b.dataset.id;showHub('dset');return;}
    if(a==='dsetGo'||a==='dsetTree'){const s=dsetsGet().find(x=>x.id===dsetId);if(!s)return;const ids=s.ids.filter(id=>lines.some(l=>l.id===id));if(!ids.length)return;
      if(a==='dsetTree'){window.treeForLines(ids);return;}
      $('#appNav [data-tab=home]').click();window.dsetDrill(ids,s.mo,s.from);return;}"""),
]

ACC = ("||k==='ot.pzRuns'||k==='ot.drills'){", "||k==='ot.pzRuns'||k==='ot.drills'||k==='ot.drillSets'){")

for root in ROOTS:
    p = root / "index.html"
    s = p.read_bytes().decode("utf-8")
    for old, new in REPLACES:
        old, new = old.replace("\n", "\r\n"), new.replace("\n", "\r\n")
        assert s.count(old) == 1, (root.name, old[:80], s.count(old))
        s = s.replace(old, new)
    p.write_bytes(s.encode("utf-8"))
    a = root / "account.js"
    t = a.read_bytes().decode("utf-8")
    assert t.count(ACC[0]) == 1
    a.write_bytes(t.replace(*ACC).encode("utf-8"))
    print("patched", root.name)
