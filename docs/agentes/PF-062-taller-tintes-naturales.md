# PF-062 — Taller de tintes naturales

- **Agente:** Agente 34
- **Fecha:** 2026-12-12
- **Estado final:** Hecha
- **Carril:** 6 — Sistemas y comodidad

## Qué se hizo

Se añadió una flor recolectable en el Prado y tres recetas que la combinan con bayas, hierbas o setas para fabricar tintes naturales. Desde el menú de decoración de la granja se pueden aplicar los tintes a las piezas colocadas; el gasto de ingredientes y el color elegido se conservan al guardar y cargar.

## Decisiones y por qué

- La flor silvestre es un recurso nuevo del Prado —no un cultivo del catálogo— porque no había flores existentes que cumplieran ese papel; no se puede vender y reaparece cada dos días.
- Todas las decoraciones comprables son compatibles con tintes; las decoraciones del escenario no se modifican.
- Fabricar y aplicar tintes solo está permitido en la granja, donde se encuentra el taller.

## Archivos tocados

- `juego/game.js` — recurso floral, recetas, reglas de fabricación/aplicación, normalización, inventario, taller y renderizado de tintes.
- `juego/game.test.js` — recolección y reaparición floral; fabricación, aplicación, rechazos y persistencia.
- `juego/index.html` — sección del taller e instrucciones.
- `juego/style.css` — presentación del selector, recetas y muestras de color.
- `juego/README.md` — controles y recursos actualizados.
- `propuestas/agente-34.md` — propuesta nueva para el tablero.
- `TAREA.txt` — eliminado por solicitud.

## Pruebas

```text
node --check .\juego\game.js
Correcto (código de salida 0).

node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
Correcto: 142 aprobadas, 0 fallidas, 0 canceladas y 0 omitidas.

graphify update . --no-cluster
Correcto: grafo actualizado con 1391 nodos y 2523 enlaces.
```

## Cómo verificarlo a mano

1. Inicia el servidor desde la raíz con `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. Recolecta una flor, dos bayas y compra/coloca una decoración en la granja.
3. Pulsa `P`, fabrica el tinte de bayas y aplícalo a la decoración seleccionada; debe cambiar de color y consumirse una unidad de cada ingrediente indicado.
4. Recarga la partida: el tinte de la decoración debe seguir visible y no debe volver el tinte consumido.

## Pendientes y riesgos

- No se pudo comprobar visualmente el menú ni el renderizado Canvas en un navegador; requiere revisión visual antes de consolidar.
- `graphify update` avisó que omite 200 archivos sin extractor compatible; el grafo se generó, pero no representa esos archivos.