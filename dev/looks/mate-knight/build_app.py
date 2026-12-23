# The same knight for the app: ink.js + engine.js + scene.js + sound.js + glue.js -> mate-knight.js in the root. What only draws the page of the prototype (src.html) stays out.
import base64, pathlib
h = pathlib.Path(__file__).resolve().parent
rd = lambda n: (h / n).read_text(encoding='utf-8')
b64 = lambda f: base64.b64encode((h / f).read_bytes()).decode()
o = ["/* The checkmate of the knight, the one of the epic checkmate animation. MADE BY dev/looks/mate-knight/build_app.py: change it there, not here.\n   mate.js loads it later, by itself, and calls KNIGHT.can / KNIGHT.play. Letters: Reggae One (OFL). Voice: made with Kokoro (Apache 2.0). */\n",
     "const HORSE={hi:'%s',lo:'%s'},FONT='%s',VOICE=['%s','%s'];\n" % tuple(map(b64, ('knight-hi.bin', 'knight-lo.bin', 'reggae.ttf', 'voice-1.mp3', 'voice-2.mp3')))]
for f in ('ink.js', 'engine.js', 'scene.js', 'sound.js'): o.append(rd(f).rstrip() + '\n')
o.append(rd('glue.js').replace('/*PAINTER*/\n', rd('painter.js')))
(h.parents[2] / 'mate-knight.js').write_text(''.join(o), encoding='utf-8', newline='\n')
