# Backup: a card with the download at the top right, restore brings back really everything, board messages stay 4 s. python patch_backup_card.py <repo> ...
import sys
for repo in sys.argv[1:]:
    p=repo+'/index.html';s=open(p,encoding='utf-8').read()
    def rep(a,b,n=1):
        global s;assert s.count(a)==n,(p,s.count(a),a[:90]);s=s.replace(a,b)
    def cut(a,z,b):
        global s;assert s.count(a)==1,(p,s.count(a),a[:90]);i=s.index(a);j=s.index(z,i);s=s[:i]+b+s[j:]
    # --- messages on the board: 4 s at least, more if long; going on with the board takes them away
    rep("@keyframes bnote{0%{opacity:0;transform:translate(-50%,-50%) scale(.92)}10%{opacity:1;transform:translate(-50%,-50%) scale(1)}75%{opacity:1}100%{opacity:0}}","@keyframes bnote{0%{opacity:0;transform:translate(-50%,-50%) scale(.92)}4%{opacity:1;transform:translate(-50%,-50%) scale(1)}94%{opacity:1}100%{opacity:0}}\n#bkCard{position:fixed;z-index:900;top:calc(48px + env(safe-area-inset-top));right:8px;width:min(340px,calc(100vw - 16px));box-sizing:border-box;padding:12px 14px;border:1px solid #55524e;border-radius:12px;background:#3c3a37;color:var(--ink);box-shadow:0 8px 30px rgba(0,0,0,.5);font-size:14px;line-height:1.35;text-align:left}#bkCard>b{display:block;padding-right:34px}#bkCard small{display:block;margin-top:4px;font-size:12.5px;color:#b9b7b3;overflow-wrap:anywhere}#bkCard .f{color:var(--ink)}#bkCard .x{position:absolute;top:4px;right:4px;width:36px;height:36px;min-height:0;padding:0;background:none;box-shadow:none;color:#b9b7b3;font-size:15px}#bkCard .o{margin-top:10px;min-height:36px;padding:0 13px;border-radius:8px;background:#55524e;box-shadow:none;font-size:13px}")
    rep("#bnote.on{display:block;animation:bnote 1.4s ease forwards}","#bnote.on{display:block;animation:bnote 4s ease forwards}")
    cut("function boardNote(html,ms){","\n","""/* a message on the board: 4 s at least, longer when there is more to read. Going on with the board (touching it, or stepping through the moves) takes it away. */
function boardNote(html,ms){const n=$('#bnote');n.innerHTML=html;ms=Math.max(4000,ms||0,1200+n.textContent.length*55);n.busy=ms>=30000;n.classList.remove('on');n.style.animationDuration=ms/1000+'s';void n.offsetWidth;n.classList.add('on');clearTimeout(n.t);n.t=setTimeout(()=>n.classList.remove('on'),ms+50);}
{const off=()=>{const n=$('#bnote');if(!n.busy)n.classList.remove('on');};
  document.addEventListener('pointerdown',e=>{if(e.target.closest?.('#board,#nav'))off();},true);document.addEventListener('keydown',e=>{if(/^(Arrow|Home$|End$)/.test(e.key))off();},true);}""")
    # --- what the file carries and how it comes back
    rep("'ot.botG','ot.ccGames','ot.noteTr'","'ot.botG','ot.noteTr'")
    rep("   Restoring only adds: lines you already have, and notes/marks you already have for a position, are kept. */","   Restoring adds what is missing and deletes nothing: lines, notes and marks you already have are kept. Only the settings (BK_SET) are the backup's. */")
    rep("const BK_CAP={'ot.pzHist':1000,","/* choices, not progress: the ones in the backup win (a new device already has its own from the first start) */\nconst BK_SET=new Set('theme pieces lang sound anim legal coords eln ebar grf arrMe arrThem rvArrMe rvArrThem elo eloT spd popSrc autoQ zen cfmL cfmD exOpen movesOpen movesOne rvMoves linesOpen onCol onRated onTc2 onTcMore liTc botLv pz trBoardW'.split(' ').map(k=>'ot.'+k));\nconst BK_CAP={'ot.anOp':4000,'ot.pzHist':1000,")
    rep("/* backup value + this device's value -> merged value (null = keep this device's). Lists: union (same entry once), kept in their order and size;","/* backup value + this device's value -> merged value (null = keep this device's). Lists: union (same entry once: the newer one, or completed with what\n   only the backup knows, such as a game's analysis), kept in their order and size; squares records: the higher;")
    rep("if(loc==null)return bak;\n","if(loc==null||BK_SET.has(k))return bak;if(k==='ot.ccGames')return null;\n")
    rep("seen=new Set(A.map(id));\n    let out=A.concat(B.filter(x=>{const i=id(x);if(seen.has(i))return false;seen.add(i);return true;}));if(out.length===A.length)return null;","""at=new Map(A.map((x,i)=>[id(x),i]));let fix=false;
    const out0=A.slice();for(const x of B){const i=id(x),j=at.get(i);if(j===undefined){at.set(i,out0.length);out0.push(x);continue;}
      const y=out0[j];if(!x||typeof x!=='object'||Array.isArray(x)||!y)continue;
      const z=+x.upd>+y.upd||+x.u>+y.u?{...y,...x}:{...x,...y};if(x.rep?.v===2&&y.rep?.v!==2){z.rep=x.rep;z.acc=x.acc;}if(x.mastered)z.mastered=true;
      if(Object.keys(z).some(q=>JSON.stringify(z[q])!==JSON.stringify(y[q]))){out0[j]=z;fix=true;}}
    let out=out0;if(out.length===A.length&&!fix)return null;""")
    rep("return ch?JSON.stringify(o):null;}\n  if(A&&B&&typeof A==='object'","return ch?JSON.stringify(o):null;}\n  if(k==='ot.vision'&&A&&B){const o={...B,...A,hs:{...B.hs,...A.hs},ht:{...B.ht,...A.ht}};for(const q in B.hs||{})if(+B.hs[q]>(+A.hs?.[q]||0)){o.hs[q]=B.hs[q];o.ht[q]=B.ht?.[q];}const t=JSON.stringify(o);return t===JSON.stringify({...B,...A,hs:{...A.hs},ht:{...A.ht}})?null:t;}\n  if(A&&B&&typeof A==='object'")
    # --- the card
    rep("$('#bBackup').onclick=()=>{gearClose();","""/* the card at the top right: what was saved or restored. It stays until it is closed. A web page cannot open the file manager; where the
   browser can (Chrome and Edge on a computer), "Open folder" opens the system's file window at Downloads. */
function bkCard(html,folder){$('#bkCard')?.remove();const c=document.createElement('div'),es=LANG==='es';c.id='bkCard';c.setAttribute('role','status');
  c.innerHTML=html+(folder&&window.showOpenFilePicker&&matchMedia('(pointer:fine)').matches?`<button class="o">${es?'Abrir carpeta':'Open folder'}</button>`:'')+`<button class="x" aria-label="${es?'Cerrar':'Close'}">✕</button>`;
  const l=$('#landing'),put=()=>{const to=l.open?l:document.body;if(c.parentNode!==to)to.append(c);},mo=new MutationObserver(put);put();mo.observe(l,{attributes:true,attributeFilter:['open']});
  c.querySelector('.x').onclick=e=>{e.stopPropagation();mo.disconnect();c.remove();};const o=c.querySelector('.o');if(o)o.onclick=e=>{e.stopPropagation();window.showOpenFilePicker({startIn:'downloads'}).catch(()=>{});};}
{let t=null;try{t=sessionStorage.getItem('ot.bkMsg');sessionStorage.removeItem('ot.bkMsg');}catch(e){}if(t)setTimeout(()=>bkCard(t));}
$('#bBackup').onclick=()=>{gearClose();""")
    i=s.index("  boardNote(es?`Copia guardada ✓<br>");j=s.index("\n",i)
    s=s[:i]+"""  const G=(()=>{try{const a=JSON.parse(data.ls['ot.games']||'[]');return Array.isArray(a)?a:[];}catch(e){return [];}})(),gi=G.filter(g=>g&&g.src==='import').length;
  const N=[[lines.length,'línea|líneas','line|lines'],[n(NOTES),'nota|notas','note|notes'],[n(FLAGS),'bandera|banderas','flag|flags'],[n(MK),'posición marcada|posiciones marcadas','marked position|marked positions'],[G.length-gi,'partida jugada|partidas jugadas','game played|games played'],[gi,'partida importada|partidas importadas','imported game|imported games'],[c('ot.pzHist'),'puzle|puzles','puzzle|puzzles'],[c('ot.pzRuns'),'entrenamiento de puzles|entrenamientos de puzles','puzzle training|puzzle trainings'],[c('ot.drills'),'línea entrenada|líneas entrenadas','drilled line|drilled lines'],[c('ot.friends'),'amigo|amigos','friend|friends']].filter(x=>x[0]).map(x=>x[0]+' '+x[es?1:2].split('|')[+(x[0]!==1)]);
  bkCard(`<b>${es?'Copia guardada':'Backup saved'} ✓</b><small class="f">${a.download}</small><small>${es?'Está en tus descargas.':'It is in your downloads.'}</small><small>${N.concat(es?'Elo, récords, perfil y ajustes':'Elo, records, profile and settings').join(' · ')}</small>`,true);};"""+s[j:]
    rep("  let nx=0;{const B=obj(d.ls);","  let nx=0,full=false;{const B=obj(d.ls),had=k=>{const v=localStorage.getItem(k);return !!v&&v!=='[]';},fresh=!window.ACC?.uid?.()&&!had('ot.friends')&&!had('ot.handle');/* a device without friends or account takes the friend code too */\n    if(fresh&&/^[A-Z0-9]{6}$/.test(B['ot.fid']||'')&&B['ot.fid']!==localStorage.getItem('ot.fid')){try{localStorage.setItem('ot.fid',B['ot.fid']);nx++;}catch(err){full=true;}}\n    ")
    rep("localStorage.setItem('ot.pzN',String(B['ot.pzN']));nx++;}catch(err){}}","localStorage.setItem('ot.pzN',String(B['ot.pzN']));nx++;}catch(err){full=true;}}")
    rep("if(m!=null){try{localStorage.setItem(k,m);nx++;}catch(err){}}}}\n  saveCache();","if(m!=null){try{localStorage.setItem(k,m);nx++;}catch(err){full=true;}}}}\n  saveCache();")
    rep("localStorage.setItem('ot.marks',JSON.stringify(MK));}catch(err){}\n  renderLines();render();\n","localStorage.setItem('ot.marks',JSON.stringify(MK));}catch(err){full=true;}\n  renderLines();render();\n")
    i=s.index("  boardNote(es?`Copia restaurada ✓<br>");e="if(nx)setTimeout(()=>location.reload(),2600);};";j=s.index(e,i)+len(e)
    s=s[:i]+"""  const N=[[nl,'línea|líneas','line|lines'],[nn,'nota|notas','note|notes'],[nf,'bandera|banderas','flag|flags'],[nm,'posición marcada|posiciones marcadas','marked position|marked positions']].filter(x=>x[0]).map(x=>x[0]+' '+x[es?1:2].split('|')[+(x[0]!==1)]);if(nx)N.push(es?'partidas, puzles, progreso y ajustes':'games, puzzles, progress and settings');
  const t=full?`<b>${es?'No cupo toda la copia':'Not all of the backup fitted'}</b><small>${es?'El navegador no tiene más espacio para la app. Tu archivo sigue bien: guárdalo.':'The browser has no more room for the app. Your file is fine: keep it.'}</small>`
    :`<b>${es?'Copia recuperada':'Backup restored'} ✓</b><small>${N.length?(es?'Recuperado: ':'Brought back: ')+N.join(' · '):es?'Ya lo tenías todo.':'You already had everything.'}</small>`;
  if(!nx){bkCard(t);return;}/* the app starts again to pick everything up, and says it then */
  try{sessionStorage.setItem('ot.bkMsg',t);}catch(err){}boardNote(es?'Recuperando la copia…':'Restoring the backup…',30000);setTimeout(()=>location.reload(),1500);};"""+s[j:]
    # --- words
    rep("One file with lines, notes, games, progress and settings","One file with everything: lines, notes, games, puzzles, drills, progress and settings",2)
    rep("Un archivo con líneas, notas, partidas, progreso y ajustes","Un archivo con todo: líneas, notas, partidas, puzles, entrenos, progreso y ajustes")
    rep("Adds what is missing, never deletes","Adds what is missing and brings its settings. Deletes nothing",2)
    rep("Añade lo que falte, nunca borra","Añade lo que falte y pone sus ajustes. No borra nada")
    open(p,'w',encoding='utf-8').write(s);print('ok',repo)
