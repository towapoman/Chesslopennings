# Marks on the moves of a game review (best, only, good, ?!, ?, skull) and their count in the report.  python dev/patch_move_marks.py <repo>
import sys,pathlib
r=pathlib.Path(sys.argv[1]);F={}
def R(f,a,b):
    if f not in F:F[f]=(r/f).read_text('utf8')
    assert F[f].count(a)==1,(f,F[f].count(a),a[:90]);F[f]=F[f].replace(a,b)
I='index.html'
# ---- the analysis: one more short search where the best move was played
R(I,"function repMake(san,s,m){","""/* rep.k = the kind of every move, one letter: o only move, s best move, g good, and i m b as in rep.j. "Only": the best move was played and any other
   loses 10 points of winning chance or more (a mistake at least); taking back on the same square and a move that was forced do not count as such.
   It needs the value of the position without its best move (accOnly), so reports from before (repOld) are completed in the background; their numbers stay */
const repOld=r=>r?.v!==2||r.b==null||r.k==null;
const repKinds=(j,jb)=>[...j].map((x,k)=>{if(x!=='.')return x;const s=jb.s,m=jb.m[k],u=jb.u[k];if(jb.san[k].endsWith('#'))return 's';if(!m||m!==jb.mv[k])return 'g';
  if(!u||u[0]!==m)return 's';const w=v=>k%2?100-accW(v):accW(v);return Math.min(w(s[k]),w(s[k+1]))-w(u[1])>=10?'o':'s';}).join('');
/* ---- the marks of the moves: colour, name (one, many) and drawing. b: PROVISIONAL IMAGE. img/blunder.png is taken from an emoji that looks like Apple's (copyright).
   To change it, replace that file with a free one (see CREDITS.md and TODO.md); nothing else has to change ---- */
const JM={o:['Only move','Only moves','Jugada única','Jugadas únicas','<path d="M12 21V4.500M5.500 10.500L12 4l6.500 6.500"/>'],
  s:['Best move','Best moves','Mejor jugada','Mejores jugadas','<path class="f" d="M12 1.800l3.100 6.600 7.200.9-5.300 5 1.400 7.100L12 17.900l-6.400 3.500L7 14.300l-5.300-5 7.200-.9z"/>'],
  g:['Good move','Good moves','Buena jugada','Buenas jugadas','<path d="M5 13l4.500 4.500L19 7.500"/>'],
  i:['Inaccuracy','Inaccuracies','Imprecisión','Imprecisiones','?!'],m:['Mistake','Mistakes','Error','Errores','?'],b:['Blunder','Blunders','Error grave','Errores graves','']};
const jmName=(k,many)=>JM[k][(LANG==='es'?2:0)+(many?1:0)],jmIn=k=>JM[k][4][0]==='<'?`<svg viewBox="0 0 24 24" aria-hidden="true">${JM[k][4]}</svg>`:JM[k][4];
function repMake(san,s,m,jb){""")
R(I,"return {v:2,b:repB(m,s.length),s:s.map(","const j=san.map((_,i)=>{const l=accLost(s,i);return l>=15?'b':l>=10?'m':l>=5?'i':'.';}).join('');\n  return {v:2,k:repKinds(j,jb),b:repB(m,s.length),s:s.map(")
R(I,"j:san.map((_,i)=>{const l=accLost(s,i);return l>=15?'b':l>=10?'m':l>=5?'i':'.';}).join(''),ph,","j,ph,")
R(I,"AN_N=[1e5,1e6]","AN_N=[1e5,1e6,1e5]")
R(I,"   Unfinished work is kept in ot.anPart","   At the end, where the best move was played, the position is searched once more without that move (AN_N[2], accOnly) to know if it was the only one.\n   Unfinished work is kept in ot.anPart")
R(I,"s:j.s.slice(),d:[...j.d]},","s:j.s.slice(),d:[...j.d],u:{...j.u}},")
R(I,"const g=new Chess(),f=[g.fen()],o=[null],h=[];try{for(const m of t.san){if(!g.move(m))throw 0;f.push","const g=new Chess(),f=[g.fen()],o=[null],h=[],mv=[],can=[];let pv=null;try{for(const m of t.san){const n=g.moves().length,x=g.move(m);if(!x)throw 0;mv.push(x.from+x.to+(x.promotion||''));can.push(n>1&&!(x.captured&&pv?.captured&&pv.to===x.to));pv=x;f.push")
R(I,"let s=[],d=[],b=[];for(const x of accParts())","let s=[],d=[],b=[],u={},base=null;for(const x of accParts())")
R(I,"d=x.d.filter(i=>i<l);}}","d=x.d.filter(i=>i<l);u=Object.fromEntries(Object.entries(x.u||{}).filter(([i])=>+i<n));}}\n"
"  /* a finished report from before: only the last part is missing */\n"
"  {const r=repGet(t.san);if(r&&r.b!=null&&r.k==null){base={rep:r,acc:ACC.val};s=repS(r,t.san);d=s.map((_,i)=>i);b=s.map((_,i)=>{const q=c=>'abcdefgh'[c&7]+((c>>3)+1),a=r.b.charCodeAt(i*2)-48,z=r.b.charCodeAt(i*2+1)-48;if(!(a>=0)||!(z>=0))return '';\n"
"    const m=q(a)+q(z);return mv[i]===m+'q'?m+'q':m;});if(s.length!==f.length){base=null;s=[];d=[];b=[];}}}")
R(I,"ACC.job={key,san:t.san,id:t.id,h,f,o,s,m:b,d:new Set(d),n:0,c:new Map()}","ACC.job={key,san:t.san,id:t.id,h,f,o,s,m:b,d:new Set(d),n:0,c:new Map(),mv,can,u,base}")
R(I,"/* what to look at next: [position, how long], or null when there is nothing left */","""/* the best move was played here and it is not known yet what there was without it (not asked when the game was already lost) */
const accOnly=(j,k)=>!!j.can[k]&&!!j.m[k]&&j.m[k]===j.mv[k]&&j.u[k]?.[0]!==j.m[k]&&accLost(j.s,k)<5&&(k%2?100-accW(j.s[k]):accW(j.s[k]))>=12;
/* what to look at next: [position, how long, move to leave out], or null when there is nothing left */""")
R(I,"return s.length<j.f.length?[s.length,0]:null;}","if(s.length<j.f.length)return [s.length,0];for(let k=0;k<j.mv.length;k++)if(accOnly(j,k))return [k,2,j.m[k]];return null;}")
R(I,"accOp().get(j.h[q[0]]+q[1])","accOp().get(j.h[q[0]]+q[1]+(q[2]||''))")
R(I,"{j.s[q[0]]=v[0];j.m[q[0]]=v[1];if(q[1])j.d.add(q[0]);","{if(q[2])j.u[q[0]]=[q[2],v[0]];else{j.s[q[0]]=v[0];j.m[q[0]]=v[1];if(q[1])j.d.add(q[0]);}")
R(I,"const k={s:j.s.slice(),d:new Set(j.d),o:j.o,f:j.f},out","const k={s:j.s.slice(),d:new Set(j.d),o:j.o,f:j.f,m:j.m,mv:j.mv,can:j.can,u:{...j.u}},out")
R(I,"let v=accV(j,q)?.[0];if(v==null)","let v=accV(j,q)?.[0];if(q[2]){if(v==null)out.push(q);k.u[q[0]]=[q[2],0];continue;}if(v==null)")
R(I,"const val=accOf(j.s),rep=repMake(j.san,j.s,j.m);","const val=j.base?j.base.acc:accOf(j.s),rep=j.base?{...j.base.rep,k:repKinds(j.base.rep.j,j)}:repMake(j.san,j.s,j.m,j);")
R(I,"if(gmRev&&gmRev.san.join(' ')===j.key)drawArrows(lastRows);","if(gmRev&&gmRev.san.join(' ')===j.key){drawArrows(lastRows);repUI();}")
R(I,"return j?.key===k?Math.floor(100*Math.max(0,j.s.length-1)/j.f.length)+'%':'';","if(j?.key!==k)return '';if(j.s.length<j.f.length)return Math.floor(80*Math.max(0,j.s.length-1)/j.f.length)+'%';\n  const n=j.mv.filter((_,i)=>accOnly(j,i)).length,z=Object.keys(j.u).length;return Math.floor(80+19*z/Math.max(1,n+z))+'%';")
R(I,"filter(x=>x&&(x.rep?.v!==2||x.rep.b==null)&&","filter(x=>x&&repOld(x.rep)&&")
R(I,"reports without the best moves (from before) are","reports without the best moves or the kinds of move (from before) are")
R(I,"if(m.size>4000)","if(m.size>6000)")
R(I,"newest last, 4000 at most","newest last, 6000 at most")
R(I,"m.set(j.h[q[0]]+q[1],r)","m.set(j.h[q[0]]+q[1]+(q[2]||''),r)")
R(I,"again(accRest(q[1],performance","again(accRest(q[1]===1?1:0,performance")
R(I,"w.postMessage('go nodes '+AN_N[q[1]]);","w.postMessage('go nodes '+AN_N[q[1]]+(q[2]?' searchmoves '+new Chess(j.f[q[0]]).moves({verbose:true}).map(x=>x.from+x.to+(x.promotion||'')).filter(x=>x!==q[2]).join(' '):''));")
R(I,"if(rep){if(!gmEval?.done){gmEval={scores:repS(rep,san),done:true};gmEvalDraw();}return;}","if(rep){if(!gmEval?.done){gmEval={scores:repS(rep,san),done:true};gmEvalDraw();}\n    if(repOld(rep)&&!accIsFg(san)&&!ACC.bad.has(san.join(' ')))accFg(san,()=>gmRev?.san===san&&gmOnMain()&&!engQuiet(),()=>{if(gmRev?.san===san)repUI();});return;}")
R(I,"if(a&&repGet(g.accS))put(a);else{put(null);","const old=a&&repGet(g.accS);if(old)put(a);if(!old||repOld(old)){if(!old)put(null);")
# both copies of a game: the more complete report wins
R(I,"(y.rep?.v!==2||x.rep.b&&!y.rep.b)){z.rep=x.rep;z.acc=x.acc;}else if(y.rep?.b&&!z.rep?.b)","(y.rep?.v!==2||x.rep.b&&!y.rep.b||x.rep.k&&!y.rep.k)){z.rep=x.rep;z.acc=x.acc;}else if(y.rep?.b&&!z.rep?.b||y.rep?.k&&!z.rep?.k)")
R('account.js',"(y.rep?.v!==2||x.rep.b&&!y.rep.b)","(y.rep?.v!==2||x.rep.b&&!y.rep.b||x.rep.k&&!y.rep.k)")
# ---- the report
R(I,"cnt=(t,x,c)=>{const f=s=>rep?repN(rep,s,x):null,h=s=>{const n=f(s);return `<b class=\"${n?c:'z'}\">${n??'·'}</b>`;};return h(left)+`<span>${t}</span>`+h(R);},",
 "cnt=x=>{const f=s=>!rep||!rep.k&&/[osg]/.test(x)?null:[...(rep.k||rep.j)].filter((y,i)=>y===x&&i%2===k(s)).length,h=s=>{const n=f(s);return `<b class=\"${n?'':'z'}\">${n??'·'}</b>`;};return h(left)+`<span class=\"jl\"><i class=\"jm jm-${x}\">${jmIn(x)}</i>${jmName(x,1)}</span>`+h(R);},")
R(I,"cnt(L('Inaccuracies','Imprecisiones'),'i','cI')+cnt(L('Mistakes','Errores'),'m','cM')+cnt(L('Blunders','Errores graves'),'b','cB')+\n    (rep?part(","'<hr>'+[...'osgimb'].map(cnt).join('')+\n    (rep?'<hr>'+part(")
R(I,"const repN=(rep,c,k)=>[...rep.j].filter((x,i)=>x===k&&i%2===(c==='w'?0:1)).length;\n","")
# ---- the marks on the board
R(I,"if(san===gmRev.san[k])REP.res[id]='bad';","if(san===gmRev.san[k])REP.res[id]=repGet(gmRev.san)?.j[k]||'m';")
R(I,".san===san;}catch(e){}})())REP.res[id]='ok';",".san===san;}catch(e){}})())REP.res[id]='s';")
R(I,"promotion:u[4]}).san===san)REP.res[id]='ok';}catch","promotion:u[4]}).san===san)REP.res[id]='s';}catch")
R(I,"REP.res[id]=lost>=10||lost>=accLost(s,k)-1?'bad':lost>=5?'mid':'ok';repUI();","REP.res[id]=g.isCheckmate()?'s':lost>=15?'b':lost>=10?'m':lost>=5?'i':'g';repUI();")
R(I,"once, with the report's own limits: green tick (loses under 5 points of winning chance), red cross (as bad as the one played, or 10 or more), ?! in between.","once, with the report's own limits and the same marks as the moves of the game (JM).")
R(I,"$('#repMv').hidden=true;}\nfunction repAt","jmOff();}\n/* the mark on the board: over the square of the move, which is painted in its colour, and the one it came from more softly */\nfunction jmOff(){$('#repMv').hidden=true;boardEl.querySelectorAll('.rk').forEach(e=>e.classList.remove('rk','rkf','rk-o','rk-s','rk-g','rk-i','rk-m','rk-b'));}\nfunction repAt")
R(I,"repNav.hidden=!REP.on;const tag=$('#repMv');boardEl.querySelectorAll('.rOk,.rBad').forEach(e=>e.classList.remove('rOk','rBad'));if(!REP.on){tag.hidden=true;return;}","repNav.hidden=!REP.on;const tag=$('#repMv');jmOff();if(!REP.on){jmGame();return;}")
R(I,"const pre=ply===k&&repBase();if(!pre&&(ply!==k+1||!repBase())){tag.hidden=true;return;}\n  const mv=pre?gmRev.san[k]:line[k],own=!pre&&(mv!==gmRev.san[k]||REP.hand===ply);if(own&&","const pre=ply===k&&repBase();if(!pre&&(ply!==k+1||!repBase()||line[k]===gmRev.san[k])){jmGame();return;}\n  const mv=pre?gmRev.san[k]:line[k],own=!pre;if(own&&")
i=F[I].index("  const q=own?REP.res[k+mv]||(ENG.dead");e=F[I].index("function gmEvalRun(){",i)
F[I]=F[I][:i]+"""  if(own){const q=REP.res[k+mv]||(ENG.dead?'':'wait');if(q)jmPut(q,k);return;}
  tag.hidden=false;tag.className=t||'';tag.textContent=mv+(t==='b'?'??':t==='m'?'?':'?!');tag.setAttribute('aria-label',mv);jmAt(new Chess(cur().fen()).move(mv).from,1,1.6);}
function jmAt(sq,dx,top){const tag=$('#repMv'),f='abcdefgh'.indexOf(sq[0]),r=+sq[1],x=orient==='w'?f:7-f,y=orient==='w'?8-r:r-1,half=tag.offsetWidth/2/(boardEl.clientWidth||1)*100;tag.style.left=Math.min(100-half,(x+1)*12.5-dx)+'%';tag.style.top=Math.max(y*12.5,top)+'%';}
/* q = the kind of the move number i of the line on the board, or 'wait' */
function jmPut(q,i){const tag=$('#repMv'),h=games().hist[i];if(!h)return;tag.hidden=false;tag.className='own jm jm-'+q;tag.innerHTML=q==='wait'?'…':jmIn(q);tag.setAttribute('aria-label',q==='wait'?'':jmName(q));
  if(q!=='wait')[[h.from,'rkf'],[h.to,'']].forEach(([s,c])=>boardEl.querySelector(`.sq[data-s="${s}"]`)?.classList.add('rk','rk-'+q,...(c?[c]:[])));jmAt(h.to,1.5,2);}
/* the move of the game that has just been played, in the review screen */
function jmGame(){if(!GRV.on||!ply||!gmOnMain())return;const r=repGet(gmRev.san),q=r&&(r.k||r.j)[ply-1];if(q&&q!=='.')jmPut(q,ply-1);}
"""+F[I][e:]
R(I,"box.hidden=!GRV.on;/* css","box.hidden=!GRV.on;if(box.hidden)jmOff();/* css")
# ---- styles
i=F[I].index("#repMv.own svg{width:78%");e=F[I].index("\n",i)
F[I]=F[I][:i]+"""#repMv.own{background:var(--jm,#6b6864)}#repMv.jm-b{width:max(23px,6.200cqw);height:max(23px,6.200cqw)}
/* the marks of the moves (JM): colour --jm, and --rk for the squares */.jm{--jm:#6b6864;display:inline-grid;place-items:center;flex:none;box-sizing:border-box;width:18px;height:18px;border-radius:50%;background:var(--jm);color:#fff;font-style:normal;font-weight:800;font-size:11px;line-height:1;letter-spacing:-.3px}.jm svg{width:74%;height:74%;fill:none;stroke:#fff;stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round}.jm svg .f{fill:#fff;stroke:none}
.jm-o,.rk-o{--jm:#7c5ce0;--rk:124,92,224}.jm-s,.rk-s{--jm:#3f8a2b;--rk:63,138,43}.jm-g,.rk-g{--jm:#5f9e34;--rk:97,176,62}.jm-i,.rk-i{--jm:#2f86c9;--rk:47,134,201}.jm-m,.rk-m{--jm:#cf7a14;--rk:225,135,30}.jm-b,.rk-b{--jm:#d5342a;--rk:224,50,40}
/* provisional image, see JM */.jm-b{background:var(--jm) url(img/blunder.png) center/auto 77% no-repeat!important}
.sq.rk{--ra:.72;background:linear-gradient(rgba(var(--rk),var(--ra)),rgba(var(--rk),var(--ra))),var(--lt)}.sq.d.rk{background:linear-gradient(rgba(var(--rk),var(--ra)),rgba(var(--rk),var(--ra))),var(--dk)}.sq.rk.rkf{--ra:.45}
.repT hr{grid-column:1/-1;width:100%;height:1px;margin:5px 0;border:0;background:var(--line)}.repT .jl{justify-self:start;display:flex;align-items:center;gap:8px;line-height:22px;color:var(--ink)}"""+F[I][e:]
R(I,'.cI{color:#5fb0f0}.cM{color:#f0a33a}.cB{color:#f0645a}','')
R('sw.js',"'snd/womp.wav',","'snd/womp.wav','img/blunder.png',")
for f,s in F.items():(r/f).write_text(s,'utf8',newline='\n')
