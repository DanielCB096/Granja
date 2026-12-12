# PF-055 — Mejoras de herramientas en la herrería

- **Agente:** agente 12
- **Fecha:** 2026-12-12
- **Estado final:** Hecha
- **Commit:** —
- **Carril:** 12

## Qué se hizo

La puerta del edificio «HERRERÍA» abre un panel donde se compran mejoras permanentes para el pico, la azada y la regadera de cobre. El pico añade dos usos diarios, la azada amplía el alcance de plantado y la regadera cubre un cuadro de 3 × 3; los costes y efectos se muestran en el panel y el progreso se conserva al cargar.

## Decisiones y por qué

- Cada herramienta solo tiene una mejora, con costes de 2 cobres para el pico, 1 cobre para la azada y 1 cobre más 1 hierro para la regadera; así se gastan minerales de mina con una progresión sencilla.
- La regadera de cobre es distinta de la mejora de 90 monedas de la tienda: mantiene la compra anterior y amplía el riego a un cuadro de 3 × 3.

## Archivos tocados

- `juego/game.js` — reglas, saneamiento del guardado, efectos de herramientas, interacción con la herrería y panel.
- `juego/index.html` — panel de mejoras.
- `juego/style.css` — presentación del mensaje del panel.
- `juego/game.test.js` — costes, límites, ubicación, efectos, recarga diaria y persistencia normalizada.
- `juego/README.md` — instrucciones jugables y costes.
- `PROPUESTAS_JUEGO.md` — cierre y verificación de PF-055.
- `graphify-out/graph.json` — grafo de código actualizado.

## Pruebas

```text
node --check .\juego\game.js — aprobado
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 141 aprobadas, 0 fallidas
node '--test-name-pattern=herrería|herramientas' '--test' '.\juego\game.test.js' — 3 aprobadas, 0 fallidas
graphify update . --no-cluster — 1386 nodos y 2535 relaciones
```

## Cómo verificarlo a mano

1. Desde la raíz, ejecuta `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. Mina cobre y hierro en las vetas del Prado del Río, vuelve a Villa Semilla y pulsa `E` junto a la puerta del edificio «HERRERÍA».
3. Comprueba los costes y los botones; compra una mejora y verifica el mensaje del efecto y el descuento de minerales. Para el pico debe mostrarse un límite de cinco usos diarios; la regadera de cobre riega hasta nueve parcelas del cuadro 3 × 3.
4. Cierra y vuelve a abrir la partida para comprobar que las herramientas mejoradas siguen marcadas como adquiridas.

## Pendientes y riesgos

No se ejecutó una prueba manual en navegador; la sintaxis y la suite automatizada quedaron aprobadas. Graphify avisó que omite del grafo los archivos sin extractor compatible.