# Review screen: the move list folds (closed at first), aligned in columns, without a time on every move. python patch_review_moves.py <repo> ...
import sys,os,time
for repo in sys.argv[1:]:
    p=repo+'/index.html';s=open(p,encoding='utf-8').read()
    def rep(a,b):
        global s;assert s.count(a)==1,(p,s.count(a),a[:80]);s=s.replace(a,b)
    rep("#noteTag,#movesSec>.hd,.repBt)","#noteTag,#movesOne,#movesSec>.hd>.grip,.repBt)")
    rep("body.grv #moves[hidden]{display:flex!important}","""body.grv #movesSec>.hd{margin:0}body.grv #movesTog{flex:1;justify-content:flex-start;min-height:32px}
body.grv #moves{max-height:196px;overflow-y:auto;overscroll-behavior:contain;margin-top:4px}body.grv #moves:not(.branched){display:grid;grid-template-columns:repeat(2,auto minmax(0,1fr) minmax(0,1fr));align-items:center;white-space:normal}body.grv #moves:not(.branched) button{justify-self:start;grid-column:auto}body.grv #moves .n{text-align:right}body.grv #moves .n[style]{grid-column:1/-1;text-align:left}
""")
    rep("const GRV={on:false,from:null,back:false};","const GRV={on:false,from:null,back:false,mv:(()=>{try{return localStorage.getItem('ot.rvMoves')==='1'}catch(e){return false}})()};/* mv = move list unfolded in the review */")
    rep("const clk=GRV.on&&gmOnMain()&&!branch&&gmRev.clk&&n<=gmRev.clk.length?`<small class=\"mt\">${gmFmt(gmRev.clk[n-1][(n-1)%2])}</small>`:'';","/* no time on every move: the clocks beside the names say it */")
    rep("${esc(path[n-1])}${clk}</button>`","${esc(path[n-1])}</button>`")
    rep("const nt=!(drill&&","const nt=!GRV.on&&!(drill&&")
    rep("function setMovesOpen(v){movesOpen=v;$('#moves').hidden=!v;$('#movesTog').setAttribute('aria-expanded',v);try{localStorage.setItem('ot.movesOpen',v?'1':'0')}catch(e){}}","""function setMovesOpen(v){if(GRV.on)GRV.mv=v;else movesOpen=v;mvShow();try{localStorage.setItem(GRV.on?'ot.rvMoves':'ot.movesOpen',v?'1':'0')}catch(e){}}
/* the board and the review each remember whether the moves are folded */
function mvShow(){const v=GRV.on?GRV.mv:movesOpen;$('#moves').hidden=!v;$('#movesTog').setAttribute('aria-expanded',v);}""")
    rep("$('#movesTog').onclick=()=>setMovesOpen(!movesOpen);","$('#movesTog').onclick=()=>{setMovesOpen(!(GRV.on?GRV.mv:movesOpen));if(GRV.on)renderMoves();};")
    rep("document.body.classList.toggle('grv',on);","document.body.classList.toggle('grv',on);mvShow();")
    # accuracy: not beside the names any more, a button that opens the report on every screen
    rep("  const av=GRV.on&&gmOnMain()&&!base0(line)?accGet(gmRev.san):null,rp=av&&repGet(gmRev.san),ac=s=>!GRV.on?(s===orient&&!!gmRev&&!drill&&(pl||gmOnMain())?grvGo():''):av&&rp?`<button class=\"gmAcc rp\">${repTag(av,s)}</button>`:av?`<small class=\"gmAcc\">${accTxt(av,s)}</small>`:'';","  const ac=s=>!GRV.on&&s===orient&&!!gmRev&&!drill&&(pl||gmOnMain())?grvGo():'';")
    rep("picture, name, Elo, result and accuracy, with","picture, name and Elo, with")
    i=s.index("/* beside a name: a button with the accuracy that opens the report */");j=s.index("const repErrs=(rep,me)");s=s[:i]+s[j:]
    i=s.index("const accTxt=(a,c)=>");j=s.index("\n",i)+1;assert j-i<200;s=s[:i]+s[j:]
    i=s.index("if(a&&repGet(g.accS))ov.querySelectorAll('.onAcc')");e="block:'end'});});";j=s.index(e,i)+len(e);assert j-i<400,s[i:j];s=s[:i]+s[j:]
    rep('<button class="onAcc" data-c="${c}"></button>','')
    rep("  /* accuracy next to each name, once the game is over */","  /* the report, once the game is over */")
    i=s.index("  /* computer: the table is always there, under the graph.");j=s.index("\n",s.index("\n",i)+1)+1;assert 'dataset.h!==h' in s[i:j];s=s[:i]+s[j:]
    rep("if(box.hidden){$('#gmRep').dataset.h=$('#gmRep').innerHTML='';return;}repUI();","if(box.hidden)return;repUI();")
    rep('<div class="gmClkN"></div><div id="gmRep"></div></div>','<div class="gmClkN"></div></div>')
    rep("e.target.closest('.gmAcc.rp:not(.end),.repOp')","e.target.closest('#grvP')")
    rep("e.target.closest('#repB .repBt,#gmRep .repBt')","e.target.closest('#repB .repBt')")
    rep('<button id="grvO"></button>','<button id="grvP"></button><button id="grvO"></button>')
    rep("$('#grvO').textContent=prText('Open on board','Abrir en el tablero');","$('#grvP').textContent=prText('Accuracy','Precisión');$('#grvP').hidden=REP.on||gmRev.san.length<4;$('#grvO').textContent=prText('Open on board','Abrir en el tablero');")
    rep("#grvB button{flex:1;min-width:0;min-height:44px;padding:0 8px;font-size:15px}","#grvB button{flex:1;min-width:0;min-height:44px;padding:2px 6px;font-size:14px;line-height:1.15}")
    rep("body.grv #gmRep .repOp{min-height:34px}","")
    # arrows: the review has its own setting, the engine's unless changed there; the board's is not touched
    rep("const arrEff=()=>cur().turn()===orient?arrMe:arrThem;","/* the review keeps its own arrows (engine unless changed there), apart from the board's */\nconst arrRv={me:ls.get('ot.rvArrMe'),them:ls.get('ot.rvArrThem')};for(const k in arrRv)if(!AV.includes(arrRv[k]))arrRv[k]='eng';\nconst arrNow=()=>GRV.on?arrRv:{me:arrMe,them:arrThem};\nconst arrEff=()=>arrNow()[cur().turn()===orient?'me':'them'];")
    rep("function arrUI(){document","function arrUI(){const {me,them}=arrNow();document")
    rep("const v=g.dataset.s==='me'?arrMe:arrThem;","const v=g.dataset.s==='me'?me:them;")
    rep("arrMe===arrThem?AN[arrMe]:`Me ${AN[arrMe]} · Them ${AN[arrThem]}`","me===them?AN[me]:`Me ${AN[me]} · Them ${AN[them]}`")
    rep("function arrPick(side,v){if(side==='me')arrMe=v;else arrThem=v;ls.set('ot.arrMe',arrMe);ls.set('ot.arrThem',arrThem);","function arrPick(side,v){if(GRV.on){arrRv[side]=v;ls.set(side==='me'?'ot.rvArrMe':'ot.rvArrThem',v);}else{if(side==='me')arrMe=v;else arrThem=v;ls.set('ot.arrMe',arrMe);ls.set('ot.arrThem',arrThem);}")
    rep("arrMe==='eng'||arrThem==='eng'||!document","Object.values(arrNow()).includes('eng')||!document")
    rep("classList.toggle('grv',on);mvShow();","classList.toggle('grv',on);mvShow();arrUI();")
    open(p+'.new','w',encoding='utf-8',newline='\r\n').write(s)
    for i in range(40):
        try:os.replace(p+'.new',p);break
        except OSError:time.sleep(.5)
