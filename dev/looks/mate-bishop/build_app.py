# The same film for the app: shapes.js + glass.js + engine.js + scene.js + sound.js + glue.js -> mate-bishop.js in the root. What only draws the page of the prototype (src.html) stays out.
import base64, pathlib
h = pathlib.Path(__file__).resolve().parent
rd = lambda n: (h / n).read_text(encoding='utf-8')
o = ["/* The checkmate of the bishop, the one of the epic checkmate animation. MADE BY dev/looks/mate-bishop/build_app.py: change it there, not here.\n   mate.js loads it later, by itself, and calls BISHOP.can / BISHOP.play. */\n",
     "const HORSE='%s';\n" % base64.b64encode((h / 'knight-lo.bin').read_bytes()).decode()]
o.append("const TAPE='%s';\n" % base64.b64encode((h / 'sound.aac').read_bytes()).decode())
for f in ('shapes.js', 'glass.js', 'engine.js', 'scene.js', 'sound.js'): o.append(rd(f).rstrip() + '\n')
o.append(rd('glue.js').replace('/*PAINTER*/\n', rd('painter.js')))
(h.parents[2] / 'mate-bishop.js').write_text(''.join(o), encoding='utf-8', newline='\n')
