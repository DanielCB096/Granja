# PF-069 — Volumen separado para música y efectos

- **Agente:** agente-41
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** PF-069: Volumen separado para musica y efectos (hash en el resumen de cierre)
- **Carril:** asignación directa (agente-41)

## Qué se hizo

El jugador puede regular la música y los efectos de sonido por separado, con controles de 0 a 100 % dentro del panel «Controles». Los dos niveles y el silencio global se guardan en este navegador y se restauran al recargar, sin depender de las ranuras de partida.

## Decisiones y por qué

- Se guardan las preferencias en una clave propia de `localStorage`, en lugar de incluirlas en la partida, para que se mantengan al cambiar de ranura.
- Se conserva el botón global de silencio y también se guarda su estado; así, la música y los efectos permanecen silenciados tras recargar.
- Los deslizadores usan porcentajes enteros y límites de 0 a 100; valores inválidos recuperan el valor predeterminado y no impiden continuar si Web Audio no está disponible.

## Archivos tocados

- `juego/audio.js` — ganancia independiente y controlable para música y efectos.
- `juego/audio.test.js` — independencia, límites, silencio global y ausencia de Web Audio.
- `juego/game.js` — normalización, lectura y guardado de preferencias, y conexión de controles.
- `juego/game.test.js` — valores válidos, inválidos, corruptos y persistencia de ajustes.
- `juego/index.html` — controles accesibles de volumen y ayuda visible.
- `juego/style.css` — presentación de los controles de volumen.
- `juego/README.md` — documentación de controles y persistencia.
- `propuestas/agente-41.md` — propuesta nueva para el tablero.
- `TAREA.txt` — eliminado al cerrar la tarea.
- `docs/agentes/PF-069-volumen-musica-efectos.md` — este informe.

## Pruebas

- `node --check .\juego\game.js` — correcto.
- `node --check .\juego\audio.js` — correcto.
- `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js` — 223 aprobadas, 0 fallidas, canceladas, omitidas o pendientes.
- `git diff --check` — correcto.
- `graphify update . --no-cluster` — grafo actualizado (1846 nodos, 3278 relaciones; 200 archivos sin extractor compatible).

## Cómo verificarlo a mano

1. Inicia el juego con `python -m http.server 18123 --bind 127.0.0.1 --directory C:\proyectos\proyectos\Granja-agentes\agente-41` y abre `http://127.0.0.1:18123/juego/`.
2. Abre «Controles», cambia música a 35 % y efectos a 72 %; cada etiqueta debe reflejar su valor y sus niveles deben permanecer independientes.
3. Pulsa «Audio» en la cabecera para silenciar ambos canales y recarga. Deben reaparecer los niveles 35 % y 72 %, y el botón debe seguir mostrando el silencio.

En Chrome se realizaron esos pasos: los valores y el silencio global se guardaron y se restauraron tras recargar. Durante el arranque también apareció una solicitud `404` a `/undefined` y el aviso `No se pudo cargar la imagen ../undefined` en `juego/game.js:6693`.

## Pendientes y riesgos

La comprobación de audio pasó, pero la consola del juego no queda limpia por el `404 /undefined` del cargador opcional de imágenes (`optionalBitmap`); es ajeno a PF-069 y no se modificó. `PROPUESTAS_JUEGO.md` no se editó, según la instrucción de que lo actualiza coordinación.