# PF-097 — Comedero para aves silvestres

- **Agente:** agente-69
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** commit local en `agente/69`; SHA omitido para evitar autorreferencia.
- **Carril:** asignación aislada PF-097

## Qué se hizo

Se añadió a la tienda un comedero que se coloca en un espacio libre de la granja y se rellena con una semilla elegida. El jilguero visita el comedero por la mañana con sol y el carbonero por la tarde con lluvia; las observaciones se incorporan a la guía de aves y se conservan al cargar.

## Decisiones y por qué

- El comedero y las aves se dibujan con Canvas, en lugar de añadir sprites, para mantener el flujo de assets existente.
- El día del último relleno se guarda en la decoración; así, la semilla se consume una sola vez por jornada y el dato se sanea al cargar.

## Archivos tocados

- `juego/game.js` — compra, colocación, relleno, visitas condicionadas, dibujo e integración con la guía y el guardado.
- `juego/game.test.js` — compra, colocación, duplicados, consumo de semilla, condiciones, observación y persistencia.
- `juego/README.md` — controles y horarios del comedero y las nuevas aves.
- `docs/agentes/PF-097-comedero-aves-silvestres.md` — informe de cierre.
- `propuestas/agente-69.md` — nueva propuesta PF-103.
- `TAREA.txt` — eliminado al completar el trabajo.

## Pruebas

- `node --test --test-name-pattern=comedero .\juego\game.test.js`: 3/3 pruebas aprobadas.
- `node --check .\juego\game.js`: correcto.
- `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js`: 259/259 pruebas aprobadas.
- `git diff --check`: correcto.
- Edge headless cargó `http://127.0.0.1:8000/juego/` y capturó la pantalla inicial con HUD y lienzo visibles; no se simuló la interacción con el comedero en navegador.

## Cómo verificarlo a mano

1. Inicia el servidor desde la raíz con `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. En la granja, compra el comedero en la tienda; selecciónalo con `P` y colócalo con `E` en un espacio libre.
3. Elige una semilla con `Q`, acércate al comedero y pulsa `E`. Comprueba que se consume una unidad y que repetir la acción ese día no consume otra.
4. En una mañana soleada, observa al jilguero; en una tarde lluviosa, observa al carbonero. Abre la guía de aves y comprueba que registra ambas especies.
5. Guarda y vuelve a cargar la partida; verifica que el comedero, su relleno diario y las observaciones siguen presentes.

## Pendientes y riesgos

- No se verificó manualmente en navegador la compra y el ciclo de visitas del comedero; la captura solo confirma el arranque visual del juego. El tablero `PROPUESTAS_JUEGO.md` queda sin cambios para que lo actualice el coordinador del worktree aislado.