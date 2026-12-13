# PF-095 — Nidos de observación para aves

- **Agente:** agente-67
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Incluido en el commit de cierre de agente-67.
- **Carril:** 4 — Compañero y colección

## Qué se hizo

Se pueden fabricar cajas-nido con hierba aromática, barro y una flor silvestre, y colocarlas en espacios válidos de la granja. Atraen aves según estación, clima y horario; observarlas amplía la guía de aves, y tanto los nidos como las observaciones se conservan al cargar.

## Decisiones y por qué

- Se reutilizaron `state.decorations` y `state.discoveredBirds` para que la ubicación de los nidos y el progreso de observación usen la persistencia existente, en vez de añadir campos de guardado.
- Las visitas se determinan por estación, clima y hora, sin aleatoriedad, para que las condiciones sean reproducibles.
- La caja-nido se dibuja en Canvas sin un asset externo, evitando añadir un recurso requerido solo por este objeto.

## Archivos tocados

- `juego/game.js` — receta genérica de decoraciones fabricables, caja-nido, aves estacionales, observación y dibujo.
- `juego/game.test.js` — fabricación, colocación, visitas, condiciones de observación y guardado/carga.
- `juego/README.md` — receta y condiciones de aparición.
- `docs/agentes/PF-095-nidos-observacion-aves.md` — este informe.
- `propuestas/agente-67.md` — propuesta nueva para coordinación.
- `TAREA.txt` — eliminado según las instrucciones de la tarea.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 260/260 aprobadas
git diff --check — correcto
```

El servidor `python -m http.server 8000` respondió `200` para `/juego/`, `/juego/game.js` y `/juego/style.css`. No se pudo verificar visualmente el juego: Edge en modo headless reportó un error interno y Chrome no produjo DOM.

## Cómo verificarlo a mano

1. Desde la raíz, ejecuta `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. Reúne una hierba aromática, un barro y una flor silvestre; fabrica la caja-nido en la tienda.
3. En la granja, pulsa `P`, selecciona la caja y usa `E` para colocarla en un espacio libre; prueba también un espacio ocupado.
4. Con una partida en primavera y mañana soleada, acércate al nido y pulsa `E` para observar el carbonero; abre la guía de aves y guarda/carga la partida para comprobar el progreso.
5. Repite con lluvia y en otras estaciones para observar las especies correspondientes.

## Pendientes y riesgos

- La verificación visual interactiva y la comprobación de consola no se completaron en esta sesión; solo se validaron las respuestas HTTP, las reglas automatizadas y los recursos con la suite.