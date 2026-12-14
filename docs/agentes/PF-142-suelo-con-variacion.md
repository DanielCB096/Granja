# PF-142 — Suelo con variación

- **Agente:** agente-115
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Commit de cierre PF-142 (SHA comunicado al finalizar)
- **Carril:** 115

## Qué se hizo

El terreno ahora elige de forma determinista entre cuatro verdes de `CANVAS_PALETTE`, con los tonos oscuros menos frecuentes. Un hash de la ubicación y la coordenada del tile fija las briznas (15 %) y las flores (3 %) en cada render. Los caminos ganan pequeños píxeles de transición en sus bordes, sin cambiar colisiones ni posiciones.

## Decisiones y por qué

- Se usó un hash puro de ubicación y coordenadas en vez de `Math.random`; así el detalle no cambia entre frames ni recargas.
- Se ponderaron los cuatro tonos para evitar que los verdes oscuros formen un damero dominante.
- Los bordes se suavizan con píxeles de la paleta existente, no con antialiasing ni colores hex nuevos.

## Archivos tocados

- `juego/game.js` — paletas del suelo, variación determinista y detalles pixelados de los caminos.
- `juego/game.test.js` — cobertura de estabilidad, cuatro tonos, distribución de tonos oscuros, briznas, flores y variación por ubicación.
- `docs/agentes/PF-142-suelo-con-variacion.md` — informe de cierre.
- `propuestas/agente-115.md` — propuesta futura del agente.
- `TAREA.txt` — eliminado según el flujo del worktree.

## Pruebas

- `node --check .\juego\game.js` — correcto.
- `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js` — 418 aprobadas, 0 fallidas.
- `graphify update . --no-cluster` — grafo actualizado; advierte que algunos archivos sin extractor no se incluyen.

Verificación visual: se sirvió el juego con `python -m http.server 8000 --bind 127.0.0.1` y se abrió `http://127.0.0.1:8000/juego/` en Chrome headless. La granja y sus assets se dibujaron; las solicitudes del juego respondieron `200`/`304`, sin errores de aplicación ni `404` de assets. La primera pasada mostró avisos esperables de `AudioContext` sin gesto; la captura final se hizo con la política de autoplay habilitada. El `404` de `/health` corresponde al sondeo externo del servidor estático, no a un recurso del juego.

## Cómo verificarlo a mano

1. Ejecuta `python -m http.server 8000` desde la raíz y abre `http://localhost:8000/juego/`.
2. Observa los tiles de suelo, las briznas, las flores y los bordes de camino; recarga para comprobar que se conservan.
3. Entra en pueblo, prado y bosque y comprueba que el mismo terreno se dibuja en cada zona; desplázate por el mapa para confirmar que no cambian las colisiones.

## Pendientes y riesgos

La captura de navegador se tomó en la granja; no se hizo una captura separada de pueblo, prado y bosque. Las cuatro zonas pasan por el mismo `drawGround`, que usa la ubicación como semilla determinista.