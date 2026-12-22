# Settings made clear: named and explained rows, nothing folded, where the popular moves come from. python patch_settings_clear.py <repo> ...
import sys,re
CHK=lambda id,b,s='',c='':f'<label class="chk{c}"><input type="checkbox" role="switch" id="{id}"><span class="tx"><b>{b}</b>'+(f'<small>{s}</small>' if s else '')+'</span></label>'
ROW=lambda id,b,s,l,c='':f'<div class="sRow"><span class="tx"><b>{b}</b>'+(f'<small>{s}</small>' if s else '')+f'</span><button id="{id}" class="sBtn{c}">{l}</button></div>'
SEG=lambda b,s:f'<div class="sF"><b>{b}</b><div class="seg" data-s="{s}"><button data-v="eng">Engine</button><button data-v="pop">Popular</button><button data-v="off">None</button></div></div>'
def tab(g,n,d):return f'<button data-g="{g}" role="tab"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{d}</svg><span>{n}</span></button>'
TICKS=''.join(f'<span style="left:calc(11px + (100% - 22px)*{i}/9)">{v}</span>' for i,v in ((1,1000),(3,1400),(5,1800),(8,2500)))
def elo(k,n,t):return f'<div class="er"><div class="erh"><span>{t}</span><b id="eloV{k}"></b></div><div class="rs" data-s="{k}"><div class="tk"><div class="fl"></div></div><input type="range" min="0" max="9" step="1" class="lo" aria-label="{n}: lowest Elo"><input type="range" min="0" max="9" step="1" class="hi" aria-label="{n}: highest Elo"></div><div class="rl">{TICKS}</div></div>'
SPD=''.join(f'<label><input type="checkbox" class="spdB" value="{v}"><span>{n}</span></label>' for v,n in (('ultraBullet','UltraBullet'),('bullet','Bullet'),('blitz','Blitz'),('rapid','Rapid'),('classical','Classical'),('correspondence','Correspondence')))
MENU=('<div id="gearMenu" data-t="b" hidden><div id="gTabs" role="tablist">'
 +tab('b','Board','<path d="M4 4h16v16H4zM4 12h16M12 4v16"/>')+tab('e','Analysis','<path d="M4 19V9M10 19V5M16 19v-7M21 19H3"/>')
 +tab('l','My data','<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>')+tab('a','General','<path d="M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4"/>')+'</div>'
 # board (in a game gwPlace reorders it: see there)
 +'<div class="gP" data-p="b"><div class="sF" id="thmF"><b>Board color</b><div id="thm"></div></div><div class="sF" id="pcsF"><b>Pieces</b><div id="pcs"></div></div>'
 +CHK('coordOn','Coordinates','Letters and numbers on the edge')+CHK('animOn','Animate moves','Pieces slide when they move')+CHK('legalOn','Possible move dots','Tap a piece to see where it can go')
 +'<div class="gmOnly"><div class="sCap gmPlay">While playing</div>'+CHK('gmAutoQ','Auto-queen','',' gmPlay')+CHK('gmCfL','Confirm moves','Before each move is sent',' gmPlay')+CHK('gmCfD','Confirm moves (daily)','',' gmPlay')+CHK('gmZen','Zen mode','Hides chat, captured pieces and ratings')+'</div></div>'
 # analysis
 +'<div class="gP" data-p="e"><div id="arrOpts">'+SEG('Arrows on your turn','me')+SEG("Arrows on the opponent's turn",'them')+'</div>'
 +CHK('ebarOn','Evaluation bar','Who is winning, according to the engine')+CHK('elnOn','Best moves',"The engine's lines above the board")
 +CHK('grfOn','Evaluation graph').replace('<label','<label id="grfL" hidden')
 +'<div class="sF" id="popF"><b>Popular moves: from which games?</b><div class="seg" id="popSeg"><button data-v="app">The app\'s own</button><button data-v="li">Only Lichess</button></div><small id="popMsg"></small></div>'
 +'<div class="sF lio"><b>Type of games</b><div class="sPills">'+SPD+'</div></div><div class="sF lio" id="eloOpts"><b>Elo of the players</b>'+elo('me','You','On your turn')+elo('them','Opponent',"On the opponent's turn")+'</div></div>'
 # my data
 +'<div class="gP" data-p="l">'+ROW('bImport','Add lines','Text, PGN or a Lichess study','Import')
 +'<div id="impBox" hidden><textarea id="impTxt" rows="5" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="Paste lines, a PGN or a Lichess study link"></textarea><div class="liBtns"><button id="impGo" class="pri">Import</button><button id="impFile"></button><button id="impNo">Cancel</button></div></div>'
 +ROW('bExport','Share my lines','Copies them as text','Export')+ROW('bBackup','Back up everything','One file with lines, notes, games, progress and settings','Save')+ROW('bRestore','Restore a backup','Adds what is missing, never deletes','Open')+'<input type="file" id="restoreF" hidden></div>'
 # general
 +'<div class="gP" data-p="a"><div class="sRow"><span class="tx"><b id="accT">Account</b><small id="accS" hidden></small></span><button id="bAcc" class="sBtn" hidden>Create account</button></div>'
 +'<div class="sRow" id="liRow"><span class="tx"><b>Lichess</b><small>To play online and use its popular moves</small></span><button id="bLichess" class="sBtn">Connect</button></div>'
 +'<div id="liAsk" hidden><p>Popular moves from 8.2 billion Lichess games instead of the built-in 18M, and you choose the type of games and the Elo.</p><p>Free. You can disconnect anytime.</p><div class="liBtns"><button id="liGo" class="pri">Continue to Lichess</button><button id="liNo">Cancel</button></div></div>'
 +'<div class="sF"><b>Language</b><div class="seg" id="langSeg"><button data-v="es">Español</button><button data-v="en">English</button></div></div>'
 +CHK('sndOn','Sound').replace('<label','<label id="sndL"')+CHK('ntfOn','Game invites','Notifies you even with the app closed',' gmHide')+CHK('ntfFr','Friend requests','Notifies you even with the app closed',' gmHide')+'<p id="ntfMsg" role="status" hidden></p>'
 +ROW('bCredits','Credits','','See')+'</div></div></div>')
CSS="""/* settings: four tabs, every row says what it does and nothing is folded; in a game (.inGm) only the board's, without the tabs */
#gearMenu{position:absolute;right:0;top:100%;margin-top:4px;background:#3c3a37;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.4);width:min(322px,calc(100vw - 16px));box-sizing:border-box;max-height:calc(100dvh - 64px);overflow-y:auto;overscroll-behavior:contain;color:var(--ink);font-size:14px;line-height:1.3}@media (min-width:700px) and (pointer:fine){#gearMenu{width:350px}}
/* never behind the tab bar at the bottom */body.navB:not(.navHide) #gearMenu{max-height:calc(100dvh - 104px - env(safe-area-inset-bottom))}
#gearMenu [hidden],#gearMenu[hidden],#gearMenu.noli .lio{display:none!important}
#gTabs{position:sticky;top:0;z-index:3;display:flex;background:#2b2926}#gTabs button{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:3px;min-height:0;padding:9px 0 7px;border-radius:0;background:transparent;box-shadow:none;color:#b0aeaa;font-size:12px;font-weight:700;line-height:1.2;border-bottom:2px solid transparent}#gTabs button.on{color:#a9d673;border-color:var(--acc);background:#3c3a37}
.gP{display:none;padding:5px 14px 9px}#gearMenu[data-t=b] .gP[data-p=b],#gearMenu[data-t=e] .gP[data-p=e],#gearMenu[data-t=l] .gP[data-p=l],#gearMenu[data-t=a] .gP[data-p=a]{display:block}
.gP>:not([hidden])~:not(.gmOnly,#ntfMsg,#impBox,#liAsk),.gmOnly>label~label,#arrOpts>*+*{border-top:1px solid #4b4844}
#gearMenu :is(label.chk,.sRow){display:flex;align-items:center;gap:12px;min-height:46px;padding:6px 0;box-sizing:border-box;color:var(--ink);font-size:14px;font-weight:400}#gearMenu label.chk{flex-direction:row-reverse}
#gearMenu .gP b{font-size:inherit}.gP .tx{flex:1;min-width:0}.gP .tx b{display:block;font-weight:700}.gP small{display:block;margin-top:1px;font-size:12.5px;line-height:1.3;color:#b0aeaa;overflow-wrap:anywhere}
#gearMenu label.chk input{appearance:none;-webkit-appearance:none;flex:none;position:relative;width:38px;height:22px;border-radius:11px;background:#5f5c57;cursor:pointer;transition:background .15s}#gearMenu label.chk input::after{content:'';position:absolute;left:2px;top:2px;width:18px;height:18px;border-radius:50%;background:#efedea;transition:transform .15s}#gearMenu label.chk input:checked{background:var(--acc)}#gearMenu label.chk input:checked::after{transform:translateX(16px)}
.sF{padding:9px 0}.sF>b{display:block;margin-bottom:7px}.sF>small{margin-top:7px}.sCap{margin:14px 0 2px;font-size:12.5px;font-weight:700;color:#a9d673}
#gearMenu .seg{display:flex;gap:2px;padding:3px;border-radius:8px;background:#262421}#gearMenu .seg button{flex:1;min-width:0;min-height:34px!important;padding:0 6px;border-radius:6px;background:transparent;box-shadow:none;color:#b0aeaa;font-size:13px;font-weight:700}#gearMenu .seg button.on{background:#57534e;color:#fff}
#gearMenu #thm{display:flex;gap:6px}#gearMenu #thm button{flex:1 1 0;display:block;width:auto;min-width:0;height:auto;min-height:0;padding:0;border:0;border-radius:0;overflow:visible;background:none;box-shadow:none;color:#b0aeaa;font-size:12px;font-weight:400;line-height:1.3;text-align:center}#gearMenu #thm span{display:grid;grid-template-columns:1fr 1fr;height:36px;margin-bottom:3px;border:2px solid transparent;border-radius:7px;overflow:hidden}
#gearMenu #pcs{display:flex;gap:6px;overflow-x:auto;overscroll-behavior-x:contain;padding:0 0 6px;scrollbar-width:thin;scrollbar-color:#6a6661 transparent}#gearMenu #pcs button{flex:0 0 58px;display:block;width:58px;height:auto;min-height:0;aspect-ratio:auto;padding:0;border:0;background:none;box-shadow:none;color:#b0aeaa;font-size:12px;font-weight:400;line-height:1.3;text-align:center;white-space:nowrap}#gearMenu #pcs i{display:block;height:50px;margin-bottom:3px;border:2px solid transparent;border-radius:7px;background:var(--dk) center/40px no-repeat}
#gearMenu :is(#thm,#pcs) button.on{color:#fff;font-weight:700}#gearMenu #thm .on span,#gearMenu #pcs .on i{border-color:#fff}
#gearMenu :is(.sBtn,.liBtns button){flex:none;width:auto;min-height:36px;padding:0 13px;border-radius:8px;background:#55524e;box-shadow:none;color:var(--ink);font-size:13px;font-weight:700;white-space:nowrap}#gearMenu :is(.sBtn,.liBtns button).pri{background:var(--acc);color:#17240a}.liBtns{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}
#impBox{padding:2px 0 11px}#impTxt{width:100%;box-sizing:border-box;background:#2b2926;color:var(--ink);border:1px solid #55524e;border-radius:6px;font:13px/1.35 ui-monospace,Menlo,Consolas,monospace;padding:6px;resize:vertical}
#liAsk{padding:2px 0 11px}#liAsk p{margin:0 0 6px;font-size:13px;line-height:1.4}#ntfMsg{margin:0 0 8px;font-size:12.5px;line-height:1.35;color:#e8b04a}
.sPills{display:flex;flex-wrap:wrap;gap:6px}.sPills label{position:relative;cursor:pointer}.sPills input{position:absolute;inset:0;width:100%;height:100%;min-height:0;margin:0;opacity:0;cursor:pointer}.sPills span{display:flex;align-items:center;min-height:34px;padding:0 11px;border-radius:8px;background:#262421;color:#b0aeaa;font-size:13px;font-weight:700}.sPills :checked+span{background:var(--acc);color:#17240a}.sPills :checked+span::before{content:'✓';margin-right:5px}.sPills :focus-visible+span{outline:2px solid #fff}
#eloOpts .er{padding:1px 0 7px}#eloOpts .erh{display:flex;justify-content:space-between;font-size:13px}#eloOpts .erh b{color:#a9d673}#eloOpts .rl{position:relative;height:14px;font-size:11px;color:#b0aeaa}#eloOpts .rl span{position:absolute;top:0;transform:translateX(-50%)}
#gearW:not(.inGm) .gmOnly,#onOv.watch #gearW .gmPlay,#gearW.inGm :is(#gTabs,.gP:not([data-p=b])){display:none!important}#gearW.inGm .gP[data-p=b]{display:block!important}
"""
ES={'My data':'Mis datos','General':'General','Board color':'Color del tablero','Green':'Verde','Brown':'Marrón','Blue':'Azul','Gray':'Gris','Purple':'Violeta','Classic':'Clásicas','Cubist':'Cubistas','Art Deco':'Art déco','Cathedral':'Catedral','Glass':'Cristal','Zombie':'Zombi','Christmas':'Navidad','Meat':'Carne','Words':'Palabras',
'Letters and numbers on the edge':'Letras y números en el borde','Pieces slide when they move':'Las piezas se deslizan al mover','Possible move dots':'Puntos de jugadas posibles','Tap a piece to see where it can go':'Al tocar una pieza, dónde puede ir','While playing':'Al jugar','Before each move is sent':'Antes de enviar cada jugada','Hides chat, captured pieces and ratings':'Oculta chat, capturas y puntuación',
'Arrows on your turn':'Flechas en tu turno',"Arrows on the opponent's turn":'Flechas en el turno del rival','Evaluation bar':'Barra de evaluación','Who is winning, according to the engine':'Quién va ganando, según el motor','Best moves':'Mejores jugadas',"The engine's lines above the board":'Las líneas del motor sobre el tablero','Evaluation graph':'Gráfica de evaluación',
'Popular moves: from which games?':'Jugadas populares: ¿de qué partidas?',"The app's own":'Las de la app','Only Lichess':'Solo Lichess','18 million games included. With Lichess you get 8.2 billion and choose which ones to use.':'18 millones de partidas incluidas. Con Lichess tienes 8.200 millones y eliges cuáles usar.',"Only Lichess games are used, not the app's.":'Solo se usan partidas de Lichess, no las de la app.',"Lichess is not answering. These are the app's games.":'Lichess no responde. Estas son las partidas de la app.',
'Type of games':'Tipo de partidas','Elo of the players':'Elo de los jugadores','On your turn':'En tu turno',"On the opponent's turn":'En el turno del rival','Any':'Cualquiera','Add lines':'Añadir líneas','Text, PGN or a Lichess study':'Texto, PGN o estudio de Lichess','Share my lines':'Compartir mis líneas','Copies them as text':'Las copia como texto','Export':'Exportar','One file with lines, notes, games, progress and settings':'Un archivo con líneas, notas, partidas, progreso y ajustes','Restore a backup':'Recuperar una copia','Adds what is missing, never deletes':'Añade lo que falte, nunca borra','Open':'Abrir',
'To play online and use its popular moves':'Para jugar en línea y usar sus jugadas populares','Connect':'Conectar','Disconnect':'Desconectar','Popular moves from 8.2 billion Lichess games instead of the built-in 18M, and you choose the type of games and the Elo.':'Jugadas populares de 8.200 millones de partidas de Lichess en vez de los 18 millones de la app, y eliges el tipo de partidas y el Elo.','Free. You can disconnect anytime.':'Gratis. Puedes desconectarlo cuando quieras.','Game invites':'Invitaciones a partidas','Friend requests':'Solicitudes de amistad','Notifies you even with the app closed':'Aviso aunque la app esté cerrada','See':'Ver','Popular moves now come from Lichess':'Las jugadas populares ahora salen de Lichess'}
for repo in sys.argv[1:]:
    p=repo+'/index.html';s=open(p,encoding='utf-8').read()
    def rep(a,b,n=1):
        global s;assert s.count(a)==n,(p,s.count(a),a[:90]);s=s.replace(a,b)
    def cut(a,z,b='',inc=False):# from a up to z (z kept unless inc)
        global s;assert s.count(a)==1,(p,s.count(a),a[:90]);i=s.index(a);j=s.index(z,i)+(len(z) if inc else 0);s=s[:i]+b+s[j:]
    # --- styles: the old layers go, one block stays
    cut('#gearMenu{position:absolute;right:0;top:100%','.rs{position:relative;height:30px')
    cut('#eloOpts .rl{position:relative','.seg{display:inline-flex')
    cut('#arrTog,.xtog{display:flex;','.top,.op2{padding-right:70px}')
    cut('#moreMenu{position:relative;margin:4px','button{-webkit-tap-highlight-color')
    cut('#moreMenu>button{padding-right:28px}','#lines{list-style:none')
    cut('#gearW:not(.inGm) .gmOnly{display:none!important}#gearW.inGm :is(.gmHide','#onOv.zen #onChat')
    rep('#prAcc [hidden],#moreMenu #bAcc[hidden]{display:none}','#prAcc [hidden]{display:none}')
    cut('.thmB{gap:12px}.thmB #thm{','\n')
    cut('/* settings menu: compact */','/* game review: its own screen',CSS)
    cut('#gearMenu .xtog>span:not(.xsum),#gearMenu label.chk','/* drilling on a phone (portrait)')
    # --- the menu itself
    cut('<div id="gearMenu" data-t="b" hidden>','\n\n<div id="iosHint"',MENU)
    # --- words
    rep("const P=[[/^You (.+) · Opp (.+)$/","Object.assign(D,{"+','.join(repr(k)+':'+repr(v) for k,v in ES.items())+"});\nconst P=[[/^You (.+) · Opp (.+)$/")
    # --- arrows, language
    cut("  $('#arrSum').textContent=","\n","}")
    cut("$('#langSum').textContent=LANG","/* Elo filter for popular moves.","$('#langSeg').querySelectorAll('button').forEach(b=>{b.classList.toggle('on',b.dataset.v===LANG);b.onclick=()=>{if(b.dataset.v===LANG)return;ls.set('ot.lang',b.dataset.v);location.reload();};});\n")
    cut("const AN={eng:'Engine',pop:'Popular',off:'Off'};\n","\n",'',True)
    cut("$('#arrTog').onclick=","arrUI();")
    # --- popular moves: whose games (ot.popSrc: 'app' or 'li'; with a Lichess login, Lichess unless told otherwise)
    cut("$('#eloI').onclick=","\n",'',True)
    rep("$('#eloV'+k).textContent=eloTxt(b);}\n","{const t=eloTxt(b);$('#eloV'+k).textContent=t==='All'?'Any':t;}}}\n")
    cut("  const a=eloTxt(eloMe),b=eloTxt(eloThem);$('#eloSum')","\n",'',True)
    rep("liAll=fen=>!LI.tok||","liOn=()=>!!LI.tok&&ls.get('ot.popSrc')!=='app',liAll=fen=>!liOn()||")
    cut("$('#spdSum').textContent=","\n","}")
    cut("$('#spdTog').onclick=","spdUI();");cut("$('#eloTog').onclick=","eloUI();")
    cut("  if(!liAll()){if(!LI.tok){drawRows([]","\n",'',True)
    rep("  if(LI.tok){const c=LI.cache.get(","  if(liOn()){const c=LI.cache.get(")
    rep("/* Connected to Lichess: live numbers everywhere","/* Lichess chosen: live numbers everywhere")
    rep("(used whenever Lichess is connected)","(used when Lichess is connected and chosen, liOn)")
    cut("const ELONOTE=","\n",'',True)
    cut("$('#exSrc').addEventListener('click',","\n","""function popUI(){const on=liOn(),e=window.top!==window;$('#gearMenu').classList.toggle('noli',!on);$('#popF').hidden=e&&!LI.tok;$('#popSeg').querySelectorAll('button').forEach(b=>b.classList.toggle('on',(b.dataset.v==='li')===on));
  $('#popMsg').textContent=on?"Only Lichess games are used, not the app's.":'18 million games included. With Lichess you get 8.2 billion and choose which ones to use.';}
/* the box that explains Lichess and connects opens under the row it was asked from */
function liAsk(at){const a=$('#liAsk');if(!a.hidden&&a.previousElementSibling===at){a.hidden=true;return;}at.after(a);a.hidden=false;a.scrollIntoView({block:'nearest'});}
$('#popSeg').onclick=e=>{const b=e.target.closest('button');if(!b)return;const li=b.dataset.v==='li';if(li&&!LI.tok){liAsk($('#popF'));return;}
  if($('#liAsk').previousElementSibling===$('#popF'))$('#liAsk').hidden=true;if(li===liOn())return;ls.set('ot.popSrc',b.dataset.v);clearTimeout(LI.t);if(LI.ctl)LI.ctl.abort();popUI();renderExplorer();};""")
    rep("if(!drill)drawRows(b,BOOKNOTE);return true;}","if(!drill){drawRows(b,BOOKNOTE);if(exOpen)$('#exSrc').textContent=\"Lichess is not answering. These are the app's games.\";}return true;}")
    cut("function liLbl(){","\n","function liLbl(){popUI();const b=$('#bLichess');b.textContent=LI.tok?'Disconnect':'Connect';$('#liRow').hidden=window.top!==window;}")
    rep("boardNote('Lichess connected ✓<br><small>Live moves after the book ends</small>')","boardNote('Lichess connected ✓'+(liOn()?'<br><small>Popular moves now come from Lichess</small>':''))")
    rep("if(e.key==='ot.liTok'){LI.tok=e.newValue;","if(e.key==='ot.popSrc'){popUI();renderExplorer();}if(e.key==='ot.liTok'){LI.tok=e.newValue;")
    cut("const menu=$('#moreMenu');\n","\n",'',True);rep(";menu.classList.remove('info');}",";}")
    rep("$('#bLichess').onclick=()=>{if(LI.tok){gearClose();liDisconnect();return;}const a=$('#liAsk');a.hidden=!a.hidden;};","$('#bLichess').onclick=()=>{if(LI.tok){gearClose();liDisconnect();return;}liAsk($('#liRow'));};")
    rep("$('#liGo').onclick=()=>liConnect();","$('#liGo').onclick=()=>{ls.set('ot.popSrc','li');liConnect();};")
    cut("$('#bBkI').onclick=","\n",'',True)
    # --- colours and pieces with their names
    rep("""<button data-t="${k}" aria-label="${k}" title="${k}"><i style="background:${t[0]}"></i><i style="background:${t[1]}"></i></button>`""","""<button data-t="${k}"><span><i style="background:${t[0]}"></i><i style="background:${t[1]}"></i></span>${k[0].toUpperCase()+k.slice(1)}</button>`""")
    cut("$('#pcsSum').textContent={cburnett","$('#pcs').querySelectorAll")
    rep("""`<button data-p="${k}" aria-label="${k}" title="${k}" style="background-image:${k==='cburnett'?cb:`url(pieces/${k}/wN.svg)`}"></button>`""","""`<button data-p="${k}"><i style="background-image:${k==='cburnett'?cb:`url(pieces/${k}/wN.svg)`}"></i>${{cburnett:'Classic',xmas:'Christmas',deco:'Art Deco',crystal:'Glass'}[k]||k[0].toUpperCase()+k.slice(1)}</button>`""")
    # --- in a game: the switches first (with Sound, from General), then colour and pieces, and what is only for playing last
    rep("if(inG)tb.appendChild(gw);else home.insertBefore","{const q=i=>$('#'+i),l=i=>q(i).closest('label'),P=gm.querySelector('.gP[data-p=b]'),x=P.querySelector('.gmOnly');\n        if(inG)for(const n of [l('coordOn'),l('legalOn'),q('sndL'),l('animOn'),q('thmF'),q('pcsF')])x.before(n);else{for(const n of [q('thmF'),q('pcsF'),l('coordOn'),l('animOn'),l('legalOn')])x.before(n);q('langSeg').parentNode.after(q('sndL'));}}\n      if(inG)tb.appendChild(gw);else home.insertBefore")
    cut("    $('#gmZenI').onclick=","\n",'',True)
    for dead in ['moreMenu','xtog','xsum','eloSum','spdTog','arrTog','gmZenI','bBkI','langTog','pcsTog','eloInfo','infoTxt','ELONOTE','exConn','arrSum']:assert dead not in s,(dead,s[s.index(dead)-80:s.index(dead)+80])
    open(p,'w',encoding='utf-8').write(s)
    p=repo+'/account.js';s=open(p,encoding='utf-8').read()
    rep("    setB.textContent=on?L('Signed in through Google','Sesión iniciada con Google'):L('Create account','Crear cuenta');","""    setB.textContent=on?L('See','Ver'):L('Create account','Crear cuenta');
    setB.classList.toggle('pri',!on);
    const aT=$('#accT'),aS=$('#accS');
    aT.textContent=on?L('Signed in through Google','Sesión iniciada con Google'):checking?L('Account','Cuenta'):L('No account','Sin cuenta');
    aS.textContent=on?mail:checking?'':L('Your lines are only on this device','Tus líneas solo están en este dispositivo');
    aS.hidden=!aS.textContent;""")
    open(p,'w',encoding='utf-8').write(s);print('ok',repo)
