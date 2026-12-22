# Pendiente

## Premoves fuera de la app: que se jueguen solas aunque no estés en la app (una vez, en tu PC)

Objetivo: guardas premoves en una partida diaria, cierras la app, y cuando el rival juega la jugada esperada, tu respuesta se juega sola en Lichess.

El código ya está hecho (`premove/`). Falta solo subir el servidor. Sin esto, las premoves solo se juegan con la app abierta.

1. Abre una terminal en la carpeta `premove` del proyecto.
2. Escribe: `npx wrangler deploy`
3. Si sale un error sobre "KV":
   - escribe `npx wrangler kv namespace create PM`
   - copia el `id` que te da en `premove/wrangler.toml`, debajo de `binding = "PM"`, así: `id = "..."`
   - vuelve al paso 2.

Cuando funcione, en Premoves, arriba de la lista, sale "también con la app cerrada".

Para probarlo: guarda una premove, cierra la app, juega la jugada del rival desde Lichess con otra cuenta y espera 1 o 2 minutos.

Ojo: el servidor guarda el token de Lichess de quien guarde premoves (el tuyo y el de cualquiera que use tu app), en tu Cloudflare.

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

## Pantalla aparte para la revisión de partida

Solo apuntado: no hacerlo hasta que el dueño lo pida.

- Hoy la revisión vive en el tablero normal, mezclada con todo lo demás, y queda un lío.
- Pensar en una pantalla propia para revisar una partida, con sus botones y su información, distinta de la del tablero.
- Desde ahí, un botón para abrir la partida en el tablero normal y verla en él.

## Por decidir: puzles con tus errores

El dueño todavía tiene que pensar si lo quiere. No hacerlo sin preguntar.

Idea: las jugadas malas de tus partidas se convierten en puzles.

## Partida contra el ordenador: pantalla de partida

Solo apuntado: no hacerlo hasta que el dueño lo pida.

- Jugar contra el ordenador es una partida. La pantalla tiene que ser la de una partida, como contra un amigo o en Lichess.
- Hoy se juega en el tablero de estudio, con la barra de nivel abajo. Eso no vale.

## Notas en la posición de salida

Solo apuntado: no hacerlo hasta que el dueño lo pida.

- Si una línea importada o hecha a mano tiene una nota en la posición de salida, esa nota no debe salir al estar en esa posición.
- Varias líneas pueden empezar igual y cada una puede tener su nota: no hay forma de enseñarlas todas ahí.
- La nota sale al abrir esa línea, no en cualquier posición de salida.
- Ejemplo: un estudio de Lichess con una nota al inicio; luego, en un 1 contra 1 contra el ordenador, esa nota salía en la posición de salida.

## Clanker Ideas

Ideas de la IA, **no del dueño**. Si el dueño pregunta qué hay en el to-do, se dicen aparte y con este nombre, "Clanker Ideas", nunca como cosas que añadió él. No hacer ninguna sin que la pida. Si pide una, se quita de aquí.

- **Repasar hoy**: un botón que elige las líneas que toca repasar (las falladas vuelven pronto, las dominadas cada vez menos).
- **Huecos en tu árbol**: marcar la respuesta más popular del rival para la que aún no tienes línea.
- **Entrenar aperturas desde Aprender**: hoy ahí casi todo son puzles.
- **Menos filas en Aprender**: juntar "Historial" e "Historial de entrenos", y esconder "Repasar errores" cuando hay 0.
- **La pista del Árbol** ("Toca… Mantén…") desaparece después de usarla un par de veces.
- **Aviso de memoria llena**: el navegador da poco espacio a la app; si se llena, las partidas y análisis nuevos dejan de guardarse sin avisar. (Explicada al dueño; falta que diga si la quiere.)
