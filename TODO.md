# Pendiente

## Cambiar la calavera de los errores graves (derechos de autor)

- La imagen `img/blunder.png` parece el emoji de Apple, que tiene derechos de autor, y la app es pública. Cambiarla por una de licencia libre (por ejemplo, la de Google Noto).
- Basta con sustituir ese archivo, con el mismo nombre, y quitar el aviso de `CREDITS.md`, `HANDOFF.md` y el comentario de `JM` en `index.html`.

## Arreglar los PGN de Lichess

Que los estudios y archivos PGN de Lichess se importen bien.

- Estudio entero cuando el autor apagó la descarga: hoy solo entra capítulo a capítulo.
- Probar con estudios reales, también con posiciones hechas a mano.
- Probar que un PGN exportado desde la app se abre bien en Lichess.

## Aperturas ya hechas

Mirar cómo añadir a la aplicación aperturas ya hechas.

## Practicar la apertura donde fallaste, desde la revisión de la partida

Solo apuntado: no hacerlo hasta que el dueño lo pida.

- En la revisión de una partida (y al acabarla), ver dónde fallaste en la apertura.
- Un botón para practicarla: el rival te hace las mismas jugadas que en esa partida y tú tienes que responder bien esta vez.

## Volver a la partida después de probar una variante

- Si estás revisando una partida (o algo parecido) y haces una variante, una manera fácil de volver de un toque al punto donde la empezaste y seguir con la partida, sin tener que ir para atrás y luego para adelante.

## Mejores palabras en toda la app, en español y en inglés

- Encontrar una manera de repasar todas las palabras de la aplicación (los menús y el juego en sí) en los dos idiomas.
- Que sean cortas, concisas y tengan sentido: nada de frases raras que no se entienden.

## Repasar errores: ver en el tablero la jugada que hiciste mal

Solo apuntado: no hacerlo hasta que el dueño lo pida.

- Ahora, al repasar errores, enseña el error antes y después de la jugada, y queda raro.
- Probablemente: enseñar en el tablero la jugada mala que hiciste, con una flecha desde donde venía la pieza.
- Un botón "Reintentar" que quita esa jugada y te deja probar otra vez.

## Repasar errores: "Mejor jugada" en el error donde estás

Solo apuntado: no hacerlo hasta que el dueño lo pida.

- Si al repasar errores te mueves a mano por la partida (con las flechas) y llegas a otro error, "Mejor jugada" te lleva de vuelta al error por el que ibas en orden (por ejemplo, el primero).
- Tiene que enseñar la mejor jugada de la posición donde estás, sin moverte a otro sitio.

## Por decidir: guardar premoves desde Analizar, en las partidas diarias

El dueño todavía tiene que pensar si lo quiere. No hacerlo sin preguntar.

- Poder añadir premoves mientras analizas una partida diaria, además de en la sección Premoves (que se queda). Hoy solo se pueden guardar desde esa sección.

## Desafiar a alguien por la app sin puntuación

- Al desafiar a alguien a través de la app, poder elegir que la partida sea sin puntuación (que no cambie el Elo de ninguno). Hoy esa opción ("Puntuada") solo está al jugar por Lichess.

## Icono de Aprender: que la pieza de puzle se entienda mejor

- En el menú, el icono de la pestaña Aprender es un birrete con una pieza de puzle pequeña a cuadros, y la pieza no se entiende bien. Hacer una que se reconozca a la primera, también en el tamaño del móvil.

## Repasar errores en Aprender: ajustes solo con lo que sirve ahí

- Durante una sesión de "Repasar errores" en Aprender, poder abrir los ajustes y que solo salgan las opciones que tienen que ver con eso.
- Durante una partida ya se hace algo así (`inGm` y `gwPlace` en `index.html`): se puede usar la misma manera.

## Que todos los chats respondan con mega resúmenes

No es de la app: es para los agentes (los "clankers").

- Que todos los agentes, en todos los chats, respondan por defecto con un resumen muy corto, para no tener que leer nada más.
- Sitio probable: las instrucciones globales de cada agente (`~/.claude/CLAUDE.md` y `~/.codex/AGENTS.md`), para que valga en todos los proyectos.

## Por decidir: repasar errores sin decirte qué jugada hiciste

El dueño todavía tiene que pensar si merece la pena. No hacerlo sin preguntar.

Idea: te dice que en esa posición hiciste una jugada mala, sin decirte cuál, y tienes que encontrar una buena.

## Por decidir: puzles con tus errores

El dueño todavía tiene que pensar si lo quiere. No hacerlo sin preguntar.

Idea: las jugadas malas de tus partidas se convierten en puzles.

## Clanker Ideas

Ideas de la IA, **no del dueño**. Si el dueño pregunta qué hay en el to-do, se dicen aparte y con este nombre, "Clanker Ideas", nunca como cosas que añadió él. No hacer ninguna sin que la pida. Si pide una, se quita de aquí.

- **Repasar hoy**: un botón que elige las líneas que toca repasar (las falladas vuelven pronto, las dominadas cada vez menos).
- **Huecos en tu árbol**: marcar la respuesta más popular del rival para la que aún no tienes línea.
- **Entrenar aperturas desde Aprender**: hoy ahí casi todo son puzles.
- **Menos filas en Aprender**: juntar "Historial" e "Historial de entrenos", y esconder "Repasar errores" cuando hay 0.
- **La pista del Árbol** ("Toca… Mantén…") desaparece después de usarla un par de veces.
- **Aviso de memoria llena**: el navegador da poco espacio a la app; si se llena, las partidas y análisis nuevos dejan de guardarse sin avisar. (Explicada al dueño; falta que diga si la quiere.)
