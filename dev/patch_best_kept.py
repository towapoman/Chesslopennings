# The analysis of a game keeps the best move of each position (rep.b), and its arrow is drawn from there: fixed from the first moment.
# usage: python patch_best_kept.py <index.html> ...
import sys
R=[
("  if(arrEff()==='eng'){const fen=pos.fen();mv=(ENG.fen===fen?ENG.lines.filter(Boolean):[]).map(l=>({from:l.pv[0].slice(0,2),to:l.pv[0].slice(2,4),promotion:l.pv[0][4]}));}",
 "  const best=gmBest(),uci=u=>({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});\n"
 "  /* a best move already known from the game's analysis is drawn at once and stays; the others join it when the engine has finished */\n"
 "  if(arrEff()==='eng'){let u=(ENG.fen===pos.fen()?ENG.lines.filter(Boolean):[]).map(l=>l.pv[0]);if(best)u=[best,...(ENG.mem.get(ENG.fen)===ENG.lines?u.filter(x=>x!==best):[])];mv=u.map(uci);}"),
("const l=REP.show&&ENG.fen===pos.fen()&&ENG.lines[0];","const l=REP.show&&(best||ENG.fen===pos.fen()&&ENG.lines[0]?.pv[0]);"),
("if(l){mv.push({from:l.pv[0].slice(0,2),to:l.pv[0].slice(2,4),promotion:l.pv[0][4]});col.push('#22b14c');}","if(l){mv.push(uci(l));col.push('#22b14c');}"),
("const ENG={w:null,","const ENG={mem:new Map(),w:null,"),
("if(REP.on&&!ENG.next&&!ENG.drop)repJudge();ENG.busy=false;ENG.drop=false;",
 "const end=!ENG.next&&!ENG.drop;if(REP.on&&end)repJudge();ENG.busy=false;ENG.drop=false;\n"
 "    /* finished searches are kept: coming back to a position shows the same, without thinking again */\n"
 "    if(end&&ENG.fen&&ENG.lines[0]){ENG.mem.set(ENG.fen,ENG.lines);if(ENG.mem.size>300)ENG.mem.delete(ENG.mem.keys().next().value);if(REP.on||arrEff()==='eng')drawArrows(lastRows);}\n    "),
("  ENG.at=performance.now()+(gmOnMain()?0:250);",
 "  const kept=!REP.on&&ENG.mem.get(fen);if(kept){engStop();ENG.fen=fen;ENG.lines=kept;engDraw();if(arrEff()==='eng')drawArrows(lastRows);return;}\n"
 "  ENG.at=performance.now()+(gmOnMain()?0:250);"),
("function repMake(san,s){",
 "/* b = the best move of each position, two characters each (from and to, a1 = '0'; blank if none; a promotion is to a queen) */\n"
 "const repB=(m,n)=>Array.from({length:n},(_,i)=>{const u=m[i];if(!u||u[4]&&u[4]!=='q')return '  ';const c=x=>String.fromCharCode(48+'abcdefgh'.indexOf(x[0])+8*(x[1]-1));return c(u)+c(u.slice(2));}).join('');\n"
 "/* the best move of the position on the board, if it belongs to a game already analysed */\n"
 "function gmBest(){if(!gmRev||!gmOnMain())return '';const b=repGet(gmRev.san)?.b,c=b&&b.slice(ply*2,ply*2+2);if(!c||c.length<2||c[0]===' ')return '';\n"
 "  const q=i=>{const n=c.charCodeAt(i)-48;return 'abcdefgh'[n&7]+((n>>3)+1);},f=q(0),t=q(1);return f+t+(cur().get(f)?.type==='p'&&/[18]/.test(t[1])?'q':'');}\n"
 "function repMake(san,s,m){"),
("return {v:2,s:s.map(","return {v:2,b:repB(m,s.length),s:s.map("),
("anOp=new Map(Array.isArray(a)?a:[]);}return anOp;}","anOp=new Map(Array.isArray(a)?a.filter(x=>x[2]).map(x=>[x[0],[x[1],x[2]]]):[]);}return anOp;}/* [value, best move]; stored flat; those from before, without the move, are done again */"),
("JSON.stringify([...anOp])","JSON.stringify([...anOp].map(([k,v])=>[k,...v]))"),
("if(!Array.isArray(ACC.parts))ACC.parts=[];}","ACC.parts=Array.isArray(ACC.parts)?ACC.parts.filter(x=>x?.m):[];}"),
("[{k:j.key,s:j.s.slice(),","[{k:j.key,m:j.m.slice(),s:j.s.slice(),"),
("  let s=[],d=[];for(const x of accParts())","  let s=[],d=[],b=[];for(const x of accParts())"),
("{s=x.s.slice(0,l);d=x.d.filter(i=>i<l);}","{s=x.s.slice(0,l);b=x.m.slice(0,l);d=x.d.filter(i=>i<l);}"),
("h,f,o,s,d:new Set(d)","h,f,o,s,m:b,d:new Set(d)"),
("const accV=(j,q)=>j.o[q[0]]??j.c.get(q.join())??","/* [value, best move] */\nconst accV=(j,q)=>(j.o[q[0]]!=null?[j.o[q[0]],'']:null)??j.c.get(q.join())??"),
("&&(v=accV(j,q))!=null){j.s[q[0]]=v;","&&(v=accV(j,q))!=null){j.s[q[0]]=v[0];j.m[q[0]]=v[1];"),
("let v=accV(j,q);if(v==null){out.push(q);","let v=accV(j,q)?.[0];if(v==null){out.push(q);"),
("rep=repMake(j.san,j.s);let hit=0;","rep=repMake(j.san,j.s,j.m);let hit=0;"),
("if(fg||!hit){ACC.key=j.key;ACC.val=val;ACC.rep=rep;}","if(fg||!hit||ACC.key===j.key){ACC.key=j.key;ACC.val=val;ACC.rep=rep;}if(gmRev&&gmRev.san.join(' ')===j.key)drawArrows(lastRows);"),
("filter(x=>x&&x.rep?.v!==2&&(x.pgn&&!x.san||Array.isArray(x.san)&&x.san.length>3)).sort((x,y)=>(y.t||0)-(x.t||0));",
 "filter(x=>x&&(x.rep?.v!==2||x.rep.b==null)&&(x.pgn&&!x.san||Array.isArray(x.san)&&x.san.length>3)),\n"
 "    /* reports without the best moves (from before) are completed too: the one on screen first, the rest last. Their numbers do not change */\n"
 "    now=gmRev?.san.join(' '),pr=new Map(a.map(x=>[x,x.rep?.v!==2?1:now&&x.san?.join(' ')===now?0:2]));a.sort((x,y)=>pr.get(x)-pr.get(y)||(y.t||0)-(x.t||0));"),
("j.c.set(k,v);if(j.h[q[0]]){const m=accOp();m.set(j.h[q[0]]+q[1],v);","const r=[v,x.split(' ')[1]||''];j.c.set(k,r);if(j.h[q[0]]){const m=accOp();m.set(j.h[q[0]]+q[1],r);"),
("  if(san===gmRev.san[k])REP.res[id]='bad';\n",
 "  if(san===gmRev.san[k])REP.res[id]='bad';\n"
 "  else if(gmBest()&&(()=>{const u=gmBest();try{return new Chess(fen).move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}).san===san;}catch(e){}})())REP.res[id]='ok';\n"),
("if(x.rep?.v===2&&y.rep?.v!==2){z.rep=x.rep;z.acc=x.acc;}","if(x.rep?.v===2&&(y.rep?.v!==2||x.rep.b&&!y.rep.b)){z.rep=x.rep;z.acc=x.acc;}else if(y.rep?.b&&!z.rep?.b){z.rep=y.rep;z.acc=y.acc;}"),
]
for f in sys.argv[1:]:
    s=open(f,encoding='utf-8',newline='').read();crlf='\r\n' in s;s=s.replace('\r\n','\n')
    for a,b in R:
        assert s.count(a)==1,(f,s.count(a),a[:90]);s=s.replace(a,b)
    open(f,'w',encoding='utf-8',newline='').write(s.replace('\n','\r\n') if crlf else s)
    print('ok',f)
