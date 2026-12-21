"""Low-time beeps and confirm resign/draw are always on: no longer settings.
Usage: python patch_game_settings2.py <index.html> [...]"""
import sys
R = [
 ('<label class="chk gmPlay"><input type="checkbox" id="gmConf"> Confirm resign and draw offer</label>', ''),
 ('<label class="chk gmPlay"><input type="checkbox" id="gmLowT"> Low-time beeps (10 s, 5 s)</label>', ''),
 ("'Confirm resign and draw offer':'Confirmar rendición y tablas',", ''),
 ("'Low-time beeps (10 s, 5 s)':'Pitidos con poco tiempo (10 s, 5 s)',", ''),
 ("conf:ls.get('ot.gmConf')!=='0',low:ls.get('ot.lowT')!=='0',", ''),
 ("ot.autoQ, ot.gmConf, ot.lowT, ot.zen */", "ot.autoQ, ot.zen */"),
 ("chk('gmConf','ot.gmConf',GS.conf,v=>{GS.conf=v;});chk('gmLowT','ot.lowT',GS.low,v=>{GS.low=v;});", ''),
 ('a second tap within 3 s, unless "Confirm resign and draw offer" is off */', 'always a second tap within 3 s */'),
 ("if(GS.conf&&!b.classList.contains('sure'))", "if(!b.classList.contains('sure'))"),
 ("if(run&&GS.low&&G.g.turn()===c)", "if(run&&G.g.turn()===c)"),
]
for path in sys.argv[1:]:
    s = open(path, encoding='utf-8', newline='').read()
    for a, b in R:
        assert s.count(a) == 1, (path, s.count(a), a)
        s = s.replace(a, b)
    assert 'GS.conf' not in s and 'GS.low' not in s
    open(path, 'w', encoding='utf-8', newline='').write(s)
