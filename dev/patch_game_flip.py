"""Flip board leaves the in-game settings and becomes the 5th button of the arrows row under the board.
Usage: python patch_game_flip.py <index.html> [...]"""
import sys, re
for path in sys.argv[1:]:
    s = open(path, encoding='utf-8', newline='').read()
    def rep(a, b, n=1):
        global s
        assert s.count(a) == n, (path, s.count(a), a[:90])
        s = s.replace(a, b)
    icon = re.search(r'<button id="bFlip"[^>]*>(<svg.*?</svg>)', s).group(1)
    s, n = re.subn(r'<button role="menuitem" id="gmFlip" class="gmOnly">.*?</button>', '', s); assert n == 1
    s, n = re.subn(r'#gmFlip\{[^}]*\}#gmFlip:hover\{[^}]*\}', '', s); assert n == 1
    end = '<path d="M6 6l6 6-6 6M16 6v12"/></svg></button></div><div id="onClkT" hidden></div>'
    rep(end, end.replace('</button></div>', '</button><button id="onFlip" aria-label="${L(\'Flip board\',\'Girar tablero\')}" title="${L(\'Flip board\',\'Girar tablero\')}">' + icon + '</button></div>'), 2)
    rep("n.querySelectorAll('button').forEach(b=>b.disabled=(['s','-1']", "n.querySelectorAll('[data-nv]').forEach(b=>b.disabled=(['s','-1']")
    rep("$('#gmFlip').onclick=e=>{e.stopPropagation();gm.hidden=true;$('#gear').setAttribute('aria-expanded','false');if(!G)return;",
        "/* the row is rebuilt on every move, so listen on the panel */\n    side.addEventListener('click',e=>{if(!e.target.closest('#onFlip')||!G)return;")
    rep("'Flip board':'Girar tablero','Auto-queen'", "'Auto-queen'") if s.count("'Flip board':'Girar tablero'") > 1 else None
    rep("if(!e.target.closest('#onFlip')||!G)return;G.flip=!G.flip;sl=null;draw();flipBars();};",
        "if(!e.target.closest('#onFlip')||!G)return;G.flip=!G.flip;sl=null;draw();flipBars();});")
    open(path, 'w', encoding='utf-8', newline='').write(s)
