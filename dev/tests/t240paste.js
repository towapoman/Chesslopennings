// import: move lists copied from a page as they come (one move pair per row, one move per row, evals, figurines, side lines)
const {chromium,devices}=require('playwright');(async()=>{const port=process.argv[2]||8811;const b=await chromium.launch();let F=0;
const A='e4 e5 Nf3 Nc6 Bc4 Bc5 O-O',C={
 'one row':['1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. O-O',[A]],
 'a pair per row':['1. e4 e5\n2. Nf3 Nc6\n3. Bc4 Bc5\n4. O-O',[A]],
 'no dots':['1 e4 e5\n2 Nf3 Nc6\n3 Bc4 Bc5\n4 O-O',[A]],
 'a move per row, evals':['1\ne4\n+0.2\ne5\n0.3\n2\nNf3\nNc6\n\n3\nBc4\n-0.1\nBc5\n4\n0-0',[A]],
 'figurines':['1. e4 e5 2. ♘f3 ♞c6 3. ♗c4 ♝c5 4. 0-0',[A]],
 'title, side line and wrapped comment':['Lesson 1: the Italian\n1. e4 e5\n2. Nf3 Nc6\n(2... d6 3. d4)\n3. Bc4 {a good\nsquare} Bc5\n4. O-O *',[A,'e4 e5 Nf3 d6 d4']],
 'two games':['1. e4 e5\n2. Nf3\n\n1. d4 d5\n2. c4',['e4 e5 Nf3','d4 d5 c4']],
 'one line each, side and name':['W: 1.e4 c5 2.Nf3 | Mine\nB: d4 Nf6 c4\ne4 c6',['e4 c5 Nf3','d4 Nf6 c4','e4 c6']],
 'rows cut anywhere':['The PGN file:\n1. e4 e5 2. Nf3\nNc6 3.\nBc4 Bc5 4.\nO-O',[A]],
 'tags and moves all on one row, curly quotes':['Here is the PGN: [Event “a”] [Orientation “white”] 1. e4 e5 2. Nf3 (2. f4 exf4) 2... Nc6 * [Event “b”] [Orientation “black”] 1. d4 Nf6 *',['e4 e5 Nf3 Nc6','e4 e5 f4 exf4','d4 Nf6']],
 'the moves are inside the comment of an empty chapter':['[Event "a"]\n[Orientation "white"]\n[Opening "?"]\n\n{ Copy the PGN, here it is:\n\n1. e4 e5 (1... c5 2. Nf3) 2. Nf3 Nc6\n\nIt is a nice one! } *\n\n\n[Event "b"]\n[Orientation "black"]\n\n1. d4 {See 1. c4 too.\n\nMore} 1... Nf6 *',['e4 c5 Nf3','e4 e5 Nf3 Nc6','d4 Nf6']],
 'PGN with tags':['[Event "x"]\n[Orientation "black"]\n\n1. d4 Nf6\n2. c4 e6 *\n\n[Event "y"]\n\n1. e4 c5 *',['d4 Nf6 c4 e6','e4 c5']]};
await Promise.all(Object.entries(C).map(async([n,[t,w]])=>{const c=await b.newContext({...devices['Pixel 5']});await c.route(/lichess/,r=>r.fulfill({json:{}}));const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
 await p.goto(`http://localhost:${port}/?imp=1&text=`+encodeURIComponent(t));await p.waitForTimeout(3500);
 const L=await p.evaluate(()=>JSON.parse(localStorage.getItem('ot.lines.v1')||'[]').map(l=>l.moves.join(' ')));
 const ok=!er.length&&JSON.stringify(L.slice().sort())===JSON.stringify(w.slice().sort());if(!ok)F++;console.log((ok?'ok   ':'FAIL ')+n+(ok?'':' '+JSON.stringify([L,er])));await c.close();}));
console.log('FAILS',F);await b.close();})();
