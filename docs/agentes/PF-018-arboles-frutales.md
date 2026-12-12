# PF-018 — Árboles frutales de cosecha recurrente

- **Agente:** Agente 19
- **Fecha:** 2026-12-12
- **Estado final:** Hecha
- **Commit:** véase el commit `PF-018: resumen` de esta rama.
- **Carril:** 2 — Terreno y edificios

## Qué se hizo

Se añadieron manzano, peral y cerezo como plantones que maduran con ciclos propios de varios días. Al cosecharlos, el árbol permanece en la parcela y vuelve a producir; la fruta se suma al inventario y los días de crecimiento sobreviven al guardado y la carga.

## Decisiones y por qué

- Los frutales crecen con el paso de los días, sin requerir riego ni compost; se distinguen de los cultivos regados por horas y el compost no altera su ciclo.
- El progreso específico solo se agrega a las parcelas con árboles (`fruitTreeDays` y `fruitTreeHarvested`), para conservar la forma del estado de las parcelas existentes.
- Se dibujan directamente en Canvas con colores definidos por especie, sin declarar sprites nuevos ni depender de assets adicionales.

## Archivos tocados

- `juego/game.js` — definiciones, crecimiento por día, cosecha recurrente, guardado, interacción y dibujo de frutales.
- `juego/game.test.js` — ciclos por especie, persistencia, límites, riego y compost.
- `PROPUESTAS_JUEGO.md` — ya contenía la reserva de PF-018 antes de esta implementación; no se editó.
- `docs/agentes/PF-018-arboles-frutales.md` — este informe.
- `propuestas/agente-19.md` — propuesta nueva para el siguiente trabajo.
- `TAREA.txt` — eliminado según las instrucciones del worktree.

## Pruebas

- `node --check .\juego\game.js` — correcto.
- `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js` — 141/141, sin fallos.
- `git diff --check` — correcto.
- `graphify update . --no-cluster` — grafo actualizado.
- `GET http://127.0.0.1:8000/juego/` — HTTP 200; el HTML servido contiene el elemento Canvas. No se pudo hacer una inspección visual real del juego en navegador.

## Cómo verificarlo a mano

1. Desde la raíz, ejecuta `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. Consigue un plantón, selecciónalo y plántalo en una parcela libre; el aviso muestra cuántos días faltan para los primeros frutos.
3. Avanza varios días. El árbol cambia de aspecto, muestra la fruta al madurar y puede cosecharse con `E` sin regarlo.
4. Comprueba que la fruta se añade a la mochila, que el árbol permanece en la parcela y que vuelve a dar fruto tras su plazo de rebrote.
5. Guarda y carga la partida durante el crecimiento o el rebrote; el progreso debe conservarse.

## Pendientes y riesgos

- No se verificó visualmente el Canvas en un navegador; solo se comprobó que la página se sirve con HTTP 200 y contiene el Canvas.
- `PROPUESTAS_JUEGO.md` ya tenía la reserva de PF-018 como `En curso` para Agente 19 al iniciar este trabajo. No se editó; el coordinador debe consolidar el cierre.