# PF-145 — Personajes 32×32

- **Agente:** agente-112
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Commit de cierre PF-145 (SHA comunicado al finalizar)
- **Carril:** 112

## Qué se hizo

Se regeneraron los 16 personajes con celdas de 32×32, contorno oscuro de un píxel y balanceo alternado en los cuadros de caminar. Las hojas estáticas miden 128×32 (cuatro cuadros) y las de caminar 256×32 (ocho cuadros). El juego ahora recorta las hojas con el tamaño nuevo y las dibuja sin estirar un cuadro de 16×16.

## Decisiones y por qué

- Se conserva el dibujo base de 16×16 y se escala por vecino más cercano dentro de un lienzo de 32×32, dejando margen para el contorno y el balanceo sin recortar; redibujar el arte ocupando todo el cuadro podía cortar accesorios o pies al animar.
- Se mantiene la salida habitual del generador: BMP con color clave, PNG transparente y metadatos de 32×32.

## Archivos tocados

- `generar_personajes.py` — conversión a cuadros de 32×32, contorno y balanceo.
- `juego/game.js` — recorte de cuadros estáticos y de caminar de 32×32.
- `juego/assets.test.js` — comprobación de dimensiones BMP, PNG y metadatos para cada vecino.
- `personajes/` y `personajes/walk/` — BMP, PNG y JSON regenerados para 16 personajes.
- `_preview_personajes.png` y `_preview_caminar.png` — hojas de vista previa regeneradas.
- `TAREA.txt` — eliminado según el flujo del worktree.
- `propuestas/agente-112.md` — propuesta nueva del agente.

## Pruebas

- `python .\generar_personajes.py` — correcto; regeneró 16 personajes y las vistas previas.
- `node --check .\juego\game.js` — correcto.
- `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js` — 415 aprobadas, 0 fallidas.
- `graphify update . --no-cluster` — ejecutado; advirtió que omite archivos sin extractor y no reconstruyó el grafo porque no detectó archivos de código rastreados en el conjunto incremental.

Verificación visual: desde la raíz se sirvió el juego con `python -m http.server 8123` y se abrió `http://127.0.0.1:8123/juego/` en Edge headless. El canvas y los personajes se dibujaron; el registro HTTP mostró respuestas `200` para HTML, JavaScript, JSON y sprites, sin `404`. Edge imprimió un aviso de canal de complemento al arrancar, pero la captura se generó correctamente.

## Cómo verificarlo a mano

1. Ejecuta `python -m http.server 8000` desde la raíz y abre `http://localhost:8000/juego/`.
2. Comprueba los personajes del mapa y muévete con WASD o las flechas para ver la alternancia de los cuadros de caminar.
3. Revisa que el contorno no recorte el sprite y que la consola/red no muestre errores ni `404` de personajes.

## Pendientes y riesgos

El puerto 8000 no respondió en el entorno de verificación, por lo que la pasada visual se hizo en el puerto 8123. No se capturó la consola DevTools; sí se verificó el registro HTTP completo de la carga visual y no hubo respuestas `404`.