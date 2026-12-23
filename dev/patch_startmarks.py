# Drawings at the start position belong to their line, as the notes do; the bare board keeps none. Run in each repo's root.
import io
s=io.open('index.html',encoding='utf-8',newline='').read();crlf='\r\n' in s;s=s.replace('\r\n','\n')
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
r("""that lead to it), so they come back when you return to that position; during a drill""","""that lead to it), so they come back when you return to that position. Every line begins at the same position, so there they belong to
   the line that is open (MK['^'+side+':'+moves], as its note, lnOpen); on a bare board they are temporary and Reset takes them away. During a drill""")
r("""const mkKey=()=>line.slice(0,ply).join(' ')||'-';
const mkStore=()=>drill&&!drill.done?MKT:MK;
function mkGet(){const v=mkStore()[mkKey()];return v&&Array.isArray(v.a)&&Array.isArray(v.s)?v:{a:[],s:[]};}
function mkSet(v){const st=mkStore(),k=mkKey();if(!v.a.length&&!v.s.length)delete st[k];else st[k]=v;if(st===MK)try{objSave('ot.marks',MK);}catch(e){}}
""","""let MKB=null;/* the drawings on a bare board */
const mkIn=()=>!!drill&&!drill.done,mkOk=v=>!!v&&Array.isArray(v.a)&&Array.isArray(v.s);
/* '' = the start position with no saved line open */
const mkKey=()=>line.slice(0,ply).join(' ')||(mkIn()?'-':lnOpen());
/* MK['-']: start drawings from before, with nothing saying whose they are. They show in the lines without their own that begin with a move they point at */
function mkOld(k){const v=MK['-'];if(!mkOk(v))return null;if(!v.a.length)return v;
  try{const m=new Chess().move(k.slice(3).split(' ')[0]);return v.a.some(x=>x[0]===m.from&&x[1]===m.to)?v:null;}catch(e){return null;}}
function mkLn(k){return mkOk(MK[k])?MK[k]:mkOld(k);}
function mkGet(){const k=mkKey();if(k)MKB=null;const v=mkIn()?MKT[k]:!k?MKB:k[0]==='^'?mkLn(k):MK[k];return mkOk(v)?v:{a:[],s:[]};}
function mkSet(v){const k=mkKey(),no=!v.a.length&&!v.s.length;if(!mkIn()&&!k){MKB=no?null:v;return;}const st=mkIn()?MKT:MK;
  if(!no)st[k]=v;else if(k[0]==='^'&&MK['-']){if(MK[k])MK[k]=v;else delete MK['-'];}else delete st[k];
  if(st===MK)try{objSave('ot.marks',MK);}catch(e){}}
""")
r("function setLine(moves,n=moves.length){STU=null;","function setLine(moves,n=moves.length){STU=null;MKB=null;")
# export: lines with different start drawings go in games apart
r("""'\\n'+String(NOTES[lnK(l)]||'').trim();/* a note at the start is of its own lines: they go in a game apart */""","""'\\n'+String(NOTES[lnK(l)]||'').trim()+'\\n'+JSON.stringify(mkLn(lnK(l))||'');/* a note or a drawing at the start is of its own lines: they go in a game apart */""")
r("v=MK[mv.join(' ')||'-'],t=[];","v=mv.length?MK[mv.join(' ')]:mkLn(lnK(ls[0])),t=[];")
# a line that grows keeps them
r("""try{objSave('ot.notes',NOTES);}catch(e){}}if(store)store.col.doc(l.id).set({...l})""","""try{objSave('ot.notes',NOTES);}catch(e){}}if(mkOk(d0)&&!base0(path)&&!MK[lnK(l)]){MK[lnK(l)]=d0;try{objSave('ot.marks',MK);}catch(e){}}if(store)store.col.doc(l.id).set({...l})""")
r("{const o=NOTES[lnK(l)];l.moves=path.slice();","{const o=NOTES[lnK(l)],d0=MK[lnK(l)];l.moves=path.slice();")
# import
r("""      if(t&&!mv.length){/* before""","""      let own=[];
      if(!mv.length){/* before""")
r("""own=pgnTree(body""","""ls=pgnTree(body""")
r(""").leaves,L=own.length?own.map(m=>({side:""",""").leaves,L=ls.length?ls.map(m=>({side:""")
r("""(LN||[]).slice(0,1);
        const p0=""","""(LN||[]).slice(0,1);if(ls.length)own=L.map(lnK);
        if(t){const p0=""")
r("""out.notes+=nw;t='';}
""","""out.notes+=nw;t='';}}
""")
r("""if(a.length||q.length){const k=mv.join(' ')||'-',v=mkOk""" if False else """if(a.length||q.length){const k=mv.join(' ')||'-',v=MK[k]&&Array.isArray(MK[k].a)&&Array.isArray(MK[k].s)?MK[k]:{a:[],s:[]};let n=0;
        for(const x of a)if(!v.a.some(y=>y[0]===x[0]&&y[1]===x[1])){v.a.push(x);n++;}for(const x of q)if(!v.s.some(y=>y[0]===x[0])){v.s.push(x);n++;}if(n){MK[k]=v;out.marks++;}}};""",
"""if(a.length||q.length){let nw=0;for(const k of mv.length?[mv.join(' ')]:own){const v=mkOk(MK[k])?MK[k]:{a:[],s:[]};let n=0;
        for(const x of a)if(!v.a.some(y=>y[0]===x[0]&&y[1]===x[1])){v.a.push(x.slice());n++;}for(const x of q)if(!v.s.some(y=>y[0]===x[0])){v.s.push(x.slice());n++;}if(n){MK[k]=v;nw=1;}}out.marks+=nw;
        const o=MK['-'];if(!mv.length&&own.length&&mkOk(o)){/* kept for every line before: now they have their own */o.a=o.a.filter(y=>!a.some(x=>x[0]===y[0]&&x[1]===y[1]));o.s=o.s.filter(y=>!q.some(x=>x[0]===y[0]));if(!o.a.length&&!o.s.length)delete MK['-'];}}};""")
io.open('index.html','w',encoding='utf-8',newline='\r\n' if crlf else '\n').write(s)
