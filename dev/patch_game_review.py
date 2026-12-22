# The game review gets its own screen (body.grv); the board shows only the position. python patch_game_review.py <repo> ...
import sys,os,time
for repo in sys.argv[1:]:
    p=repo+'/index.html';s=open(p,encoding='utf-8').read()
    def rep(a,b):
        global s;assert s.count(a)==1,(p,s.count(a),a[:80]);s=s.replace(a,b)
    # css
    rep("/* the evaluation graph can be taken away */","""/* game review: its own screen, with only what belongs to the game (see GRV) */
#grvX,.grvGo{flex:none}#grvX{display:grid;place-items:center;width:34px;min-width:0;height:36px;min-height:0;margin:-6px 0 -6px -8px;padding:0;background:transparent;box-shadow:none;color:var(--ink)}#grvX[hidden],#grvB[hidden]{display:none}.top #grvX+#opening{min-width:0;flex:1}
#grvB{display:flex;gap:8px}#grvB button{flex:1;min-width:0;min-height:44px;padding:0 8px;font-size:15px}#grvB button[hidden]{display:none}#grvB button:not(.pri){background:#3c3a37;box-shadow:none}
body.grv :is(#acts,#exSec,#nav #bFlag,#nav #bReset,#nav #bFs,#nav #bInst,#nav .sp,#posNote,#posGrip,#noteTag,#movesSec>.hd,.repBt){display:none!important}body.grv #topCol:not(:has(#movesSec)){display:none}body.grv #moves[hidden]{display:flex!important}body.grv #eng.noted #elines{visibility:visible}body.grv #movesSec{border-top:0;margin-top:0;padding-top:0}
.grvGo{display:inline-flex;align-items:center;gap:3px;height:26px;min-height:0;margin-left:auto;padding:0 6px 0 10px;border:1px solid rgba(129,182,76,.5);border-radius:6px;background:rgba(129,182,76,.13);box-shadow:none;color:#a9d673;font-size:12px;line-height:1}.capr:has(.grvGo):not(.hasPl){height:28px}.op2 .grvGo{margin-right:44px}
@media(orientation:landscape) and (min-height:501px) and (min-width:561px){#grvB{grid-column:2;grid-row:3;align-self:start}}
@media(max-height:500px) and (orientation:landscape){body.grv .wrap{grid-template-rows:minmax(0,1fr) auto auto}body.grv .left{grid-row:1/4}#grvB{grid-column:2;grid-row:3;margin-bottom:6px}#grvB button{min-height:36px;font-size:13.5px}body.grv #gmRep .repOp{min-height:34px}}
@media(orientation:portrait),(max-width:560px){#grvB{position:fixed;left:0;right:0;bottom:0;z-index:250;padding:8px 11px calc(8px + env(safe-area-inset-bottom));background:#211f1c;border-top:1px solid #34312d}body.grv .wrap{padding-bottom:calc(74px + env(safe-area-inset-bottom))}}
@media(orientation:portrait) and (max-height:780px){body.grv #elines>:nth-child(n+2){display:none}body.grv #elines{min-height:0}}
@media(max-width:560px) and (min-height:700px){body.grv #nav{position:fixed;left:0;right:0;bottom:calc(60px + env(safe-area-inset-bottom));z-index:251;margin:0;padding:8px 11px 0;background:#211f1c;border-top:1px solid #34312d}body.grv #grvB{border-top:0}body.grv #nav button{min-height:40px}body.grv .wrap{padding-bottom:calc(122px + env(safe-area-inset-bottom))}}
/* the evaluation graph can be taken away */""")
    # html
    rep("""<div class="top"><div id="opening">""","""<div class="top"><button id="grvX" hidden><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><div id="opening">""")
    rep("""  <div class="side-col">
    <div id="op2" ""","""    <div id="grvB" hidden><button id="grvO"></button><button id="grvE" class="pri"></button></div>
  <div class="side-col">
    <div id="op2" """)
    # state
    rep("const REP={on:false,","""/* The game review is its own screen: on = showing; from = where it was opened (pages under it, the Play screen or the board);
   back = the board was opened from it, so Back returns to it. Off, the board shows the position and the players, nothing else of the game. */
const GRV={on:false,from:null,back:false};
const REP={on:false,""")
    rep("c=gmOnMain()&&gmRev.clk&&(ply?","c=GRV.on&&gmOnMain()&&gmRev.clk&&(ply?")
    rep("const av=gmOnMain()&&!base0(line)?accGet","const av=GRV.on&&gmOnMain()&&!base0(line)?accGet")
    rep("ac=s=>av&&rp?`<button","ac=s=>!GRV.on?(s===orient&&!!gmRev&&!drill&&(pl||gmOnMain())?grvGo():''):av&&rp?`<button")
    rep("const clk=gmOnMain()&&!branch","const clk=GRV.on&&gmOnMain()&&!branch")
    rep("'<span>Starting position</span>';if(REP.on)repUI();","'<span>Starting position</span>';grvTop();if(REP.on)repUI();")
    # going through the errors: no arrow until the bulb is pressed
    rep("""    mv.push(gmRev.san[k]);col.push({b:'#d5473d',m:'#e08a1e',i:'#2f86c9'}[repGet(gmRev.san)?.j[k]]||'#2f86c9');if(l){""","""    /* no arrows, only the best move when the bulb asks for it */if(l){""")
    rep("with a label over its piece and an arrow to where it went, in the colour of the error. The player","with a label over its piece in the colour of the error, no arrows (owner's choice). The player")
    # on a reload this ran before repNav existed: it threw and the game under review was lost
    rep("gmEval=null;repOff();","gmEval=null;if(REP.on)repOff();")
    # graph: tapping it from a side line goes back to the game
    rep("  if(v!==ply)go(v);}\nfunction gmClkBind","  if(!gmOnMain()){line=variations.find(p=>p.length>=n&&gmRev.san.every((m,i)=>m===p[i]))||gmRev.san.slice();go(v);}else if(v!==ply)go(v);}\nfunction gmClkBind")
    rep("  if(gmRev)if(gmRev)gmRev.me=","  GRV.back=false;if(gmRev)gmRev.me=")
    rep("function repStart(){const rep=gmRev&&repGet(gmRev.san);if(!rep)return;","function repStart(){const rep=gmRev&&repGet(gmRev.san);if(!rep)return;if(!GRV.on)grvOn(GRV.from);")
    rep("can=!REP.on&&gmOnMain()&&gmRev.san.length>=4","can=GRV.on&&!REP.on&&!!gmRev&&gmRev.san.length>=4")
    rep("""  if(!$('#repOv').hidden)$('#repB').innerHTML=repHTML(repArgs());
""","""  if(!$('#repOv').hidden)$('#repB').innerHTML=repHTML(repArgs());grvBtn();
""")
    rep("""if(REP.on&&(!gmRev||drill||base0(line)))repOff();box.hidden=!m&&!REP.on;/* css hides it while going through the errors */""","""if(!gmRev||drill||base0(line)){if(REP.on)repOff();if(GRV.on)grvSet(false);}box.hidden=!GRV.on;/* css hides it while going through the errors; in a side line it stays as it was */""")
    rep("""function gmOpen(r){prClose();""","""/* ---- the review screen ---- */
/* functions, not const: the first drawing of the page comes before this line */
function grvGo(){return `<button class="grvGo">${prText('Review','Análisis')}<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>`;}
/* the title line: Back in the review; on a phone on its side, where no names show, the board's button too */
function grvTop(){const x=GRV.x||=$('#grvX')/* #op2 is emptied on every drawing, with the button in it */,o=$('#op2'),l=LAND.matches;x.hidden=!GRV.on;x.setAttribute('aria-label',prText('Back','Atrás'));if(l)o.prepend(x);else $('.left .top').prepend(x);
  o.querySelector('.grvGo')?.remove();if(l&&!GRV.on&&gmRev&&!drill&&gmOnMain())o.insertAdjacentHTML('beforeend',grvGo());}
function grvBtn(){const b=$('#grvE'),rep=gmRev&&repGet(gmRev.san);$('#grvB').hidden=!GRV.on;if(!GRV.on)return;
  $('#grvO').textContent=prText('Open on board','Abrir en el tablero');b.textContent=gmRev.me?prText('Review my mistakes','Repasar mis errores'):prText('Review the mistakes','Repasar los errores');
  b.disabled=!rep;b.hidden=REP.on||gmRev.san.length<4||!!rep&&!repErrs(rep,gmRev.me).length;}
function grvSet(on){GRV.on=on;if(!on&&REP.on)repOff();document.body.classList.toggle('grv',on);try{if(on)sessionStorage.setItem('ot.rv','1');else sessionStorage.removeItem('ot.rv');}catch(e){}window.navSync?.();grvBtn();if(on)scrollTo(0,0);}
function grvOn(from){if(!gmRev||GRV.on)return;GRV.from=from||null;GRV.back=false;grvSet(true);render();}
function grvOff(back){if(!GRV.on)return;$('#repOv').hidden=true;GRV.back=!!back&&!GRV.from?.board;grvSet(false);render();}
/* Back: errors -> review -> where it was opened; from the board opened in it -> review. false = nothing to do here */
function grvBack(){
  if(!GRV.on){if(!GRV.back||!gmRev||drill)return false;grvOn(GRV.from);return true;}
  if(REP.on){repOff();render();return true;}
  const f=GRV.from;grvOff();GRV.from=null;if(!f)return false;
  if(f.pg?.length){if(f.pg.includes('#prOv'))prShow();f.pg.forEach((id,i)=>{pgOpen(id);const b=$(id).querySelector('.prBody');if(b)b.scrollTop=f.y[i];});}else if(f.play)$('#bOnline').click();
  if(f.gm)$('#gmOv').hidden=false;return true;}
window.grvBack=grvBack;window.grvOff=grvOff;
$('#grvX').onclick=()=>{if(!grvBack())history.back();};
$('#grvO').onclick=()=>grvOff(true);$('#grvE').onclick=()=>repStart();
document.addEventListener('click',e=>{if(e.target.closest('.grvGo'))grvOn(GRV.back?GRV.from:{board:1});});
function gmOpen(r,play){const from={pg:PG.slice(),y:PG.map(id=>$(id).querySelector('.prBody')?.scrollTop||0),gm:!$('#gmOv').hidden,play:!!play||!$('#onOv').hidden};if(GRV.on)grvSet(false);prClose();""")
    rep("sel=null;msg('');render();ccPic(r);}","sel=null;msg('');grvOn(from.pg.length||from.gm||from.play?from:null);ccPic(r);}")
    # navigation
    rep("      setTimeout(showMenu,0);toMenuEntry();});","      if(window.grvBack())return stay();\n      GRV.back=false;setTimeout(showMenu,0);toMenuEntry();});")
    rep("if(!$('#landing').open)unhide();\n","if(!$('#landing').open)unhide();\n/* the page was reloaded inside a review */\n{let rv=0;try{rv=sessionStorage.getItem('ot.rv');sessionStorage.removeItem('ot.rv');}catch(e){}if(rv&&!$('#landing').open&&$('#onOv').hidden)grvOn();}\n")
    rep("function sync(){const hide=vis('#treeOv')","function sync(){const hide=GRV.on||vis('#treeOv')")
    rep("window.navCur=cur;window.closeAllTabs=closeAll;","window.navCur=cur;window.navSync=sync;window.closeAllTabs=closeAll;")
    rep("  function closeAll(){$('#learn').hidden=true;","  function closeAll(){grvOff();$('#learn').hidden=true;")
    rep("$('#grfL').hidden=!gmRev||!!drill;","$('#grfL').hidden=!GRV.on;")
    rep("close();\n        if(r)gmOpen(r);else","close();\n        if(r)gmOpen(r,true);else")
    open(p+'.new','w',encoding='utf-8',newline='\r\n').write(s);
    for i in range(40):
        try:os.replace(p+'.new',p);break
        except OSError:time.sleep(.5)
