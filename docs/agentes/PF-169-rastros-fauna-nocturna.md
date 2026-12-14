# PF-169 — Rastros de fauna nocturna

- **Agente:** agente-140
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Commit local en `agente/140`; SHA omitido para evitar autorreferencia.
- **Carril:** 5 — Mundo y exploración (clasificación temática por alcance).

## Qué se hizo

Se incorporaron huellas de cuatro especies nocturnas que aparecen de forma reproducible según la zona, la hora y el clima. Al examinarlas se registra cada especie una sola vez; la guía nueva muestra pistas para las pendientes y hábitat y condiciones para las descubiertas. El progreso se conserva y sanea al cargar partidas.

## Decisiones y por qué

- Las huellas se dibujan con Canvas, en lugar de añadir sprites, para mantener el alcance en el prototipo y evitar recursos nuevos.
- Las condiciones se declaran en un catálogo de especies, de modo que el filtrado de zona, hora y clima sea determinista y fácil de probar.
- Los IDs descubiertos se normalizan contra el catálogo y eliminan duplicados, evitando datos corruptos en partidas antiguas.

## Archivos tocados

- `juego/game.js` — reglas, estado persistente, dibujos, interacción y guía.
- `juego/game.test.js` — condiciones, descubrimiento único, guía y normalización de guardados.
- `juego/index.html` — botón, panel de guía e instrucciones.
- `juego/style.css` — estilos adaptables para la guía.
- `docs/agentes/PF-169-rastros-fauna-nocturna.md` — informe de cierre.
- `propuestas/agente-140.md` — propuesta nueva del agente.
- `TAREA.txt` — eliminado al completar el trabajo.

## Pruebas

- `node --check .\juego\game.js`: aprobado.
- `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js`: 436/436 pruebas aprobadas.
- `git diff --check`: aprobado.
- `graphify update . --no-cluster`: grafo actualizado (3108 nodos, 5229 aristas).

## Cómo verificarlo a mano

1. Inicia el servidor desde la raíz con `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. En una noche lluviosa, busca las huellas en la granja entre las 19:00 y las 23:00; acércate y pulsa `E` para identificar al erizo.
3. Prueba las pistas del zorro en el Prado durante una noche despejada desde las 20:00, y las del tejón en el bosque durante la lluvia desde las 21:00.
4. Abre «Guía de fauna nocturna» desde la mochila para verificar el nombre y las condiciones de la especie descubierta, y que las especies pendientes conserven sus pistas; recarga la partida y comprueba el progreso.

## Pendientes y riesgos

- No se realizó una comprobación visual en navegador; seguir los pasos manuales para confirmar presentación y accesibilidad de las posiciones de las huellas.