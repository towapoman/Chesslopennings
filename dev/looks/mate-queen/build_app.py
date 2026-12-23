# The same film for the app: shapes.js + ink.js + engine.js + scene.js + sound.js + glue.js -> mate-queen.js in the root. What only draws the page of the prototype (src.html) stays out.
import base64, pathlib
h = pathlib.Path(__file__).resolve().parent
rd = lambda n: (h / n).read_text(encoding='utf-8')
o = ["/* The checkmate of the queen, the one of the epic checkmate animation. MADE BY dev/looks/mate-queen/build_app.py: change it there, not here.\n   mate.js loads it later, by itself, and calls QUEEN.can / QUEEN.play. */\n",
     "const HORSE='%s';\n" % base64.b64encode((h / 'knight-lo.bin').read_bytes()).decode()]
o.append('const TAPES={%s};\n' % ','.join("%s:'%s'" % (k, base64.b64encode((h / (k + '.aac')).read_bytes()).decode() if (h / (k + '.aac')).exists() else '') for k in ('main', 'ram', 'chord')))
for f in ('shapes.js', 'ink.js', 'engine.js', 'scene.js', 'sound.js'): o.append(rd(f).rstrip() + '\n')
o.append(rd('glue.js').replace('/*PAINTER*/\n', rd('painter.js')))
(h.parents[2] / 'mate-queen.js').write_text(''.join(o), encoding='utf-8', newline='\n')
