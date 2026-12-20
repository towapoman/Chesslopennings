import sys
for repo in sys.argv[1:]:
    p=repo+'/account.js';s=open(p,encoding='utf-8').read()
    def rep(a,b):
        global s;assert s.count(a)==1,(p,a[:60]);s=s.replace(a,b)
    rep("""function parse(s){""","""/* Keys the app reads fresh each time: a change from another device just updates them, no reload. */
const LIVE=new Set(['ot.friends','ot.frPend']);
/* Never reload under the user's hands (another device changed something): reload when the app goes to the background,
   or now if the user taps Refresh. */
let reloadWanted=false;
function softReload(){
  if(document.visibilityState==='hidden'){location.reload();return;}
  if(reloadWanted)return;reloadWanted=true;
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')location.reload();});
  if(document.getElementById('updPill'))return;
  const t=document.createElement('div');t.id='updPill';
  const s=document.createElement('span');s.textContent=L('Updated on another device','Cambios de otro dispositivo');
  const b=document.createElement('button');b.textContent=L('Refresh','Actualizar');b.onclick=()=>location.reload();
  t.append(s,b);document.body.appendChild(t);
}
function parse(s){""")
    rep("""    let changed=false;const st=stamps();applying=true;
    try{""","""    let changed=false,live=false;const st=stamps();applying=true;
    try{""")
    rep("""          if(next!=null&&next!==loc){localStorage.setItem(k,next);changed=true;}
          if(next!=null)stamp(k,next===x.v?(+x.t||Date.now()):Math.max(st[k]||0,+x.t||0,Date.now()));
          return;""","""          if(next!=null&&next!==loc){localStorage.setItem(k,next);if(LIVE.has(k))live=true;else changed=true;}
          if(next!=null)stamp(k,next===x.v?(+x.t||Date.now()):Math.max(st[k]||0,+x.t||0,Date.now()));
          return;""")
    rep("""        if((+x.t||0)>(st[k]||0)||loc==null){localStorage.setItem(k,x.v);stamp(k,+x.t||Date.now());changed=true;}""",
        """        if((+x.t||0)>(st[k]||0)||loc==null){localStorage.setItem(k,x.v);stamp(k,+x.t||Date.now());if(LIVE.has(k))live=true;else changed=true;}""")
    rep("""    }finally{applying=false;}
    if(keepLocalFriends){""","""    }finally{applying=false;}
    if(live)window.dispatchEvent(new Event('ot-live'));
    if(keepLocalFriends){""")
    rep("""      void pushDirty().then(()=>{if(changed)location.reload();});
      return;
    }
    if(changed)location.reload();""","""      void pushDirty().then(()=>{if(changed)softReload();});
      return;
    }
    if(changed)softReload();""")
    open(p,'w',encoding='utf-8',newline='').write(s)
    p=repo+'/index.html';s=open(p,encoding='utf-8').read()
    rep("""  addEventListener('ot-acc',frWatch);\n""","""  addEventListener('ot-acc',frWatch);\n  addEventListener('ot-live',()=>frRefresh());\n""")
    open(p,'w',encoding='utf-8',newline='').write(s)
    print('ok',repo)
