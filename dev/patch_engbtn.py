# The Engine button: what the engine shows, on or off, next to the board. python patch_engbtn.py <index.html>
import sys,re
p=sys.argv[1];s=open(p,encoding='utf8',newline='').read()
cr='\r\n' in s;s=s.replace('\r\n','\n')
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]);s=s.replace(a,b)
# --- markup: the options leave the settings and go to a small menu of their own
a=s.index('<div id="arrOpts">');b=s.index('<div class="sF" id="popF">');s=s[:a]+s[b:]
CHIP='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/></svg>'
r('      <button id="bFlag" aria-label','      <button id="bEng" class="egB" aria-label="Engine" title="Engine" aria-haspopup="true" aria-expanded="false">'+CHIP+'<span>Engine</span></button>\n      <button id="bFlag" aria-label')
r('<button id="pzAn" hidden>Analyse</button>','<button id="pzEngB" class="anNav egB" aria-label="Engine" title="Engine" aria-haspopup="true" aria-expanded="false" hidden>'+CHIP+'</button><button id="pzAn" hidden>Analyse</button>')
seg=lambda w,t:f'<div class="egA"><b>{t}</b><div class="seg" data-s="{w}"><button data-v="eng">Engine</button><button data-v="pop">Popular</button><button data-v="off">None</button></div></div>'
sw=lambda i,t,x='':f'<label class="egS"{x}><span>{t}</span><input type="checkbox" role="switch" id="{i}"></label>'
r('<div id="pzOv" hidden role="dialog"','<div id="engMenu" role="dialog" aria-label="Engine" hidden>'+sw('engOn','Engine').replace('egS','egS egM')+'<div id="egO"><div id="arrOpts">'+seg('me','Arrows on your turn')+seg('them',"Arrows on the opponent's turn")+'</div><div class="egG">'+sw('ebarOn','Evaluation bar')+sw('elnOn','Engine lines')+sw('grfOn','Evaluation graph',' id="grfL"')+sw('mkOn','Move marks',' id="mkL"')+'</div></div></div>\n<div id="pzOv" hidden role="dialog"')
# --- css
r(',#arrOpts>*+*{border-top','{border-top')
r(',#pzOv:not(.an) #gearW.inRv label:has(#ebarOn,#elnOn){display:none!important}','{display:none!important}')
r('/* puzzles (.inRv, on top of .inGm): only what changes the puzzle board; the engine\'s two only while analysing */','/* puzzles (.inRv, on top of .inGm): only what changes the puzzle board */')
r('/* game review: its own screen, with only what belongs to the game (see GRV) */','''/* the Engine button and its menu (see EP) */
.egB.on{color:#a9d673!important}#nav .egB>span{display:none}body.grv #nav .egB>span{display:inline;margin-left:7px;font-size:14px;font-weight:700}
#engMenu{position:fixed;z-index:400;box-sizing:border-box;padding:4px 14px 8px;border-radius:12px;background:#3c3a37;box-shadow:0 8px 28px #000b;color:var(--ink);font-size:14px;line-height:1.25;overflow-y:auto;overscroll-behavior:contain}#engMenu [hidden],#engMenu[hidden]{display:none!important}
#engMenu .egS{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:42px;cursor:pointer}#engMenu .egM{font-weight:800;font-size:15px;border-bottom:1px solid #4b4844}#egO{transition:opacity .15s}#egO.off{opacity:.4;pointer-events:none}
.egA{display:flex;align-items:center;gap:10px;padding:5px 0}.egA>b{flex:1;min-width:0;font-weight:400}#engMenu .seg{flex:none;display:flex;gap:2px;padding:3px;border-radius:8px;background:#262421}#engMenu .seg button{min-width:0;min-height:32px;padding:0 9px;border-radius:6px;background:transparent;box-shadow:none;color:#b0aeaa;font-size:13px;font-weight:700}#engMenu .seg button.on{background:#57534e;color:#fff}
.egG{display:grid;grid-template-columns:1fr 1fr;column-gap:20px;border-top:1px solid #4b4844}#arrOpts[hidden]+.egG{border-top:0}
#engMenu input{appearance:none;-webkit-appearance:none;flex:none;position:relative;width:36px;height:20px;min-height:0;margin:0;border:0;border-radius:10px;background:#5f5c57;cursor:pointer;transition:background .15s}#engMenu input::after{content:'';position:absolute;left:2px;top:2px;width:16px;height:16px;border-radius:50%;background:#efedea;transition:transform .15s}#engMenu input:checked{background:var(--acc)}#engMenu input:checked::after{transform:translateX(16px)}
/* game review: its own screen, with only what belongs to the game (see GRV) */''')
r('body.repOn #gmClk,body.repOn #elines,','body.repOn #gmClk,')
r('#pzOv.an .pzbtn{justify-content:center;gap:28px}','#pzOv.an .pzbtn{justify-content:center;gap:12px}')
r('justify-content:center;width:84px;height:54px;','justify-content:center;width:clamp(54px,17vw,84px);height:54px;')
# on a phone the tab bar was on top of the buttons of the puzzle analysis
r("#pzOv.an:not(.pzPc) .pzbtn{position:fixed;left:0;right:0;bottom:0;","#pzOv.an:not(.pzPc) .pzbtn{position:fixed;left:0;right:0;bottom:var(--nb,0px);")
r("#pzOv.an:not(.pzPc) .pzb{padding-bottom:84px}","#pzOv.an:not(.pzPc) .pzb{padding-bottom:calc(84px + var(--nb,0px))}")
# --- js
r("const arrEff=()=>arrNow()[","""/* what the engine shows: the Engine button (#bEng; #pzEngB when analysing a puzzle) opens #engMenu. One switch for everything, with a memory of its own for the
   board, for the review and for going through the errors (there it starts off, and goes off again at the next error: it would give the answer away; owner's choice).
   Off, the options below keep what was chosen. The classes noEln, noEbar and noGrf of <body> say what is hidden now */
const EP={board:ls.get('ot.eng')!=='0',rv:ls.get('ot.rvEng')!=='0',rep:false,at:null,eln:ls.get('ot.eln')!=='0',ebar:ls.get('ot.ebar')!=='0',grf:ls.get('ot.grf')!=='0',mk:ls.get('ot.mks')!=='0'};
const engPz=()=>!$('#pzOv').hidden&&$('#pzOv').classList.contains('an'),engCx=()=>engPz()?'board':REP.on?'rep':GRV.on?'rv':'board',engSt=()=>EP[engCx()];
function engUI(){const on=engSt(),z=engPz(),B=document.body.classList;B.toggle('noEln',!on||!EP.eln);B.toggle('noEbar',!on||!EP.ebar);B.toggle('noGrf',!on||!EP.grf);
  document.querySelectorAll('.egB').forEach(b=>b.classList.toggle('on',on));$('#engOn').checked=on;$('#egO').classList.toggle('off',!on);
  $('#ebarOn').checked=EP.ebar;$('#elnOn').checked=EP.eln;$('#grfOn').checked=EP.grf;$('#mkOn').checked=EP.mk;$('#arrOpts').hidden=z;$('#grfL').hidden=$('#mkL').hidden=z||!GRV.on||REP.on;}
function engShut(){const m=$('#engMenu');if(m.hidden)return false;m.hidden=true;document.querySelectorAll('.egB').forEach(b=>b.setAttribute('aria-expanded','false'));return true;}
/* beside the board, never on top of it: under or over the button or, with the board above (phone, tall screen), at the bottom */
function engShow(b){const m=$('#engMenu'),z=engPz(),d=(z?$('#pzBoard'):boardEl).getBoundingClientRect(),q=b.getBoundingClientRect(),W=innerWidth,H=innerHeight,w=Math.min(350,W-16);
  engUI();m.style.cssText=`width:${w}px;max-height:${H-16}px`;m.hidden=false;b.setAttribute('aria-expanded','true');const h=m.offsetHeight,side=q.left>=d.right-4;
  let x,y;if(side){x=Math.max(Math.min(d.right+8,W-w-8),Math.min(q.right-w,W-w-8));y=q.bottom+6+h<=H-8?q.bottom+6:q.top-6-h>=8?q.top-6-h:Math.max(8,H-h-8);}
  else{x=Math.max(8,Math.min((d.left+d.right-w)/2,W-w-8));y=Math.max(8,Math.min(Math.max(d.bottom+6,q.top-6-h),H-h-8));}
  m.style.left=x+'px';m.style.top=y+'px';}
function engSet(){engUI();engPos();render();window.pzEngGo?.();}
document.querySelectorAll('.egB').forEach(b=>b.onclick=()=>{if(!engShut())engShow(b);});
document.addEventListener('click',e=>{if(!e.target.closest?.('#engMenu,.egB'))engShut();},true);addEventListener('resize',engShut);
$('#engOn').onchange=e=>{const c=engCx(),v=EP[c]=e.target.checked;if(c==='rep')EP.at=repErr();else ls.set(c==='rv'?'ot.rvEng':'ot.eng',v?'1':'0');engSet();};
for(const [q,k,n] of [['#elnOn','ot.eln','eln'],['#ebarOn','ot.ebar','ebar'],['#grfOn','ot.grf','grf'],['#mkOn','ot.mks','mk']])$(q).onchange=e=>{EP[n]=e.target.checked;ls.set(k,EP[n]?'1':'0');engSet();notePlace();};
const arrEff=()=>!engSt()?'off':arrNow()[""")
r("b.classList.toggle('on',b.dataset.v===v));});\n}","b.classList.toggle('on',b.dataset.v===v));});engUI();\n}")
r(" for(const [q,k,c] of [['#elnOn','ot.eln','noEln'],['#ebarOn','ot.ebar','noEbar'],['#grfOn','ot.grf','noGrf']]){$(q).checked=!document.body.classList.contains(c);$(q).onchange=e=>{put(k,e.target.checked);document.body.classList.toggle(c,!e.target.checked);notePlace();engPos();};}\n","")
r("$('#grfL').hidden=!GRV.on;/* the graph is only there when reviewing a game */","")
r("const engUse=()=>REP.on||Object.values(arrNow()).includes('eng')||","const engUse=()=>REP.on||engSt()&&Object.values(arrNow()).includes('eng')||")
r("\n        if(to==='r')q('thmF').before(l('ebarOn'),l('elnOn'));else q('grfL').before(l('ebarOn'),l('elnOn'));}","}")
r("for(const e of [ov,pz])new MutationObserver(gwPlace)","new MutationObserver(engUI).observe(pz,{attributes:true,attributeFilter:['hidden','class']});\n    for(const e of [ov,pz])new MutationObserver(gwPlace)")
r("$('#nav').classList.toggle('drilling',!!drill);","$('#bEng').hidden=!!drill;$('#nav').classList.toggle('drilling',!!drill);")
# arrows of the errors, and the engine's on top of them when it is on
a=s.index("  let col=null;if(REP.on){mv=[];col=[];");b=s.index("  const xy=s=>{const f=",a)
s=s[:a]+"""  let col=null;if(arrEff()==='off')mv=[];if(REP.on){const x=[];col=[];if(repShown())x.push({made:games().hist[ply-1]}),col.push('#22b14c');
    else if(repBad()){x.push({made:games().hist[ply-1]});col.push({b:'#f0645a',m:'#f0a33a',i:'#5fb0f0'}[repGet(gmRev.san).j[ply-1]]);}
    mv=[...x,...mv.slice(0,3)];}
  if(drill||!mv.length){g.innerHTML='';return;}
"""+s[b:]
r("mv.slice(0,3).forEach((r,i)=>{let m=r.made;","const n0=col?col.length:0;mv.slice(0,3+n0).forEach((r,j)=>{const own=j<n0,i=own?0:j-n0;let m=r.made;")
r("wd[col?0:i]/2","wd[i]/2")
r("""fill="${col?col[i]:'#f2a93b'}" fill-opacity="${op[col?0:i]}\"""","""fill="${own?col[j]:'#f2a93b'}" fill-opacity="${op[i]}\"""")
r("/* going through the errors: no hints, only where","/* going through the errors: no hints unless the engine is on, only where")
# errors
r("REP.on=false;REP.bm=null;REP.k=-1;","REP.on=false;EP.rep=false;REP.bm=null;REP.k=-1;")
r("repNav.hidden=true;jmOff();}","repNav.hidden=true;jmOff();engUI();}")
r("const repBad=()=>","const repErr=()=>REP.list.filter(x=>x<=repM()).pop();/* the error the board is at */\nconst repBad=()=>")
r("document.body.classList.add('repOn');REP","document.body.classList.add('repOn');EP.rep=false;engUI();REP") if s.count("document.body.classList.add('repOn');REP")==1 else r("document.body.classList.add('repOn');","document.body.classList.add('repOn');EP.rep=false;engUI();")
r("jmOff();if(!REP.on){jmGame();return;}\n","jmOff();if(!REP.on){jmGame();return;}\n  if(EP.rep&&repBad()&&ply-1!==EP.at){EP.rep=false;engUI();}\n")
r("function jmGame(){if(!GRV.on||","function jmGame(){if(!REP.on&&!(EP.mk&&engSt()))return;if(!GRV.on||")
# puzzles
r("$('#pzANxt').hidden=!a;","$('#pzANxt').hidden=!a;$('#pzEngB').hidden=!a;")
r("  function peGo(){peInit();","  window.pzEngGo=()=>{if(PZ.an)peGo();};\n  function peGo(){if(PZ.an&&(engUI(),document.body.classList.contains('noEln')&&document.body.classList.contains('noEbar'))){peStop();PE.fen='';PE.lines=[];peDraw();return;}peInit();")
# Back and Esc
r("      if(v('#cropOv'))return tap('#cropNo');\n      if(v('#dxOv'))","      if(engShut())return stay();\n      if(v('#cropOv'))return tap('#cropNo');\n      if(v('#dxOv'))")
r("  if(v('#gearMenu'))return tap('#gear');\n  if(v('#gmOv'))","  if(engShut())return did();\n  if(v('#gearMenu'))return tap('#gear');\n  if(v('#gmOv'))")
r("Object.assign(D,{'Appearance':'Apariencia',","Object.assign(D,{'Move marks':'Marcas de las jugadas','Appearance':'Apariencia',")
open(p,'w',encoding='utf8',newline='').write(s.replace('\n','\r\n') if cr else s)
