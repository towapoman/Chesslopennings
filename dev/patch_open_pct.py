# Drill history > Openings: % = saved lines of the whole opening whose last drill was clean (not % of drills).
from pathlib import Path

ROOTS = [
    Path(r"C:\Users\comer\OneDrive\Documentos\t3 bullshi\Chesslopennings"),
    Path(r"C:\Users\comer\OneDrive\Documentos\t3 bullshi\Chesslopennings-test"),
]

REPLACES = [
    (".dhOp u{grid-column:1/-1;display:block;height:6px;background:#ffffff14;border-radius:3px;text-decoration:none;overflow:hidden}\n.dhOp u i{display:block;height:100%;background:#a6d875}",
     ".dhOp u{position:relative;grid-column:1/-1;display:block;height:6px;background:#ffffff14;border-radius:3px;text-decoration:none;overflow:hidden}\n.dhOp u i{position:absolute;left:0;top:0;display:block;height:100%;background:#a6d875}\n.dhOp u i.dr{background:#a6d87547}"),
    ("""    {const m=new Map();for(const x of done){const k=x.s+'|'+(x.f||x.nm||'?');if(!m.has(k))m.set(k,{f:x.f||x.nm||'?',s:x.s,n:0,c:0});const o=m.get(k);o.n++;if(dClean(x))o.c++;}
      const os=[...m.values()].sort((a,b)=>b.n-a.n).slice(0,8),el=os.filter(o=>o.n>=3);
      const top=el.length>1?el.reduce((a,b)=>b.c/b.n>a.c/a.n?b:a):null,low=el.length>1?el.reduce((a,b)=>b.c/b.n<a.c/a.n?b:a):null;
      if(os.length)h+=`<div class="dhBox"><h3 style="margin:0 0 6px">${L('Openings','Aperturas')}</h3>${os.map(o=>`<div class="dhOp"><span><span class="side ${o.s}"></span> ${esc(o.f)}${o===top&&top!==low?`<i class="tg">${L('comfort zone','zona de confort')}</i>`:''}${o===low&&top!==low?`<i class="tg bad">${L('nemesis','némesis')}</i>`:''}</span><em>${pct(o.c,o.n)}% · ${o.n}</em><u><i style="width:${pct(o.c,o.n)}%"></i></u></div>`).join('')}</div>`;}""",
     """    /* every saved opening you have drilled: of all its lines, how many were clean the last time you drilled them (c), and how many you have drilled at all (dr) */
    {const os=[];
      for(const [g,ls0] of groupsOf()){const ls=prune(ls0);if(!ls.length)continue;let c=0,dr=0,n=0;
        for(const l of ls){const xs=done.filter(x=>x.lid?x.lid===l.id:x.nm===l.name&&x.s===l.side);if(!xs.length)continue;dr++;n+=xs.length;if(dClean(xs[xs.length-1]))c++;}
        if(dr)os.push({f:g.slice(2),s:g[0],t:ls.length,c,dr,n});}
      os.sort((a,b)=>b.n-a.n);os.length=Math.min(os.length,8);
      const el=os.filter(o=>o.dr>=3),top=el.length>1?el.reduce((a,b)=>b.c/b.t>a.c/a.t?b:a):null,low=el.length>1?el.reduce((a,b)=>b.c/b.t<a.c/a.t?b:a):null;
      if(os.length)h+=`<div class="dhBox"><h3 style="margin:0 0 6px">${L('Openings','Aperturas')}</h3>${os.map(o=>`<div class="dhOp"><span><span class="side ${o.s}"></span> ${esc(o.f)}${o===top&&top!==low?`<i class="tg">${L('comfort zone','zona de confort')}</i>`:''}${o===low&&top!==low?`<i class="tg bad">${L('nemesis','némesis')}</i>`:''}</span><em>${o.c}/${o.t} ${L('clean','limpias')} · ${pct(o.c,o.t)}%</em><u><i class="dr" style="width:${pct(o.dr,o.t)}%"></i><i style="width:${pct(o.c,o.t)}%"></i></u></div>`).join('')}<div class="dhAx"><span><span style="color:#a6d875">■</span> ${L('clean the last time','limpias la última vez')} <span style="color:#a6d87570">■</span> ${L('drilled','entrenadas')}</span><span>${L('of all its saved lines','de todas sus líneas guardadas')}</span></div></div>`;}"""),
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
