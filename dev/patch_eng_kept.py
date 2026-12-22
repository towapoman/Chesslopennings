# Finished engine searches are kept on the device (ot.engM), and the second and third arrows are live again.
# usage: python patch_eng_kept.py <app folder> ...
import sys
I=[
("  /* a best move already known from the game's analysis is drawn at once and stays; the others join it when the engine has finished */\n",
 "  /* a best move already known from the game's analysis is drawn at once and stays; the others are the engine's, live (owner's choice: better at once than exact) */\n"),
("...(ENG.mem.get(ENG.fen)===ENG.lines?u.filter(x=>x!==best):[])]","...u.filter(x=>x!==best)]"),
("ENG={mem:new Map(),w:null,","ENG={mem:null,w:null,"),
("    /* finished searches are kept: coming back to a position shows the same, without thinking again */\n"
 "    if(end&&ENG.fen&&ENG.lines[0]){ENG.mem.set(ENG.fen,ENG.lines);if(ENG.mem.size>300)ENG.mem.delete(ENG.mem.keys().next().value);if(","    if(end&&ENG.fen&&ENG.lines[0]){engKeep(ENG.fen,ENG.lines);if("),
("const kept=!REP.on&&ENG.mem.get(fen);","const kept=!REP.on&&engMem().get(engKey(fen));"),
("function engMsg(t){",
 "/* finished searches are kept (ot.engM, the last 1000, about 150 KB, only on this device): coming back to a position, even another day, shows\n"
 "   the same at once, without thinking again. Per position: [key, then value, 1 if mate, depth and moves of each line] */\n"
 "const engKey=fen=>fen.split(' ').slice(0,4).join(' ');\n"
 "function engMem(){if(!ENG.mem){ENG.mem=new Map();try{for(const [k,...l] of JSON.parse(localStorage.getItem('ot.engM')||'[]')){const a=l.map(x=>({v:x[0],mate:!!x[1],d:x[2],pv:x[3].split(' ')}));if(a.length)ENG.mem.set(k,a);}}catch(e){}}return ENG.mem;}\n"
 "function engKeep(fen,lines){const m=engMem(),k=engKey(fen);m.delete(k);m.set(k,lines.filter(Boolean));while(m.size>1000)m.delete(m.keys().next().value);if(!ENG.sv)ENG.sv=setTimeout(engSave,3000);}\n"
 "function engSave(){if(!ENG.sv)return;clearTimeout(ENG.sv);ENG.sv=0;try{localStorage.setItem('ot.engM',JSON.stringify([...engMem()].map(([k,a])=>[k,...a.map((l,i)=>[l.v,l.mate?1:0,l.d,l.pv.slice(0,i<2?10:1).join(' ')])])));}catch(e){/* no room: this can be worked out again, the rest cannot */try{localStorage.removeItem('ot.engM');}catch(e){}}}\n"
 "document.addEventListener('visibilitychange',()=>{if(document.hidden)engSave();});addEventListener('pagehide',engSave);\n"
 "function engMsg(t){"),
("const BK_SKIP=new Set([","const BK_SKIP=new Set(['ot.engM',"),
]
A=[("const SKIP=new Set([","const SKIP=new Set(['ot.engM',")]
for d in sys.argv[1:]:
    for f,R in((d+'/index.html',I),(d+'/account.js',A)):
        s=open(f,encoding='utf-8',newline='').read();crlf='\r\n' in s;s=s.replace('\r\n','\n')
        for a,b in R:
            assert s.count(a)==1,(f,s.count(a),a[:90]);s=s.replace(a,b)
        open(f,'w',encoding='utf-8',newline='').write(s.replace('\n','\r\n') if crlf else s)
    print('ok',d)
