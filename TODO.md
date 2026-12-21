# Pendiente

## Activar las premoves con la app cerrada (una vez, en tu PC)

Sin esto, las premoves de las partidas diarias solo se juegan con la app abierta.

1. Abre una terminal en la carpeta `premove` del proyecto.
2. Escribe: `npx wrangler deploy`
3. Si sale un error sobre "KV":
   - escribe `npx wrangler kv namespace create PM`
   - copia el `id` que te da en `premove/wrangler.toml`, debajo de `binding = "PM"`, así: `id = "..."`
   - vuelve al paso 2.

Cuando funcione, al guardar una premove la app dice "1 premove guardada · también con la app cerrada".

Ojo: el servidor guarda el token de Lichess de quien guarde premoves (el tuyo y el de cualquiera que use tu app), en tu Cloudflare.
