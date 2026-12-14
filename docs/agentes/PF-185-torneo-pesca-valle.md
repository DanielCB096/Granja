# PF-185 — Torneo de pesca del valle

- **Agente:** agente-156
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** consulta el commit de cierre en la rama `agente/156`
- **Carril:** 156

## Qué se hizo

Se añadió una jornada anual de pesca en verano, día 14, donde se puede presentar una captura desde la guía de peces estando junto al río. La especie y su talla récord determinan los puntos y la medalla; el premio en monedas y el historial de participaciones se conservan al guardar y cargar.

## Decisiones y por qué

- La jornada ocurre el día 42 y se repite cada 112 días, al no estar fijada una fecha concreta en el alcance.
- La puntuación es `2 × talla en cm + precio de venta`; los tramos reproducibles entregan bronce (30 monedas), plata (60) o copa (100). Se eligió una fórmula determinista frente a una tirada aleatoria.
- El inventario apila peces por especie y solo guarda el récord de talla. Por eso se evalúa ese récord al presentar la especie; si un guardado antiguo tiene peces pero carece de récord, se usa la talla mínima válida.
- La entrega exige estar junto a la orilla del Prado del Río para darle un lugar reconocible al torneo, en vez de permitirla desde cualquier zona.

## Archivos tocados

- `juego/game.js` — reglas, fecha anual, premios, saneamiento del historial, guardado y conexión de la guía.
- `juego/game.test.js` — fechas, puntuación, rechazo, repetición anual, persistencia y controles de la interfaz.
- `juego/index.html` — selector de captura, acción, estado e historial del torneo.
- `juego/style.css` — presentación del módulo del torneo.
- `docs/agentes/PF-185-torneo-pesca-valle.md` — este informe.
- `propuestas/agente-156.md` — propuesta futura nueva.
- `TAREA.txt` — eliminado según las instrucciones de cierre.

## Pruebas

- `node --check .\juego\game.js` — aprobado, sin salida.
- `node --test '--test-name-pattern=torneo|guía de peces ofrece' .\juego\game.test.js` — 5/5 pruebas aprobadas.
- `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js` — 490/490 pruebas aprobadas.
- `git diff --check` — aprobado, sin errores.
- `graphify update . --no-cluster` — actualizado: 3.401 nodos y 5.721 relaciones.
- Antes de implementar, la prueba de fecha falló como se esperaba porque `FISHING_TOURNAMENT_DAY` aún no existía (`undefined !== 42`).

## Cómo verificarlo a mano

1. Avanza hasta verano, día 14 (día absoluto 42) y guarda al menos un pez en el inventario.
2. Ve a la orilla del Prado del Río y abre la guía de peces; elige una especie disponible y revisa talla, puntos y premio.
3. Pulsa «Presentar captura»: debe consumir un pez, entregar las monedas correspondientes y añadir la participación al historial.
4. Intenta presentar otra captura ese mismo día: no debe aceptarla. Guarda y vuelve a cargar para comprobar que el historial sigue visible.

## Pendientes y riesgos

- No se hizo una comprobación visual manual en navegador; la presencia de los controles y su enlace con las reglas se cubren con pruebas automatizadas.
- La captura usa el récord de talla de la especie, no la talla individual de cada pez apilado, porque el guardado actual no conserva tamaños por unidad.