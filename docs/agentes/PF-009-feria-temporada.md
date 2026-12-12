# PF-009 — Feria de temporada en Villa Semilla

- **Agente:** Junie-museo-ola4
- **Fecha:** 2026-12-11
- **Estado final:** Hecha
- **Commit:** — (sin commit)
- **Carril:** 4

## Qué se hizo

Se añadió un puesto temporal en la plaza de Villa Semilla, visible e interactivo los días 7, 14, 21 y 28 de cada ciclo de 28 días. Ofrece dos actividades: presentar un cultivo en el concurso de cosecha o compartir un plato preparado en la merienda de la plaza. Cada actividad se puede completar una sola vez por feria; ambas consumen el producto presentado, entregan monedas y guardan su progreso.

## Decisiones y por qué

- El calendario del juego ya es de 28 días, así que las cuatro fechas se derivan de `state.day` y se repiten en cada ciclo, sin añadir un calendario paralelo.
- El concurso paga `ceil(precio de venta del cultivo × 1.5)`; la merienda paga `max(10, ceil(precio del plato × 0.5))`. Así los premios dependen del valor de los productos.
- Las participaciones se guardan como pares de día absoluto y actividad, lo que impide repetir una actividad durante la misma feria y permite volver a participar en la siguiente.
- Los platos admitidos proceden de las recetas vendibles existentes; el puesto sólo aparece en Villa Semilla durante los días de feria.

## Archivos tocados

- `juego/game.js` — calendario, reglas, validación, persistencia, puesto, colisión e interfaz.
- `juego/game.test.js` — pruebas de calendario, premios, límites de participación, ubicación y normalización de guardado.
- `juego/index.html` y `juego/style.css` — panel y presentación de las actividades.
- `PROPUESTAS_JUEGO.md` — cierre y verificación de PF-009.
- `docs/agentes/PF-009-feria-temporada.md` — este informe.

## Pruebas

- Pruebas específicas de feria — **4/4** aprobadas.
- Suite completa: `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js` — **132/132** aprobadas.
- `node --check .\juego\game.js` — correcto.
- `git diff --check` — correcto.
- Prueba en Edge aislado: desde 40 monedas, las dos actividades dejaron 74; se consumieron una lechuga y una ensalada, el intento repetido de cosecha fue rechazado y ambas participaciones siguieron completadas tras recargar. `Escape` y el botón «Cerrar» cerraron el panel.

## Cómo verificarlo a mano

1. En un día de feria (7, 14, 21 o 28), viaja a Villa Semilla y acércate al puesto de la plaza.
2. Pulsa `E`; presenta un cultivo y un plato que lleves en la mochila. Comprueba los premios, el consumo y que cada actividad queda completada.
3. Intenta repetir una actividad y confirma que no consume más productos. Recarga la partida y vuelve al puesto para comprobar que el progreso persiste.

## Pendientes y riesgos

Ninguno.