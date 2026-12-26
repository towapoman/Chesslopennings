# The mistakes are gone through in the review itself, not on a screen of their own. python dev/patch_one_review.py <index.html>
import sys
f=sys.argv[1];s=open(f,encoding='utf-8',newline='').read()
s=s.replace('\r\n','\n')
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]);s=s.replace(a,b)
# css
r('body.repOn #gmClk,body.repOn.noEbar #eng{display:none!important}','body.grv.noEln.noEbar #eng{display:none!important}')
a=s.index('#repNav{flex:1;min-width:0;');z=s.index('#grvB #repNav .rS>button{width:28px}}',a)+len('#grvB #repNav .rS>button{width:28px}}')
s=s[:a]+'''#grvB{flex-wrap:wrap}#grvB>.rT{flex:1 1 100%;min-width:0;display:flex;gap:8px}#repNav[hidden],#repMv[hidden]{display:none}#repNav .rS{flex:1.8;min-width:0;display:flex;align-items:center;border-radius:6px;background:#3c3a37}#repNav .rS>span{flex:1;min-width:0;text-align:center;font-size:14px;font-weight:700;white-space:nowrap;font-variant-numeric:tabular-nums}#grvB .rT button{display:flex;align-items:center;justify-content:center;gap:7px}#grvB #repNav .rS>button{flex:none;width:46px;padding:0;background:transparent}#grvB #repNav .rS>button:hover:not(:disabled){background:#4a4744}#repNav .rS>button:disabled{opacity:.3}#grvB .rT svg{flex:none}#grvB .rT>button:disabled{opacity:.4}#grvB .rT>button[hidden]{display:none}#grvB:has(#grvZ:not([hidden])) .rT>button{font-size:12.5px}@media(max-width:560px){#grvB .rT button{gap:5px}#grvB .rT svg{width:18px}#grvB #repNav .rS>button{width:40px}}@media(max-width:380px){#grvB .rT>button{font-size:13px}#grvB #grvS svg{display:none}#grvB #repNav .rS>button{width:32px}}'''+s[z:]
r('/* going through the errors: two rows of buttons */','/* two rows of buttons */')
r('body.grv .wrap{padding-bottom:calc(74px + env(safe-area-inset-bottom))}','')
r('body.grv #nav{position:fixed;left:0;right:0;bottom:calc(60px + env(safe-area-inset-bottom))','body.grv #nav{position:fixed;left:0;right:0;bottom:calc(112px + env(safe-area-inset-bottom))')
r('body.grv .wrap{padding-bottom:calc(122px + env(safe-area-inset-bottom))}}','}')
r('body.grv.repOn .wrap{padding-bottom:calc(126px','body.grv .wrap{padding-bottom:calc(126px')
r('body.grv.repOn #nav{bottom:calc(112px + env(safe-area-inset-bottom))}body.grv.repOn .wrap','body.grv .wrap')
# markup
r('<div id="grvB" hidden><button id="grvP"></button><button id="grvO"></button><button id="grvZ" hidden></button><button id="grvE" class="pri"></button><div id="repNav" hidden></div></div>',
  '<div id="grvB" hidden><div id="repNav" class="rT" hidden></div><div class="rT"><button id="grvS" data-r="s" class="pri"></button><button id="grvP"></button><button id="grvO"></button><button id="grvZ" hidden></button></div></div>')
i=s.index('<label class="egS" id="grfL">');j=s.index('</div></div></div>',i);g=s[i:j];s=s[:i]+'</div></div><div id="egR" class="egG">'+g+'</div></div>'+s[j+18:]
# state
r("const REP={on:false,list:[],k:-1,res:{},bm:null/* see repBest */};","const REP={list:[],k:-1,res:{},bm:null/* see repBest */,put:false};")
r("if(san.includes('#')&&!REP.on&&","if(san.includes('#')&&!REP.put&&")
r("if(REP.on)repTry(san);","if(GRV.on)repTry(san);")
r("grvTop();if(REP.on)repUI();","grvTop();if(GRV.on)repUI();")
i=s.index("/* what the engine shows: the Engine button (#bEng;");j=s.index("const engPz=",i)
s=s[:i]+'''/* what the engine shows: the Engine button (#bEng; #pzEngB when analysing a puzzle) opens #engMenu. One switch for everything the engine says, with a memory for the board;
   in the review it is off whenever a game is opened (it would give away the answer to your mistakes; owner's choice). Off, the options below keep what was chosen.
   The graph and the marks come from the game's report, not from this switch: they have their own. The classes noEln, noEbar and noGrf of <body> say what is hidden now */
const EP={board:ls.get('ot.eng')!=='0',rv:false,eln:ls.get('ot.eln')!=='0',ebar:ls.get('ot.ebar')!=='0',grf:ls.get('ot.grf')!=='0',mk:ls.get('ot.mks')!=='0'};
'''+s[j:]
r("engPz()?'board':REP.on?'rep':GRV.on?'rv':'board'","!engPz()&&GRV.on?'rv':'board'")
r("B.toggle('noGrf',!on||!EP.grf)","B.toggle('noGrf',!EP.grf)")
r("$('#grfL').hidden=$('#mkL').hidden=z||!GRV.on||REP.on;","$('#egR').hidden=z||!GRV.on;")
r("if(c==='rep')EP.at=repErr();else ls.set(c==='rv'?'ot.rvEng':'ot.eng',v?'1':'0');","if(c==='board')ls.set('ot.eng',v?'1':'0');")
r("/* going through the errors: no hints unless the engine is on, only","/* the review: no hints unless the engine is on, only")
r("if(REP.on){const x=[];col=[];","if(GRV.on&&gmRev){const x=[];col=[];")
# engine
r("if(REP.on&&end){repJudge()","if(GRV.on&&end){repJudge()")
r("if(REP.on||arrEff()==='eng')drawArrows","if(arrEff()==='eng')drawArrows",3)
r("/* is anything of the engine on show? If not, it does not run */\nconst engUse=()=>REP.on||","/* is anything of the engine on show, or is it needed to judge a move of your own in the review or to find the best one? If not, it does not run */\nconst engUse=()=>GRV.on&&!!gmRev&&(!gmOnMain()||!!REP.bm&&!REP.bm.fen)||")
r("const kept=!REP.on&&engMem().get(engKey(fen));if(kept){engStop();ENG.fen=fen;ENG.lines=kept;engDraw();","const kept=engMem().get(engKey(fen));if(kept){engStop();ENG.fen=fen;ENG.lines=kept;engDraw();if(GRV.on)setTimeout(repJudge);")
r("gmEval=null;if(REP.on)repOff();","gmEval=null;EP.rv=false;repOff();")
r("if(gmOnMain()){gmEvalDraw();repUI();}}","if(gmOnMain())gmEvalDraw();repUI();}")
# going through the errors
i=s.index("/* going through the errors: each stop");j=s.index("const repNav=",i)
s=s[:i]+'''/* the mistakes, in the review itself (owner's choice; it used to be a screen of its own): arrows that go from one to the next, always there. Each stop is the bad move, made on
   the board, with its mark and an arrow from where the piece was. Retry takes it back and the player tries another: the engine judges it once, with the report's own limits and the
   same marks as the moves of the game (JM), also with the engine's switch off.
   Everything goes by the move on the board, however it was reached (buttons or arrows): the number of the mistake, Retry and Best move */
'''+s[j:]
i=s.index("const repErr=()=>");j=s.index("const repBad=",i);s=s[:i]+s[j:]
r("function repOff(){REP.on=false;EP.rep=false;REP.bm=null;REP.k=-1;document.body.classList.remove('repOn');repNav.hidden=true;jmOff();engUI();}","function repOff(){REP.bm=null;REP.k=-1;REP.res={};REP.list=[];jmOff();engUI();}")
r("play(m.san);REP.k=repOwn","REP.put=true;try{play(m.san);}finally{REP.put=false;}REP.k=repOwn")
r("if(REP.on&&b&&!b.fen","if(GRV.on&&b&&!b.fen")
i=s.index("function repStart(){");j=s.index("\n",i)
s=s[:i]+"/* from the report at the end of a game: the review, at the first mistake */\nfunction repStart(){const rep=gmRev&&repGet(gmRev.san);if(!rep)return;if(!GRV.on)grvOn(GRV.from);const l=repErrs(rep,gmRev.me);if(l.length){REP.k=-1;repAt(l[0]+1);}scrollTo(0,0);}"+s[j:]
r("function repJudge(){if(!gmRev||gmOnMain())return;","function repJudge(){if(!GRV.on||!gmRev||gmOnMain())return;")
i=s.index("document.addEventListener('click',e=>{if(e.target.closest('#grvP'))");j=s.index("function repUI(){",i)
s=s[:i]+"document.addEventListener('click',e=>{if(e.target.closest('#grvP'))repOpen();\n  else{const r=e.target.closest('#grvB [data-r]')?.dataset.r;if(r==='s')repBest();else if(r==='t')repRetry();else if(r)repGo(+r);}});\n"+s[j:]
i=s.index("function repUI(){");j=s.index("function jmAt(",i)
s=s[:i]+'''function repUI(){
  if(!$('#repOv').hidden)$('#repB').innerHTML=repHTML(repArgs());grvBtn();
  jmOff();if(!GRV.on||!gmRev)return;
  if(REP.bm&&!REP.bm.fen&&(ply!==REP.bm.k||line!==REP.bm.line))REP.bm=null;
  const main=gmOnMain(),rep=repGet(gmRev.san);if(main&&ply!==REP.k&&ply!==REP.k+1)REP.k=-1;REP.list=rep?repErrs(rep,gmRev.me):[];
  const k=repM(),N=REP.list.length,n=REP.list.indexOf(k)+1,show=repShown(),re=repBack()>=0,L=prText,sv=d=>`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  /* the number, only on a mistake; anywhere else, how many there are */
  repNav.hidden=gmRev.san.length<4;const go=(d,on,t)=>`<button data-r="${d}" aria-label="${t}" title="${t}"${on?'':' disabled'}>${sv(d<0?'M15 6l-6 6 6 6':'M9 6l6 6-6 6')}</button>`;
  repNav.innerHTML=`<div class="rS">${go(-1,REP.list[0]<k,L('Previous mistake','Error anterior'))}<span>${!rep?L('Analyzing…','Analizando…')+' <i class="repPc">'+accPct()+'</i>':!N?L('No mistakes','Sin errores'):n?`${L('Mistake','Error')} ${n} ${L('of','de')} ${N}`:`${N} ${N===1?L('mistake','error'):L('mistakes','errores')}`}</span>${go(1,REP.list.some(x=>x>k),L('Next mistake','Error siguiente'))}</div><button data-r="t"${re?'':' disabled'}>${sv('M4 4v6h6M4.6 10a8 8 0 1 1-.4 4.5')}<span>${L('Retry','Reintentar')}</span></button>`;
  const b=$('#grvS');b.disabled=!show&&repLast()<base0(line);b.setAttribute('aria-pressed',show);b.innerHTML=`${sv('M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2h5.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z')}<span>${show?L('Hide move','Ocultar jugada'):L('Best move','Mejor jugada')}</span>`;
  /* the mark: of the move of the game or, on another tried instead, how good it is. None while waiting for that try */
  if(!EP.mk)return;
  if(main){if(ply!==REP.k)jmGame();return;}
  if(show){jmPut('s',ply-1);return;}
  if(ply!==k+1||!rep)return;const id=k+line[k];if(!REP.res[id]&&(cur().isGameOver()||!ENG.busy&&ENG.fen===cur().fen()&&ENG.lines[0])){repJudge();if(REP.res[id])return;}
  const q=REP.res[id]||(ENG.dead?'':'wait');if(q)jmPut(q,k);}
'''+s[j:]
r("if(!REP.on&&!(EP.mk&&engSt()))return;if(!GRV.on","if(!EP.mk||!GRV.on")
r("{if(REP.on)repOff();if(GRV.on)grvSet(false);}","{if(GRV.on)grvSet(false);}")
r("/* css hides it while going through the errors; in a side line it stays as it was */","/* in a side line it stays as it was */")
# the review
i=s.index("function grvBtn(){");j=s.index("function grvSet(",i)
s=s[:i]+'''function grvBtn(){$('#grvB').hidden=!GRV.on;if(!GRV.on)return;
  $('#grvP').textContent=prText('Game report','Informe de la partida');$('#grvP').hidden=gmRev.san.length<4;$('#grvO').textContent=prText('Open on board','Abrir en el tablero');$('#grvZ').hidden=!GRV.from?.pz;$('#grvZ').textContent=prText('Back to puzzle','Volver al puzle');}
'''+s[j:]
r("if(!on&&REP.on)repOff();","if(!on)repOff();")
r("/* Back: errors -> review -> where it was opened;","/* Back: review -> where it was opened;")
r("  if(REP.on){repOff();render();return true;}\n","")
r("$('#grvE').onclick=()=>repStart();","")
# one "Analyzing…" is enough: the one beside the arrows, with its percentage
r("gmEval?.failed?L('Evaluation unavailable','Evaluación no disponible'):\n    gmEval?.done?'':L('Analyzing…','Analizando…');","gmEval?.failed?L('Evaluation unavailable','Evaluación no disponible'):'';")
# on a phone on its side, Review > also in a side line of the game, like upright
r("if(l&&!GRV.on&&gmRev&&!drill&&gmOnMain())o.insert","if(l&&!GRV.on&&gmRev&&!drill&&(gmOnMain()||document.body.classList.contains('gmPl')))o.insert")
for x in ('REP.on','repOn','EP.rep','EP.at','grvE','repErr()'):assert x not in s,x
open(f,'w',encoding='utf-8',newline='').write(s)
