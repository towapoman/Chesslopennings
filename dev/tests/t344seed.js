(()=>{if(localStorage.getItem('ot.seeded'))return;localStorage.setItem('ot.seeded','1');
  const n36=v=>Math.round((v+1000)*1295/2000).toString(36).padStart(2,'0');
  /* a = {ply of a mistake: value without the best move, null = not known}; if not given, that of the move played */
  const rep=(san,j,best,ev,a={})=>{const c=x=>String.fromCharCode(48+'abcdefgh'.indexOf(x[0])+8*(x[1]-1));return {v:2,j,k:j.replace(/\./g,'g'),ph:[san.length,san.length],op:[80,80],mi:null,en:null,a:[...j].map((x,i)=>/[mb]/.test(x)?a[i]===null?'  ':n36(a[i]??ev[i+1]??30):'').join(''),
    b:Array.from({length:san.length+1},(_,i)=>best[i]?c(best[i])+c(best[i].slice(2)):'  ').join(''),s:Array.from({length:san.length+1},(_,i)=>Math.round(((ev[i]??30)+1000)*1295/2000).toString(36).padStart(2,'0')).join('')};};
  const S=['e4','e5','Nf3','Nc6','Bc4','Nd4','Nxe5','Qg5','Nxf7','Qxg2'];
  const g=(id,t,o)=>({id,t,src:'direct',san:S,w:'Yo',b:'Rival <b>',res:'0-1',col:'w',acc:[50,90],...o});
  const a=[
    g('g1',5000,{rep:rep(S,'......b.b.',{6:'f3d4',8:'c4f7'},{6:60,7:-120,8:-120,9:-600,10:-700})}),
    g('g2',4000,{rep:rep(S,'......b...',{6:'f3d4'},{6:60,7:-120})}),                       /* the same position again */
    g('g3',3000,{san:['e4','e5','Qh5','Nf6','a3','d6'],rep:rep(['e4','e5','Qh5','Nf6','a3','d6'],'..i.b.',{2:'g1f3',4:'h5e5'},{2:30,4:80,5:-500},{4:null})}), /* the inaccuracy does not count */
    g('g4',2000,{san:['d4','d5','c4','a6','Nc3','a5'],rep:rep(['d4','d5','c4','a6','Nc3','a5'],'...m.m',{3:'e7e6',5:'g8f6'},{3:20,4:140,5:900,6:1000}),col:'b',w:'Otro',b:'Yo'}), /* the second one: already lost */
    /* mistakes that do not make a good puzzle */
    g('n1',1900,{san:['d4','d5','Nc3','Nf6','a3','a6'],rep:rep(['d4','d5','Nc3','Nf6','a3','a6'],'....m.',{4:'c1f4'},{4:60,5:-60},{4:40})}), /* several good moves */
    g('n2',1800,{san:['c4','e5','Nc3','Nf6','a3','a6'],rep:rep(['c4','e5','Nc3','Nf6','a3','a6'],'....m.',{4:'g1f3'},{4:900,5:450})}),          /* still winning */
    g('n3',1700,{san:['e4','d5','exd5','a6'],col:'b',rep:rep(['e4','d5','exd5','a6'],'...m',{3:'d8d5'},{3:20,4:250})}),                        /* only taking back */
    g('n4',1600,{san:['f4','d5','Nf3','c5','a3','a6'],rep:rep(['f4','d5','Nf3','c5','a3','a6'],'....m.',{4:'e2e3'},{4:-256,5:-600})}),          /* lost anyway */
    g('n5',1500,{san:['e4','e5','Qh5','Nc6','Qxf7+'],col:'w',rep:rep(['e4','e5','Qh5','Nc6','Qxf7+'],'....b',{4:'g1f3'},{4:30,5:-900},{4:20})}), /* several good moves */
    g('g5',1000,{san:['d4','d5'],acc:undefined}),
    {id:'g6',t:500,src:'import',san:S,w:'A',b:'B',rep:rep(S,'......b...',{6:'f3d4'},{})},      /* not mine */
    g('g7',400,{rep:{v:2,j:'mb'}}),g('g8',300,{rep:{v:2,j:'..b...',b:'zzzzzzzzzzzzzz',s:'zz'},san:['e4','xx']})];
  localStorage.setItem('ot.games',JSON.stringify(a));localStorage.setItem('ot.pzHist',JSON.stringify([{id:'abc12',res:'no',fen:'r1bqkb1r/pppp1ppp/2n5/4p2Q/2B1n3/8/PPPP1PPP/RNB1K1NR b KQkq - 0 4',mv:'a7a6 h5f7',r:900,t:1}]));localStorage.setItem('ot.pzR','1500');
const M=(s)=>s.split(' ');const L=(id,side,name,m)=>({id,side,name,created:+id.slice(1)*1000,moves:M(m)});
localStorage.setItem('ot.lines.v1',JSON.stringify([L('l1','w','Italian Game','e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+'),L('l2','w','Italian Game: Two Knights','e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5'),L('l3','w','Sicilian Defense','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6'),L('l4','b','Caro-Kann Defense','e4 c6 d4 d5 e5 Bf5 Nf3 e6'),L('l5','b','Slav Defense','d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4'),L('l6','w','Scholar','e4 e5 Bc4 Nc6 Qh5 Nf6 Qxf7#')]));
localStorage.setItem('ot.notes',JSON.stringify({'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq -':'Centro. <b>x</b> & fin'}));
})();