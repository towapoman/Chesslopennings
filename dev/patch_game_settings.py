"""In-game settings: the gear moves into the game screen's top bar.
Shows sound, legal moves, coordinates, animation, board, pieces + flip board, auto-queen,
confirm resign/draw, low-time beeps (2 under 10 s, 3 under 5 s), zen mode.
Usage: python patch_game_settings.py <index.html> [...]"""
import sys

R = []
def rep(old, new):
    R.append((old, new))

# --- CSS ---
rep("#onOv .tbar button{min-height:40px;min-width:44px}",
    "#onOv .tbar>button{min-height:40px;min-width:44px}"
    "#onOv .tbar>#gearW{position:relative;top:auto;right:auto;z-index:6;flex:none}#onOv .tbar #gear{width:40px;height:40px;opacity:.85}"
    "#gearW:not(.inGm) .gmOnly{display:none!important}"
    "#gearW.inGm :is(.gmHide,#ntfMsg,#arrTog,#arrOpts,#gearMenu>.xrow,#eloInfo,#eloOpts,#spdTog,#spdOpts,#langTog,#langOpts,#moreMenu){display:none!important}"
    "#onOv.watch #gearW .gmPlay{display:none!important}"
    "#gmFlip{display:flex;align-items:center;gap:10px;width:100%;min-height:40px;padding:0;background:none;border:0;box-shadow:none;color:var(--ink);font-size:14px;font-weight:600;text-align:left}#gmFlip:hover{color:#fff;background:none}"
    ".gmZr{display:flex;align-items:center}"
    "#gmZenI{display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;min-height:0;min-width:0;padding:0;margin-left:6px;border-radius:50%;border:1px solid var(--mut);background:none;color:var(--mut);font:italic 700 11px/1 Georgia,serif;cursor:pointer;flex:none}"
    "#gmZenInfo{margin:0 0 6px 28px;font-size:12px;line-height:1.35;color:var(--mut);white-space:normal}"
    "#onOv.zen #onChat,#onOv.zen .capr.onCap,#onOv.zen .pRt,#onOv.zen #onUser{display:none!important}")

# --- HTML ---
FLIP_SVG = ('<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" '
            'stroke-linejoin="round" aria-hidden="true"><path d="M7 4v16M7 4L3 8M7 4l4 4M17 20V4M17 20l-4-4M17 20l4-4"/></svg>')
rep('<div id="gearMenu" hidden>',
    f'<div id="gearMenu" hidden><button role="menuitem" id="gmFlip" class="gmOnly">{FLIP_SVG}<span>Flip board</span></button>')
rep('<label class="chk"><input type="checkbox" id="ntfOn">', '<label class="chk gmHide"><input type="checkbox" id="ntfOn">')
rep('<label class="chk"><input type="checkbox" id="ntfFr">', '<label class="chk gmHide"><input type="checkbox" id="ntfFr">')
rep('<div id="pcsOpts" class="xopts" hidden><div id="pcs"></div></div>',
    '<div id="pcsOpts" class="xopts" hidden><div id="pcs"></div></div>'
    '<div class="gmOnly">'
    '<label class="chk gmPlay"><input type="checkbox" id="gmAutoQ"> Auto-queen</label>'
    '<label class="chk gmPlay"><input type="checkbox" id="gmConf"> Confirm resign and draw offer</label>'
    '<label class="chk gmPlay"><input type="checkbox" id="gmLowT"> Low-time beeps (10 s, 5 s)</label>'
    '<div class="gmZr"><label class="chk"><input type="checkbox" id="gmZen"> Zen mode</label>'
    '<button id="gmZenI" aria-label="What is this?" aria-expanded="false">i</button></div>'
    '<p id="gmZenInfo" hidden>Hides chat, captured pieces and ratings: just the board, names and clocks.</p></div>')

# --- Spanish ---
rep("'Sound':'Sonido',",
    "'Sound':'Sonido','Flip board':'Girar tablero','Auto-queen':'Coronar siempre dama','Confirm resign and draw offer':'Confirmar rendición y tablas',"
    "'Low-time beeps (10 s, 5 s)':'Pitidos con poco tiempo (10 s, 5 s)','Zen mode':'Modo zen',"
    "'Hides chat, captured pieces and ratings: just the board, names and clocks.':'Oculta el chat, las piezas capturadas y el Elo: solo el tablero, los nombres y los relojes.',")

# --- sounds: 2 beeps under 10 s, 3 beeps (higher) under 5 s ---
rep("case 'low':[0,.16,.32].forEach(d=>tone(t+d,1175,.12,{type:'square',vol:.07}));break;",
    "case 'low':[0,.16,.32].forEach(d=>tone(t+d,1175,.12,{type:'square',vol:.07}));break;\n"
    "    case 'low2':[0,.18].forEach(d=>tone(t+d,1175,.12,{type:'square',vol:.07}));break;\n"
    "    case 'low3':[0,.13,.26].forEach(d=>tone(t+d,1480,.1,{type:'square',vol:.08}));break;")

# --- online / friend game screen ---
rep("let PM=[];const SND={};",
    """let PM=[];const SND={};
  /* in-game settings: the main gear moves into this screen's top bar during a game (see gwPlace).
     G.flip = this game's board is turned; ot.autoQ, ot.gmConf, ot.lowT, ot.zen */
  const GS={q:ls.get('ot.autoQ')==='1',conf:ls.get('ot.gmConf')!=='0',low:ls.get('ot.lowT')!=='0',zen:ls.get('ot.zen')==='1'};
  function vo(){if(!G)return 'w';return G.flip?(G.col==='w'?'b':'w'):G.col;}
  /* the players' bars follow the board: yours at the bottom unless the board is turned */
  function flipBars(){const a=$('#onTop'),b=$('#onBot');if(!a||!b||!G)return;const aFirst=!!(a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING);
    if(aFirst===!G.flip)return;const t=document.createComment('');a.replaceWith(t);b.replaceWith(a);t.replaceWith(b);}
  {const gw=$('#gearW'),home=gw.parentNode,next=gw.nextSibling,tb=ov.querySelector('.tbar'),gm=$('#gearMenu');
    const gwPlace=()=>{const inG=!ov.hidden&&ov.classList.contains('inGame');if(inG===gw.classList.contains('inGm'))return;
      gm.hidden=true;$('#gear').setAttribute('aria-expanded','false');gw.classList.toggle('inGm',inG);
      if(inG)tb.appendChild(gw);else home.insertBefore(gw,next&&next.parentNode===home?next:null);};
    new MutationObserver(gwPlace).observe(ov,{attributes:true,attributeFilter:['hidden','class']});
    const chk=(id,k,v,f)=>{const c=$('#'+id);c.checked=v;c.onchange=()=>{f(c.checked);ls.set(k,c.checked?'1':'0');};};
    chk('gmAutoQ','ot.autoQ',GS.q,v=>{GS.q=v;});chk('gmConf','ot.gmConf',GS.conf,v=>{GS.conf=v;});chk('gmLowT','ot.lowT',GS.low,v=>{GS.low=v;});
    chk('gmZen','ot.zen',GS.zen,v=>{GS.zen=v;ov.classList.toggle('zen',v);});ov.classList.toggle('zen',GS.zen);
    $('#gmZenI').onclick=e=>{e.stopPropagation();const p=$('#gmZenInfo');p.hidden=!p.hidden;e.currentTarget.setAttribute('aria-expanded',String(!p.hidden));};
    $('#gmFlip').onclick=e=>{e.stopPropagation();gm.hidden=true;$('#gear').setAttribute('aria-expanded','false');if(!G)return;G.flip=!G.flip;sl=null;draw();flipBars();};
    $('#legalOn').addEventListener('change',()=>{if(G)draw();});}""")
rep("return (G?G.col:'w')==='w'?'abcdefgh'[c]+(8-w):'abcdefgh'[7-c]+(w+1);};",
    "return vo()==='w'?'abcdefgh'[c]+(8-w):'abcdefgh'[7-c]+(w+1);};")
rep("const o=G?G.col:'w',b=PM.length&&!past?vBd():g.board()", "const o=vo(),b=PM.length&&!past?vBd():g.board()")
rep("if(sq===chk&&(past||!PM.length))cl.push('chk');if(tg.has(sq))cl.push(",
    "if(sq===chk&&(past||!PM.length))cl.push('chk');if(tg.has(sq)&&legalOn)cl.push(")
rep("function onArrows(){const sv=bd.querySelector('.onArr');if(!sv)return;const o=G?G.col:'w';",
    "function onArrows(){const sv=bd.querySelector('.onArr');if(!sv)return;const o=vo();")
rep("if(ms.some(x=>x.promotion)&&!pp){askPromo(bd.parentElement,G.col,p=>{if(p&&myTurn())tryMove(f,t,p);else{sl=null;draw();}});return true;}",
    "if(ms.some(x=>x.promotion)&&!pp){if(GS.q)pp='q';else{askPromo(bd.parentElement,G.col,p=>{if(p&&myTurn())tryMove(f,t,p);else{sl=null;draw();}});return true;}}")
rep("""on('onAbort',()=>GN().abort(G.id).catch(e=>say(e.message)));on('onDraw',()=>{GN().draw(G.id,true).then(()=>say(L('Draw offered','Tablas ofrecidas'))).catch(e=>say(e.message));});
      on('onRes2',e=>{const b=e.currentTarget;if(!b.classList.contains('sure')){b.classList.add('sure');b.textContent=L('Sure?','¿Seguro?');setTimeout(()=>{b.classList.remove('sure');b.textContent=L('Resign','Rendirse');},3000);return;}GN().resign(G.id).catch(err=>say(err.message));});""",
    """/* resign and draw offer: a second tap within 3 s, unless "Confirm resign and draw offer" is off */
      const sure=(b,txt,go)=>{if(GS.conf&&!b.classList.contains('sure')){b.classList.add('sure');b.textContent=L('Sure?','¿Seguro?');setTimeout(()=>{b.classList.remove('sure');b.textContent=txt;},3000);return;}go();};
      on('onAbort',()=>GN().abort(G.id).catch(e=>say(e.message)));on('onDraw',e=>sure(e.currentTarget,L('Offer draw','Ofrecer tablas'),()=>{GN().draw(G.id,true).then(()=>say(L('Draw offered','Tablas ofrecidas'))).catch(err=>say(err.message));}));
      on('onRes2',e=>sure(e.currentTarget,L('Resign','Rendirse'),()=>{GN().resign(G.id).catch(err=>say(err.message));}));""")
rep("function clockUI(){if(!G)return;const past=!live()", "function clockUI(){if(!G)return;flipBars();const past=!live()")
rep("""      /* your clock drops under 15 s on your turn: warning beeps, once a game */
      if(c===G.col&&v!=null&&!G.over){if(v>15000)G.lowArm=1;else if(G.lowArm&&run&&G.g.turn()===c){G.lowArm=0;try{sfx('low');}catch(e){}}}""",
    """      /* your clock on your turn: two beeps under 10 s, three under 5 s (each again only after the clock went back above it) */
      if(c===G.col&&v!=null&&!G.over){if(v>10000)G.lowA=1;if(v>5000)G.lowB=1;
        if(run&&GS.low&&G.g.turn()===c){if(v<=5000&&G.lowB){G.lowB=0;G.lowA=0;try{sfx('low3');}catch(e){}}else if(v<=10000&&G.lowA){G.lowA=0;try{sfx('low2');}catch(e){}}}}""")

for path in sys.argv[1:]:
    s = open(path, encoding='utf-8', newline='').read()
    for old, new in R:
        n = s.count(old)
        assert n == 1, (path, n, old[:90])
        s = s.replace(old, new)
    open(path, 'w', encoding='utf-8', newline='').write(s)
    print('patched', path)
