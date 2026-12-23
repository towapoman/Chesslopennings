# Going through the errors: Best move plays the best move in place of the last one made. python patch_bestplay.py <index.html>
import sys
p=sys.argv[1];s=open(p,encoding='utf8',newline='').read()
cr='\r\n' in s;s=s.replace('\r\n','\n')
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]);s=s.replace(a,b)
r("const REP={on:false,list:[],show:'',k:-1,res:{}};","const REP={on:false,list:[],k:-1,res:{},bm:null/* see repBest */};")
a=s.index("if(REP.show===pos.fen()){const l=best");b=s.index("else if(repBad())",a)
s=s[:a]+"if(repShown())mv.push({made:games().hist[ply-1]}),col.push('#22b14c');\n    "+s[b:]
r("the best move (green) when asked for */","the best move (green) when it has been put in its place */")
r("REP.on=false;REP.show='';REP.k=-1;","REP.on=false;REP.bm=null;REP.k=-1;")
r("function repAt(n){","function repAt(n){REP.bm=null;")
r("REP.show='';","",3+1)
a=s.index("/* the best move: instead of the bad one");b=s.index("function repStart()",a)
s=s[:a]+"""/* Best move: takes back the last move made, by whichever side, and plays the best one there, with a green arrow from where the piece was (owner's choice).
   REP.bm = {line, ply: the position it was asked for in, to go back to; k: the move replaced; fen: the position it leaves, '' while the engine looks for it} */
const repShown=()=>!!REP.bm&&ply===REP.bm.k+1&&REP.bm.fen===cur().fen(),repLast=()=>gmOnMain()&&ply===REP.k?ply:ply-1;
function repBest(){const b=REP.bm;if(repShown()){REP.bm=null;REP.k=b.rk;line=b.line;ply=b.ply;sel=null;render();return;}
  const k=repLast();if(k<base0(line))return;const at=ply;REP.bm={line,ply,k,rk:REP.k,fen:''};ply=k;
  const u=gmBest()||engMem().get(engKey(cur().fen()))?.[0]?.pv[0];if(!u&&ENG.dead){REP.bm=null;ply=at;return;}
  sel=null;$('#bnote').classList.remove('on');if(u)repPut(u);else{REP.k=k;render();}}
function repPut(u){const b=REP.bm,g=new Chess(cur().fen()),main=gmOnMain();let m;try{m=g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});}catch(e){REP.bm=null;render();return;}
  b.fen=g.fen();if(main)REP.res[b.k+m.san]='s';play(m.san);REP.k=repOwn(b.k)||REP.list.includes(b.k)?b.k:-1;}
/* the engine has finished: was it looking for the best move? Moving on meanwhile forgets it */
function repFound(){const b=REP.bm,u=ENG.lines[0]?.pv[0];if(REP.on&&b&&!b.fen&&ply===b.k&&line===b.line&&ENG.fen===cur().fen()&&u)repPut(u);}
"""+s[b:]
r("if(REP.on&&end)repJudge();","if(REP.on&&end){repJudge();setTimeout(repFound);}")
r("  const main=gmOnMain();if(main&&ply!==REP.k","  if(REP.bm&&!REP.bm.fen&&(ply!==REP.bm.k||line!==REP.bm.line))REP.bm=null;\n  const main=gmOnMain();if(main&&ply!==REP.k")
r("show=REP.show===cur().fen(),","show=repShown(),")
r("""<button data-r="s" aria-pressed="${show}">""","""<button data-r="s" aria-pressed="${show}"${show||repLast()>=base0(line)?'':' disabled'}>""")
r("#grvB #repNav [data-r=t]:disabled{opacity:.4}","#grvB #repNav :is([data-r=t],[data-r=s]):disabled{opacity:.4}")
r("  if(main){if(ply!==REP.k)jmGame();return;}\n","  if(main){if(ply!==REP.k)jmGame();return;}\n  if(show){jmPut('s',ply-1);return;}\n")
assert 'REP.show' not in s
open(p,'w',encoding='utf8',newline='').write(s.replace('\n','\r\n') if cr else s)
