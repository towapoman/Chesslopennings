# Going through the errors: the bad move on the board with its arrow, and Retry. python patch_retry.py <index.html>
import sys
p=sys.argv[1];s=open(p,encoding='utf8',newline='').read()
cr='\r\n' in s;s=s.replace('\r\n','\n')
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]);s=s.replace(a,b)
def cut(a,z,b):
    global s
    assert s.count(a)==1,a[:90];i=s.index(a);j=s.index(z,i);s=s[:i]+b+s[j:]
r("const REP={on:false,i:0,list:[],show:false,hand:0,res:{}};","const REP={on:false,list:[],show:'',k:-1,res:{}};")
r("navMove=true;REP.hand=0;","navMove=true;")
r("#repMv.m{background:#cf7a14}#repMv.i{background:#2f86c9}","")
r("#repNav svg{flex:none}","#repNav svg{flex:none}#grvB #repNav [data-r=t]:disabled{opacity:.4}")
r("#repNav{flex:1;min-width:0;display:flex;gap:8px}","#repNav{flex:1;min-width:0;display:flex;flex-wrap:wrap;gap:8px}#repNav .rT{flex:1 1 100%;min-width:0;display:flex;gap:8px}")
r("@media(max-width:350px){#repNav","@media(max-height:500px) and (orientation:landscape){#repNav .rT{flex:1 1 auto}#grvB #repNav .rT button{padding:2px 9px}#grvB #repNav .rS{flex:none}#grvB #repNav .rT .rS>button{width:30px;padding:0}#repNav .rS>span{padding:0 2px}}@media(max-width:350px){#repNav")
r("/* the evaluation graph can be taken away */","/* going through the errors: two rows of buttons */@media(orientation:portrait),(max-width:560px){body.grv.repOn .wrap{padding-bottom:calc(126px + env(safe-area-inset-bottom))}}@media(max-width:560px) and (min-height:700px){body.grv.repOn #nav{bottom:calc(112px + env(safe-area-inset-bottom))}body.grv.repOn .wrap{padding-bottom:calc(174px + env(safe-area-inset-bottom))}}\n/* the evaluation graph can be taken away */")
r("repNav.innerHTML=`<button","repNav.innerHTML=`<div class=\"rT\"><button")
r("'Ocultar jugada'):L('Best move','Mejor jugada')}</span></button>`","'Ocultar jugada'):L('Best move','Mejor jugada')}</span></button></div>`")
cut("  /* going through the errors: no hints,","  if((arrEff()==='off'&&!REP.on)","""  /* going through the errors: no hints, only where the bad move on the board came from, in the colour of the error, and the best move (green) when asked for */
  let col=null;if(REP.on){mv=[];col=[];if(REP.show===pos.fen()){const l=best||ENG.fen===pos.fen()&&ENG.lines[0]?.pv[0];if(l){mv.push(uci(l));col.push('#22b14c');}}
    else if(repBad()){mv.push({made:games().hist[ply-1]});col.push({b:'#f0645a',m:'#f0a33a',i:'#5fb0f0'}[repGet(gmRev.san).j[ply-1]]);}}
""")
r("let m;try{m=new Chess(pos.fen()).move(r);}catch(e){return;}\n    const [x1,y1]","let m=r.made;if(!m)try{m=new Chess(pos.fen()).move(r);}catch(e){return;}\n    const [x1,y1]")
cut("/* going through the errors: each stop is","   The controls take the place","""/* going through the errors: each stop is the bad move, made on the board, with its mark and an arrow from where the piece was (owner's choice). Retry takes it back and
   the player tries another: the engine judges it once, with the report's own limits and the same marks as the moves of the game (JM).
   Everything goes by the move on the board, however it was reached (buttons or arrows): the number of the error, Retry and Best move.
""")
cut("const repK=()=>","function repOff()","""/* the move of the game that the board is about: the last one played, the one being tried again (REP.k = taken back, waiting for another) or, in a side line, the one it replaces */
function repM(){if(gmOnMain())return ply===REP.k?ply:ply-1;let i=0;while(i<gmRev.san.length&&line[i]===gmRev.san[i])i++;return i;}
const repBad=()=>gmOnMain()&&ply!==REP.k&&REP.list.includes(ply-1);
/* is move k one to try again? With no player of your own in the game, any but the answer to an error */
const repOwn=k=>gmRev.me?k%2===(gmRev.me==='w'?0:1):!REP.list.includes(k-1);
/* what Retry takes back: the move on the board or, if it is the rival's, your last one. -1 = nothing */
function repBack(){const m=repM(),on=gmOnMain();if(on&&ply===REP.k)return -1;const k=(on&&!gmRev.me)||repOwn(m)?m:m-1;return k<base0(gmRev.san)?-1:k;}
""")
r("REP.on=REP.show=false;document.body.classList.remove('repOn')","REP.on=false;REP.show='';REP.k=-1;document.body.classList.remove('repOn')")
cut("function repAt()","function repStart()","""function repAt(n){setLine(gmRev.san.slice(),n);sel=null;$('#bnote').classList.remove('on');render();}
function repGo(d){if(!gmRev)return;const m=repM(),k=d>0?REP.list.find(x=>x>m):REP.list.filter(x=>x<m).pop();if(k==null)return;REP.show='';REP.k=-1;repAt(k+1);}
function repRetry(){const k=repBack();if(k<0)return;REP.show='';REP.k=k;repAt(k);}
/* the best move: instead of the bad one (or of the one just tried), taking it back, or else of the position on the board, without leaving it */
function repBest(){if(REP.show===cur().fen()){REP.show='';render();return;}if(repBad()||!gmOnMain()&&ply===repM()+1){const k=repM();REP.k=repOwn(k)||repBad()?k:-1;repAt(k);}REP.show=cur().fen();render();}
""")
r("document.body.classList.add('repOn');repGo(0);scrollTo(0,0);}","document.body.classList.add('repOn');REP.show='';REP.k=-1;repAt(REP.list[0]+1);scrollTo(0,0);}")
cut("/* a move made by hand at the stop:","  else if(ENG.fen===fen&&l&&l.d>=14)","""/* another move instead of the one of the game: known at once if it is the engine's first choice; if not, repJudge says when the search ends */
function repTry(san){if(!gmOnMain())return;const k=ply,id=k+san,l=ENG.lines[0],fen=cur().fen();if(repOwn(k))REP.k=k;if(REP.res[id]||san===gmRev.san[k])return;
  if(gmBest()&&(()=>{const u=gmBest();try{return new Chess(fen).move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}).san===san;}catch(e){}})())REP.res[id]='s';
""")
r("function repJudge(){const k=repK(),san","function repJudge(){if(!gmRev||gmOnMain())return;const k=repM(),san")
r("rep=gmRev&&repGet(gmRev.san);if(!rep||ply!==k+1||!repBase()||san===gmRev.san[k]||REP.res[id])return;","rep=repGet(gmRev.san);if(!rep||ply!==k+1||REP.res[id])return;")
r("else if(b.dataset.r==='s'){REP.show=!(REP.show&&gmOnMain()&&ply===repK());repAt();}else repGo(REP.i+(+b.dataset.r));","else if(b.dataset.r==='s')repBest();else if(b.dataset.r==='t')repRetry();else repGo(+b.dataset.r);")
r("jmOff();if(!REP.on){jmGame();return;}\n  const k=REP.list[REP.i],t=repGet(gmRev.san)?.j[k],L=prText","jmOff();if(!REP.on){jmGame();return;}\n  const main=gmOnMain();if(main&&ply!==REP.k&&ply!==REP.k+1)REP.k=-1;\n  const k=repM(),n=REP.list.filter(x=>x<=k).length||1,show=REP.show===cur().fen(),re=repBack()>=0,L=prText")
r("""title="${L('Previous mistake','Error anterior')}"${REP.i?'':' disabled'}>""","""title="${L('Previous mistake','Error anterior')}"${REP.list[0]<k?'':' disabled'}>""")
r("${L('Mistake','Error')} ${REP.i+1} ${L","${L('Mistake','Error')} ${n} ${L")
r("""${REP.i<REP.list.length-1?'':' disabled'}>""","""${REP.list.some(x=>x>k)?'':' disabled'}>""")
r("""</button></div><button data-r="s" class="${REP.show?'':'pri'}" aria-pressed="${REP.show}">""","""</button></div></div><div class="rT"><button data-r="t" class="pri"${re?'':' disabled'}>${sv('M4 4v6h6M4.6 10a8 8 0 1 1-.4 4.5')}<span>${L('Retry','Reintentar')}</span></button><button data-r="s" aria-pressed="${show}">""")
r("<span>${REP.show?L('Hide move'","<span>${show?L('Hide move'")
cut("  /* over the piece: the label of the bad move,","function jmAt(","""  /* the mark: of the move of the game or, on another tried instead, how good it is. None while waiting for that try */
  if(main){if(ply!==REP.k)jmGame();return;}
  if(ply!==k+1)return;const id=k+line[k];if(!REP.res[id]&&cur().isGameOver()){repJudge();return;}
  const q=REP.res[id]||(ENG.dead?'':'wait');if(q)jmPut(q,k);}
""")
r("#grvB #repNav .rS{flex:none}#grvB #repNav .rS>button{width:36px}","#grvB #repNav .rS>button{width:36px}")
assert 'REP.i' not in s and 'repK(' not in s and 'repBase' not in s and 'REP.hand' not in s
open(p,'w',encoding='utf8',newline='').write(s.replace('\n','\r\n') if cr else s)
