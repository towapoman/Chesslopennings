# Drill history: every drilled line is logged (ot.drills) and Learn gets a "Drill history" page with stats.
from pathlib import Path

ROOTS = [
    Path(r"C:\Users\comer\OneDrive\Documentos\t3 bullshi\Chesslopennings"),
    Path(r"C:\Users\comer\OneDrive\Documentos\t3 bullshi\Chesslopennings-test"),
]

CSS = r"""#learn [data-action=history] i{color:#c6acf1}
#learn [data-action=drills] i{color:#a6d875}
#learn [data-action=drills] svg{width:24px;height:24px}
.dhV{padding:16px 18px;background:var(--panel);border-radius:var(--surface-radius);border-inline-start:3px solid var(--acc)}
.dhV b{display:block;color:#fff;font:800 19px/1.3 "Nunito Sans",system-ui,sans-serif}
#learn .dhV small{font-size:14px}
.dhT{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
@media(min-width:560px){.dhT{grid-template-columns:repeat(4,minmax(0,1fr))}}
.dhT div{padding:12px 14px;background:var(--panel);border-radius:var(--surface-radius)}
.dhT b{display:block;color:#fff;font-size:24px;font-weight:800;line-height:1.1}
#learn .dhT small{margin-top:2px}
.dhBox{padding:14px 16px;background:var(--panel);border-radius:var(--surface-radius)}
.dhAct{display:flex;align-items:flex-end;gap:4px;height:64px;margin-top:8px}
.dhAct i{flex:1;display:flex;flex-direction:column-reverse;height:100%;background:#ffffff0d;border-radius:3px;overflow:hidden}
.dhAct i span{display:block;background:#a6d875}
.dhAct i span.b{background:#e0884a}
.dhAx{display:flex;justify-content:space-between;color:var(--secondary-text);font-size:11px;font-weight:600;margin-top:4px}
.dhOp{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;align-items:center;padding:8px 0;border-top:1px solid var(--line)}
.dhOp:first-of-type{border-top:0}
.dhOp span{color:#fff;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dhOp em{font-style:normal;color:var(--secondary-text);font-size:13px;font-weight:700}
.dhOp u{grid-column:1/-1;display:block;height:6px;background:#ffffff14;border-radius:3px;text-decoration:none;overflow:hidden}
.dhOp u i{display:block;height:100%;background:#a6d875}
.dhOp .tg{margin-left:6px;padding:1px 6px;border-radius:9px;font-size:11px;font-weight:800;color:#1b1a18;background:#a6d875}
.dhOp .tg.bad{background:#ff9187}
.dhF{margin:0;padding:0;list-style:none}
.dhF li{padding:9px 0;border-top:1px solid var(--line);color:var(--ink);font-size:15px;line-height:1.4}
.dhF li:first-child{border-top:0}
.dhF b{color:#fff}
.dhR{display:flex;align-items:center;gap:8px;padding:8px 0;border-top:1px solid var(--line);font-size:14px}
.dhR:first-of-type{border-top:0}
.dhR .side{flex:none}
.dhR span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#fff;font-weight:700}
.dhR em{flex:none;font-style:normal;font-weight:800;font-size:13px;min-width:38px;text-align:center;padding:1px 6px;border-radius:9px;background:#ffffff14;color:var(--secondary-text)}
.dhR em.ok{background:#a6d87526;color:#a6d875}
.dhR em.bad{background:#ff918726;color:#ff9187}
.dhR em.h{background:#ffb46f26;color:#ffb46f}
.dhR small{flex:none;margin:0!important;min-width:30px;text-align:right}"""

REPLACES = [
    ("#learn [data-action=history] i{color:#c6acf1}", CSS),
    # time each line, count good moves
    ("MKT={};drill={target,side,mistakes:[],peek:[],status:'',done:false,busy:false,hint:null,badSq:null,completed:null,roundOver:false,k:round.done.size+1,n:round.total};",
     "MKT={};drill={target,side,mistakes:[],peek:[],status:'',done:false,busy:false,hint:null,badSq:null,completed:null,roundOver:false,k:round.done.size+1,n:round.total,t0:Date.now(),mv:0};"),
    ("function startDrill(set){startRound(set.map(l=>l.id),'single');}",
     """function startDrill(set){startRound(set.map(l=>l.id),'single');}
/* drill history (Learn > Drill history): one entry per line finished, skipped or quit, newest last, at most 600.
   m = wrong tries, h = hints, e = [ply, the right move] of each mistake, sk = skipped, q = quit mid-line */
function dlog(l,x){const d=drill;if(!l||!d)return;try{let a=JSON.parse(localStorage.getItem('ot.drills')||'[]');if(!Array.isArray(a))a=[];const now=Date.now();
  a.push({id:now.toString(36)+Math.random().toString(36).slice(2,6),t:now,dur:d.t0?Math.min(900,Math.round((now-d.t0)/1000)):0,nm:l.name||'',f:family(l),s:l.side,len:l.moves.length,
    m:d.mistakes.length,h:d.peek.length,e:[...new Set(d.mistakes)].filter(p=>p<l.moves.length).map(p=>[p,l.moves[p]]),mo:round&&round.mode||'',...x});
  if(a.length>600)a.splice(0,a.length-600);localStorage.setItem('ot.drills',JSON.stringify(a));}catch(e){}}
function dlogQuit(){const d=drill;if(d&&round&&!d.done&&(d.mv||d.mistakes.length||d.peek.length))dlog(d.target,{q:1});}"""),
    ("d.cleanRun=!errs.length;if(!errs.length){clearMiss(l);round.clean++;}",
     "d.cleanRun=!errs.length;dlog(l);if(!errs.length){clearMiss(l);round.clean++;}"),
    ("line.push(san);ply++;d.status='ok';d.hint=null;d.pieceSq=null;drillStep();return;}",
     "line.push(san);ply++;d.mv=(d.mv||0)+1;d.status='ok';d.hint=null;d.pieceSq=null;drillStep();return;}"),
    ("round.done.add(t.id);d.done=true;d.skipped=true;",
     "dlog(t,{sk:1});round.done.add(t.id);d.done=true;d.skipped=true;"),
    ("$('#dStop').onclick=()=>stopDrill();", "$('#dStop').onclick=()=>{dlogQuit();stopDrill();};"),
    ("    if(errs.length)for(const l of cands())errs.forEach(q=>{if(q<l.moves.length)addMiss(l,q);});}}catch(e){}\n  stopDrill();};",
     "    if(errs.length)for(const l of cands())errs.forEach(q=>{if(q<l.moves.length)addMiss(l,q);});}}catch(e){}\n  dlogQuit();stopDrill();};"),
    # Learn hub card
    ("        card('history','◷',L('History','Historial'),L('Replay past puzzles','Repetir puzles anteriores'));",
     """        card('history','◷',L('History','Historial'),L('Replay past puzzles','Repetir puzles anteriores'))+
        (()=>{const a=drillsGet().filter(x=>!x.sk&&!x.q),c=a.filter(dClean).length;
          return card('drills',badgesLearn('M4 20V10M10 20V4M16 20v-7M22 20H2'),L('Drill history','Historial de entrenos'),a.length?`${a.length} ${L(a.length===1?'line':'lines',a.length===1?'línea':'líneas')} · ${Math.round(c/a.length*100)}% ${L('clean','limpias')}`:L('Your opening drills, roasted','Tus entrenos de aperturas, sin piedad'));})();"""),
    ("    content.textContent=L('Loading…','Cargando…');\n",
     "    if(page==='drills'){$('#learnTitle').textContent=L('Drill history','Historial de entrenos');content.innerHTML=drillHist();return;}\n    content.textContent=L('Loading…','Cargando…');\n"),
    ("    if(a==='history'){$('#pzHistB').click();return;}",
     "    if(a==='history'){$('#pzHistB').click();return;}\n    if(a==='drills'){showHub('drills');return;}"),
    ("  function badgesLearn(path){return",
     r"""  function drillsGet(){try{const a=JSON.parse(ls.get('ot.drills')||'[]');return Array.isArray(a)?a.filter(x=>x&&x.t).sort((x,y)=>x.t-y.t):[];}catch{return [];}}
  const dClean=x=>!x.sk&&!x.q&&!x.m&&!x.h;
  /* Learn > Drill history: verdict, numbers, last 14 days, openings, fun facts, recent lines */
  function drillHist(){
    const all=drillsGet(),done=all.filter(x=>!x.sk&&!x.q),N=done.length,C=done.filter(dClean).length,pc=N?Math.round(C/N*100):0,es=LANG==='es';
    const pct=(a,b)=>b?Math.round(a/b*100):0,num=n=>n.toLocaleString(es?'es':'en');
    const dur=s=>s>=3600?`${Math.floor(s/3600)}h ${Math.round(s%3600/60)}m`:s>=60?`${Math.round(s/60)}m`:`${s}s`;
    const ago=t=>{const s=(Date.now()-t)/1000;return s<60?L('now','ahora'):s<3600?Math.round(s/60)+'m':s<86400?Math.round(s/3600)+'h':Math.round(s/86400)+(es?'d':'d');};
    const mvNo=p=>`${Math.floor(p/2)+1}${p%2?'…':'.'}`;
    if(!all.length)return `<div class="dhV"><b>${L('Nothing here yet.','Aún no hay nada.')}</b><small>${L('Your openings are gathering dust. Drill a saved line (Board › Drill) and this page starts judging you.','Tus aperturas están cogiendo polvo. Entrena una línea guardada (Tablero › Entrenar) y esta página empezará a juzgarte.')}</small></div>`;
    /* verdict */
    const last=done.slice(-20),prev=done.slice(-40,-20),pl=pct(last.filter(dClean).length,last.length),pp=pct(prev.filter(dClean).length,prev.length);
    const V=!N?[L('All skips, no drills.','Todo saltos, cero entrenos.'),L('Bold strategy: skip every line and hope nobody plays it.','Estrategia valiente: saltar todas las líneas y rezar para que nadie las juegue.')]:
      pc>=90?[L('Book-perfect. Theory nerd confirmed.','De libro. Empollón de teoría confirmado.'),L('Your opponents are going to hate move 12.','Tus rivales van a odiar la jugada 12.')]:
      pc>=75?[L('Solid. A few slips, nothing a coffee can’t fix.','Sólido. Algún resbalón, nada que un café no arregle.'),L('You mostly know your stuff. Mostly.','Casi siempre te lo sabes. Casi.')]:
      pc>=50?[L('Coin-flip territory.','Cara o cruz.'),L('The lines remember you better than you remember them.','Las líneas se acuerdan más de ti que tú de ellas.')]:
      [L('Rough.','Duro.'),L('Right now your repertoire is more of a suggestion.','Ahora mismo tu repertorio es más bien una sugerencia.')];
    const trend=prev.length>=10&&last.length>=10?(pl-pp>=10?L(`Last 20 lines: ${pl}% clean, up from ${pp}%. Look at you go.`,`Últimas 20 líneas: ${pl}% limpias, antes ${pp}%. Quién te ha visto.`):pp-pl>=10?L(`Last 20 lines: ${pl}% clean, down from ${pp}%. Getting rusty?`,`Últimas 20 líneas: ${pl}% limpias, antes ${pp}%. ¿Te oxidas?`):L(`Last 20 lines: ${pl}% clean. Steady.`,`Últimas 20 líneas: ${pl}% limpias. Estable.`)):'';
    let h=`<div class="dhV"><b>${V[0]}</b><small>${V[1]}${trend?' '+trend:''}</small></div>`;
    /* numbers */
    let run=0,best=0;for(const x of done){run=dClean(x)?run+1:0;best=Math.max(best,run);}
    const days=new Set(all.map(x=>new Date(x.t).toDateString()));let ds=0;{const d=new Date();if(!days.has(d.toDateString()))d.setDate(d.getDate()-1);while(days.has(d.toDateString())){ds++;d.setDate(d.getDate()-1);}}
    const secs=all.reduce((s,x)=>s+(x.dur||0),0);
    h+=`<div class="dhT"><div><b>${num(N)}</b><small>${L('lines drilled','líneas entrenadas')}</small></div><div><b>${pc}%</b><small>${L('clean (no mistakes or hints)','limpias (sin fallos ni pistas)')}</small></div>`+
      `<div><b>${run}</b><small>${L('clean in a row','limpias seguidas')} · ${L('best','mejor')} ${best}</small></div><div><b>${dur(secs)}</b><small>${L('drilling','entrenando')} · ${L(ds+'-day streak',ds+(ds===1?' día seguido':' días seguidos'))}</small></div></div>`;
    /* last 14 days */
    {const day=24*3600e3,t0=new Date();t0.setHours(0,0,0,0);const b=[];for(let i=13;i>=0;i--){const s=t0.getTime()-i*day,e=s+day,xs=done.filter(x=>x.t>=s&&x.t<e);b.push([xs.filter(dClean).length,xs.length]);}
      const mx=Math.max(1,...b.map(v=>v[1]));
      h+=`<div class="dhBox"><h3 style="margin:0">${L('Last 14 days','Últimos 14 días')}</h3><div class="dhAct">${b.map(([c,n])=>`<i title="${n}"><span style="height:${c/mx*100}%"></span><span class="b" style="height:${(n-c)/mx*100}%"></span></i>`).join('')}</div><div class="dhAx"><span>${L('2 weeks ago','hace 2 semanas')}</span><span><span style="color:#a6d875">■</span> ${L('clean','limpia')} <span style="color:#e0884a">■</span> ${L('with mistakes','con fallos')}</span><span>${L('today','hoy')}</span></div></div>`;}
    /* openings */
    {const m=new Map();for(const x of done){const k=x.s+'|'+(x.f||x.nm||'?');if(!m.has(k))m.set(k,{f:x.f||x.nm||'?',s:x.s,n:0,c:0});const o=m.get(k);o.n++;if(dClean(x))o.c++;}
      const os=[...m.values()].sort((a,b)=>b.n-a.n).slice(0,8),el=os.filter(o=>o.n>=3);
      const top=el.length>1?el.reduce((a,b)=>b.c/b.n>a.c/a.n?b:a):null,low=el.length>1?el.reduce((a,b)=>b.c/b.n<a.c/a.n?b:a):null;
      if(os.length)h+=`<div class="dhBox"><h3 style="margin:0 0 6px">${L('Openings','Aperturas')}</h3>${os.map(o=>`<div class="dhOp"><span><span class="side ${o.s}"></span> ${esc(o.f)}${o===top&&top!==low?`<i class="tg">${L('comfort zone','zona de confort')}</i>`:''}${o===low&&top!==low?`<i class="tg bad">${L('nemesis','némesis')}</i>`:''}</span><em>${pct(o.c,o.n)}% · ${o.n}</em><u><i style="width:${pct(o.c,o.n)}%"></i></u></div>`).join('')}</div>`;}
    /* fun facts */
    {const F=[];
      const mm=new Map();for(const x of done)for(const [p,san] of x.e||[]){const k=(x.f||x.nm)+'|'+x.s+'|'+p+'|'+san;const o=mm.get(k)||{f:x.f||x.nm,p,san,n:0};o.n++;mm.set(k,o);}
      const nem=[...mm.values()].sort((a,b)=>b.n-a.n)[0];
      if(nem&&nem.n>=2)F.push(L(`Arch-enemy move: <b>${mvNo(nem.p)} ${esc(nem.san)}</b> in ${esc(nem.f)}. Missed it ${nem.n} times. It’s personal now.`,`Jugada archienemiga: <b>${mvNo(nem.p)} ${esc(nem.san)}</b> en ${esc(nem.f)}. Fallada ${nem.n} veces. Ya es algo personal.`));
      else if(nem)F.push(L(`Only slip-up so far: <b>${mvNo(nem.p)} ${esc(nem.san)}</b> in ${esc(nem.f)}.`,`Único despiste hasta ahora: <b>${mvNo(nem.p)} ${esc(nem.san)}</b> en ${esc(nem.f)}.`));
      const hl=done.filter(x=>x.h).length,hp=pct(hl,N);
      if(N)F.push(hl===0?L('Hints used: <b>zero</b>. Show-off.','Pistas usadas: <b>cero</b>. Fanfarrón.'):hp>=30?L(`Hints on <b>${hp}%</b> of lines. That button is getting a workout.`,`Pistas en el <b>${hp}%</b> de las líneas. Ese botón está haciendo gimnasio.`):L(`Hints on <b>${hp}%</b> of lines. Respectable.`,`Pistas en el <b>${hp}%</b> de las líneas. Respetable.`));
      const sk=all.filter(x=>x.sk).length,q=all.filter(x=>x.q).length;
      if(sk||q)F.push(L(`Skipped <b>${sk}</b> line${sk===1?'':'s'}, bailed out mid-line <b>${q}</b> time${q===1?'':'s'}. We saw that.`,`Saltaste <b>${sk}</b> línea${sk===1?'':'s'} y abandonaste a medias <b>${q}</b> ${q===1?'vez':'veces'}. Lo hemos visto.`));
      const W=done.filter(x=>x.s==='w'),B=done.filter(x=>x.s==='b');
      if(W.length>=3&&B.length>=3){const a=pct(W.filter(dClean).length,W.length),b=pct(B.filter(dClean).length,B.length);
        F.push(Math.abs(a-b)<8?L(`White ${a}%, Black ${b}%. Equally (un)prepared on both sides.`,`Blancas ${a}%, negras ${b}%. Igual de (des)preparado con las dos.`):a>b?L(`Better with White (${a}%) than Black (${b}%). Black lines need love.`,`Mejor con blancas (${a}%) que con negras (${b}%). Las negras piden cariño.`):L(`Better with Black (${b}%) than White (${a}%). A counter-puncher.`,`Mejor con negras (${b}%) que con blancas (${a}%). Lo tuyo es contraatacar.`));}
      const lc=done.filter(dClean).sort((a,b)=>b.len-a.len)[0];
      if(lc)F.push(L(`Longest clean line: <b>${Math.ceil(lc.len/2)} moves</b> (${esc(lc.nm)}).`,`Línea limpia más larga: <b>${Math.ceil(lc.len/2)} jugadas</b> (${esc(lc.nm)}).`));
      if(all.length>=5){const hr=[0,0,0,0];for(const x of all){const t=new Date(x.t).getHours();hr[t<5?3:t<12?0:t<18?1:t<22?2:3]++;}const i=hr.indexOf(Math.max(...hr));
        F.push([L('Mostly drills in the <b>morning</b>. Theory with breakfast.','Entrenas sobre todo por la <b>mañana</b>. Teoría con el desayuno.'),L('Mostly drills in the <b>afternoon</b>. Productive procrastination.','Entrenas sobre todo por la <b>tarde</b>. Procrastinación productiva.'),L('Mostly drills in the <b>evening</b>. Classic.','Entrenas sobre todo por la <b>noche</b>. Un clásico.'),L('Mostly drills <b>after midnight</b>. Go to sleep.','Entrenas sobre todo <b>de madrugada</b>. Vete a dormir.')][i]);}
      const tm=done.filter(x=>x.dur>0);if(tm.length>=3){const av=Math.round(tm.reduce((s,x)=>s+x.dur,0)/tm.length);F.push(L(`Average line takes <b>${dur(av)}</b>.`,`Cada línea te lleva de media <b>${dur(av)}</b>.`));}
      if(F.length)h+=`<div class="dhBox"><h3 style="margin:0 0 4px">${L('Fun facts','Datos curiosos')}</h3><ul class="dhF">${F.map(f=>`<li>${f}</li>`).join('')}</ul></div>`;}
    /* recent */
    h+=`<div class="dhBox"><h3 style="margin:0 0 4px">${L('Recent','Recientes')}</h3>`+all.slice(-25).reverse().map(x=>{
      const r=x.sk?['',L('skip','salto')]:x.q?['bad',L('quit','dejada')]:x.m?['bad','✗'+x.m]:x.h?['h',L('hint','pista')]:['ok','✓'];
      return `<div class="dhR"><span class="side ${x.s==='b'?'b':'w'}"></span><span>${esc(x.nm||x.f||'?')}</span><em class="${r[0]}">${r[1]}</em><small>${ago(x.t)}</small></div>`;}).join('')+`</div>`;
    return h;
  }
  function badgesLearn(path){return"""),
]

ACC = ("if(k==='ot.games'||k==='ot.pzHist'||k==='ot.friends'||k==='ot.frPend'||k==='ot.ratedG'||k==='ot.pzSeen'||k==='ot.pzRuns'){",
       "if(k==='ot.games'||k==='ot.pzHist'||k==='ot.friends'||k==='ot.frPend'||k==='ot.ratedG'||k==='ot.pzSeen'||k==='ot.pzRuns'||k==='ot.drills'){")

for root in ROOTS:
    p = root / "index.html"
    s = p.read_bytes().decode("utf-8")
    for old, new in REPLACES:
        old, new = old.replace("\n", "\r\n"), new.replace("\n", "\r\n")
        assert s.count(old) == 1, (root.name, old[:80], s.count(old))
        s = s.replace(old, new)
    p.write_text(s, encoding="utf-8", newline="")
    a = root / "account.js"
    t = a.read_bytes().decode("utf-8")
    assert t.count(ACC[0]) == 1, (root.name, "account")
    a.write_text(t.replace(*ACC), encoding="utf-8", newline="")
    print("patched", root.name)
