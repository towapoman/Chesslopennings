# Review: one turn a row and a thin bar after each move with the time it took. python patch_move_bars.py <repo> ...
import sys,os,time
for repo in sys.argv[1:]:
    p=repo+'/index.html';s=open(p,encoding='utf-8').read()
    def rep(a,b):
        global s;assert s.count(a)==1,(p,s.count(a),a[:80]);s=s.replace(a,b)
    rep("body.grv #moves{max-height:196px;","body.grv #moves,body.grv #moves.branched:not(.one){max-height:min(232px,40dvh);")
    rep("grid-template-columns:repeat(2,auto minmax(0,1fr) minmax(0,1fr));","grid-template-columns:auto minmax(0,1fr) minmax(0,1fr);")
    rep("body.grv #moves:not(.branched) button{justify-self:start;grid-column:auto}","body.grv #moves :is(.moveTurn button,button:not(.variation button)){justify-self:stretch;display:flex;align-items:center;text-align:left}body.grv #moves .mvS{flex:none;min-width:58px}#moves .mvT{flex:1;min-width:0;height:3px;margin-right:8px}#moves .mvT i{display:block;height:100%;min-width:2px;border-radius:2px;background:#8b8987}#moves .on .mvT i{background:var(--acc)}#moves .variation:not(:has(>.moveTurn)) .mvT{display:none}")
    rep("  return `<button data-p=\"${n}\" data-branch=\"${branch}\" class=\"${classes}${nt}\"${active&&n===ply?' aria-current=\"true\"':''}>${esc(path[n-1])}</button>`;","  const u=GRV.on?mvUsed(path,n):null,t=u==null?'':gmMoveFmt(u);/* in the review: a thin bar as long as the time the move took */\n  return `<button data-p=\"${n}\" data-branch=\"${branch}\" class=\"${classes}${nt}\"${active&&n===ply?' aria-current=\"true\"':''}${t?` title=\"${t}\" aria-label=\"${esc(path[n-1])}, ${t}\"`:''}>${GRV.on?`<span class=\"mvS\">${esc(path[n-1])}</span>${t?`<span class=\"mvT\"><i style=\"width:${Math.round(100*Math.min(1,u/mvCap()))}%\"></i></span>`:''}`:esc(path[n-1])}</button>`;")
    rep("function moveButton(path,n,active,branch){","""/* time spent on a move of the game under review; null in a side line or without clocks */
function mvUsed(path,n){const a=gmRev?.san;return gmRev?.clk&&n<=a.length&&path[n-1]===a[n-1]&&a.slice(0,n).every((m,i)=>path[i]===m)?gmUsed(n-1):null;}
/* the time that fills a bar: the longest but for the top 5%, so one very long think does not flatten the rest */
function mvCap(){if(mvCap.k!==gmRev.clk){const t=gmRev.clk.map((x,i)=>gmUsed(i)).sort((a,b)=>a-b);mvCap.k=gmRev.clk;mvCap.v=Math.max(1000,t[Math.floor((t.length-1)*.95)]);}return mvCap.v;}
function moveButton(path,n,active,branch){""")
    rep("$('#moves').hidden=!v;$('#movesTog').setAttribute('aria-expanded',v);}","$('#moves').hidden=!v;$('#moves').classList.toggle('one',!GRV.on&&ls.get('ot.movesOne')==='1');$('#movesTog').setAttribute('aria-expanded',v);}")
    open(p+'.new','w',encoding='utf-8',newline='\r\n').write(s)
    for i in range(40):
        try:os.replace(p+'.new',p);break
        except OSError:time.sleep(.5)
