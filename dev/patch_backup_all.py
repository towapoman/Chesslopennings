# Backup file: also every other piece of progress (puzzle rating/trainings/history, games, drill history, ratings, profile, vision, settings...).
from pathlib import Path

ROOTS = [
    Path(r"C:\Users\comer\OneDrive\Documentos\t3 bullshi\Chesslopennings"),
    Path(r"C:\Users\comer\OneDrive\Documentos\t3 bullshi\Chesslopennings-test"),
]

REPLACES = [
    ("""/* Backup: one file with the saved lines, marked squares and arrows, notes, flags and missed moves.
   Restoring only adds: lines you already have, and notes/marks you already have for a position, are kept. */
$('#bBackup').onclick=()=>{gearClose();const es=LANG==='es';
  const data={app:'chesslopennings',v:1,t:Date.now(),lines:lines.map(l=>({name:l.name,side:l.side,moves:l.moves,created:l.created})),marks:MK,notes:NOTES,flags:FLAGS,miss,merges:MG};""",
     """/* Backup: one file with the saved lines, marked squares and arrows, notes, flags and missed moves,
   plus (v2, in "ls") every other ot.* key: puzzle rating, trainings and history, games, drill history, ratings, profile, vision, settings…
   Restoring only adds: lines you already have, and notes/marks you already have for a position, are kept. */
/* keys that belong to this device or session (tokens, snapshots, live games) or that the fields above already carry */
const BK_SKIP=new Set(['ot.lines.v1','ot.marks','ot.notes','ot.flags','ot.miss','ot.merges','ot.bsnap','ot.liTok','ot.liPkce','ot.liAfter','ot.liScope','ot.p2g','ot.p2gid','ot.onLive','ot.accUid','ot.accT','ot.frIn','ot.frOut','ot.gmRev','ot.clkH','ot.push','ot.pushFr','ot.pushAsk','ot.pushId','ot.bootTry','ot.root','ot.pos.v1']);
/* the test app stores its keys as tst.ot.* (same site as the main app): only this app's keys */
const BK_P=/\\/Chesslopennings-test(\\/|$)/i.test(location.pathname)?'tst.':'';
function bkKeys(){const a=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k||!k.startsWith(BK_P+'ot.'))continue;const n=k.slice(BK_P.length);if(!BK_SKIP.has(n)&&n.length<80)a.push(n);}}catch(e){}return a;}
const BK_CAP={'ot.pzHist':1000,'ot.games':300,'ot.drills':600,'ot.pzSeen':800,'ot.ratedG':50};
/* backup value + this device's value -> merged value (null = keep this device's). Lists: union (same entry once), kept in their order and size;
   objects: what this device has wins, the rest is added; puzzle rating: the side with more puzzles played; other single values: only if missing here */
function bkMerge(k,loc,bak){
  if(typeof bak!=='string'||bak===loc)return null;if(loc==null)return bak;
  let A,B;try{A=JSON.parse(loc);B=JSON.parse(bak);}catch(e){return null;}
  if(Array.isArray(A)&&Array.isArray(B)){
    const id=x=>x&&typeof x==='object'?(x.id||x.gid||x.t?(x.id||x.gid||'')+'|'+(x.t||''):JSON.stringify(x)):String(x),seen=new Set(A.map(id));
    let out=A.concat(B.filter(x=>{const i=id(x);if(seen.has(i))return false;seen.add(i);return true;}));if(out.length===A.length)return null;
    const ts=out.every(x=>x&&typeof x==='object'&&typeof x.t==='number');let desc=false;
    if(ts){desc=A.length>1?A[0].t>=A[A.length-1].t:B.length>1?B[0].t>=B[B.length-1].t:k==='ot.pzHist'||k==='ot.games';out.sort((x,y)=>desc?y.t-x.t:x.t-y.t);}
    const cap=BK_CAP[k];if(cap&&out.length>cap)out=desc?out.slice(0,cap):out.slice(-cap);
    return JSON.stringify(out);}
  if(k==='ot.rating'&&A&&B&&typeof A==='object'&&typeof B==='object'){const o={...A};let ch=false;for(const c in B){const b=B[c],a=A[c];if(b&&typeof b.n==='number'&&(!a||typeof a.n!=='number'||b.n>a.n)){o[c]=b;ch=true;}}return ch?JSON.stringify(o):null;}
  if(A&&B&&typeof A==='object'&&typeof B==='object'&&!Array.isArray(A)&&!Array.isArray(B)){const o={...A};let ch=false;
    for(const x in B){if(!(x in A)){o[x]=B[x];ch=true;}else if(A[x]&&B[x]&&typeof A[x]==='object'&&typeof B[x]==='object'&&!Array.isArray(A[x])&&!Array.isArray(B[x])){const m={...B[x],...A[x]};if(Object.keys(m).length>Object.keys(A[x]).length){o[x]=m;ch=true;}}}
    return ch?JSON.stringify(o):null;}
  return null;
}
$('#bBackup').onclick=()=>{gearClose();const es=LANG==='es';
  const data={app:'chesslopennings',v:2,t:Date.now(),lines:lines.map(l=>({name:l.name,side:l.side,moves:l.moves,created:l.created})),marks:MK,notes:NOTES,flags:FLAGS,miss,merges:MG,ls:{}};
  for(const k of bkKeys()){const v=localStorage.getItem(k);if(v!=null)data.ls[k]=v;}"""),
    ("""  const n=o=>Object.keys(o||{}).length;
  boardNote(es?`Copia guardada ✓<br><small>${lines.length} líneas · ${n(NOTES)} notas · ${n(FLAGS)} banderas · ${n(MK)} posiciones marcadas</small>`:`Backup saved ✓<br><small>${lines.length} lines · ${n(NOTES)} notes · ${n(FLAGS)} flags · ${n(MK)} marked positions</small>`,2600);};""",
     """  const n=o=>Object.keys(o||{}).length,c=k=>{try{const a=JSON.parse(data.ls[k]||'[]');return Array.isArray(a)?a.length:0;}catch(e){return 0;}};
  boardNote(es?`Copia guardada ✓<br><small>${lines.length} líneas · ${n(NOTES)} notas · ${n(FLAGS)} banderas · ${n(MK)} posiciones marcadas<br>${c('ot.games')} partidas · ${c('ot.pzHist')} puzles · ${c('ot.drills')} entrenos · progreso y ajustes</small>`:`Backup saved ✓<br><small>${lines.length} lines · ${n(NOTES)} notes · ${n(FLAGS)} flags · ${n(MK)} marked positions<br>${c('ot.games')} games · ${c('ot.pzHist')} puzzles · ${c('ot.drills')} drills · progress and settings</small>`,3200);};"""),
    ("""  mgSave();
  saveCache();saveMiss();""",
     """  mgSave();
  /* everything else (v2): merged key by key; the app reloads so puzzles, games and the rest pick it up */
  let nx=0;{const B=obj(d.ls);if(+B['ot.pzN']>(+localStorage.getItem('ot.pzN')||0)&&B['ot.pzR']!=null){try{localStorage.setItem('ot.pzR',String(B['ot.pzR']));localStorage.setItem('ot.pzN',String(B['ot.pzN']));nx++;}catch(err){}}
    for(const [k,v] of Object.entries(B)){if(!/^ot\\./.test(k)||BK_SKIP.has(k)||k==='ot.pzR'||k==='ot.pzN'||k.length>=80)continue;const m=bkMerge(k,localStorage.getItem(k),v);if(m!=null){try{localStorage.setItem(k,m);nx++;}catch(err){}}}}
  saveCache();saveMiss();"""),
    ("""  boardNote(es?`Copia restaurada ✓<br><small>Añadido: ${nl} líneas · ${nn} notas · ${nf} banderas · ${nm} posiciones marcadas</small>`:`Backup restored ✓<br><small>Added: ${nl} lines · ${nn} notes · ${nf} flags · ${nm} marked positions</small>`,2800);};""",
     """  boardNote(es?`Copia restaurada ✓<br><small>Añadido: ${nl} líneas · ${nn} notas · ${nf} banderas · ${nm} posiciones marcadas${nx?'<br>Progreso, partidas y puzles añadidos. Recargando…':''}</small>`:`Backup restored ✓<br><small>Added: ${nl} lines · ${nn} notes · ${nf} flags · ${nm} marked positions${nx?'<br>Progress, games and puzzles added. Reloading…':''}</small>`,2800);
  if(nx)setTimeout(()=>location.reload(),2600);};"""),
]

for root in ROOTS:
    p = root / "index.html"
    s = p.read_bytes().decode("utf-8")
    for old, new in REPLACES:
        old, new = old.replace("\n", "\r\n"), new.replace("\n", "\r\n")
        assert s.count(old) == 1, (root.name, old[:80], s.count(old))
        s = s.replace(old, new)
    p.write_bytes(s.encode("utf-8"))
    print("patched", root.name)
