# PF-189 — Humedal del Remanso

- **Agente:** agente-161
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** — (sin commit, según directriz)
- **Carril:** 5 — Mundo y exploración

## Qué se hizo

Se abrió `meadow-wetland` al este del Remanso, con pasarela transitable, charca, hotel de insectos, vegetación acuática, dos recursos estacionales y avistamientos basados en la fauna existente. El acceso se obtiene observando el nuevo punto del Remanso después de reparar el puente; los viajes, visitas, guardados y rutas de Brota aplican ambos requisitos.

## Decisiones y por qué

- El punto de observación `{480,208,48,32}` abre `zoneUnlocks.wetland` únicamente tras reparar el puente. Se mantiene la flag del Humedal como fuente de verdad y las partidas antiguas no se desbloquean automáticamente.
- Se reutilizaron los sistemas existentes de anfibios, hotel de insectos y recursos silvestres. No se añadieron especies ni sprites, y no se movieron estructuras, carreras ni el refugio.

## Archivos tocados

- `juego/game.js` — zona, conexiones, desbloqueo, colisiones, contenido natural e ilustración.
- `juego/game.test.js` — viajes, guardado, mapa, rutas, requisitos, avistamientos y recursos.
- `PROPUESTAS_JUEGO.md` — cierre de PF-189.
- `docs/agentes/PF-189-humedal-del-remanso.md` — este informe.

## Pruebas

- `node --check .\juego\game.js` — correcto.
- `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js` — 569/569 pasaron.
- `graphify update . --no-cluster` — grafo actualizado.
- Revisión en navegador con `python -m http.server 8011`, en `http://localhost:8011/juego/`: canvas presente, sin errores de consola ni respuestas fallidas; con `E` se viajó al Remanso (`700,302`) y se volvió al Humedal (`48,302`). Las reglas bloquearon el viaje sin permiso y con el puente sin reparar.

## Cómo verificarlo a mano

1. Repara el Puente Viejo y acércate al nuevo punto de observación en el Remanso; pulsa `E` para abrir el camino.
2. Sal por la derecha hacia el Humedal y vuelve por la salida oeste; comprueba las llegadas en ambos mapas.
3. En el Humedal, observa la charca según estación, clima y hora. Los visitantes del hotel usan el estado del hotel existente y se registran una sola vez.

## Pendientes y riesgos

- Sin pendientes de código. Para aislar la revisión visual se usó el puerto `8011`, porque la pestaña preexistente de `localhost:8000` servía una versión anterior. Sus claves de guardado quedaron con una ranura inicial; no había una copia previa de las demás ranuras de ese origen para restaurarlas. La prueba final se hizo en el origen separado `8011`.