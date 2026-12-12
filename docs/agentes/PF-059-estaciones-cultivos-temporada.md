# PF-059 — Estaciones y cultivos de temporada

- **Agente:** agente-33
- **Fecha:** 2026-12-12
- **Estado final:** Hecha
- **Commit:** registrado en la rama aislada `agente/33`; el SHA se comunica al cierre
- **Carril:** 1 — Economía agrícola

## Qué se hizo

El valle recorre primavera, verano, otoño e invierno en tramos de siete días, muestra la estación en el HUD y cambia los colores del terreno. Cada cultivo respeta sus temporadas; las plantas fuera de época conservan el progreso y reanudan su crecimiento cuando vuelve su estación, mientras que las variedades del invernadero se pueden cultivar todo el año.

## Decisiones y por qué

- La estación se deriva del día del calendario de 28 días, en vez de guardar un campo nuevo; así el calendario existente basta para restaurar el estado.
- Las plantas fuera de temporada quedan en reposo y no se marchitan, para que el jugador conserve las semillas y el progreso invertidos.
- Lluvia, riego manual, aspersores, Brota y compost respetan el reposo estacional; la alternativa de permitir que alguno avanzara cultivos dormidos habría hecho inconsistente la regla.
- Los cambios del paisaje usan paletas y acentos dibujados en Canvas, sin añadir ni regenerar sprites.

## Archivos tocados

- `juego/game.js` — calendario, temporadas de cultivos, crecimiento, acciones de cuidado, HUD, avisos y paleta del terreno.
- `juego/game.test.js` — límites del calendario, guardado/carga, siembra, invernadero y pausa de crecimiento; fechas válidas para la prueba de rotación.
- `juego/index.html` — indicador de estación.
- `juego/style.css` — colores estacionales del HUD.
- `juego/README.md` — reglas de temporada y riego.
- `docs/agentes/PF-059-estaciones-cultivos-temporada.md` — este informe.
- `propuestas/agente-33.md` — propuesta nueva.
- `TAREA.txt` — eliminado según la tarea asignada.

## Pruebas

- `node --check .\juego\game.js` — aprobado.
- `node --test --test-name-pattern='alternar familias|las estaciones duran|la siembra exige|los cultivos fuera' .\juego\game.test.js` — 4/4 aprobadas.
- `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js` — suite completa: 142/142 aprobadas.
- `git diff --check` — aprobado.
- `graphify update . --no-cluster` — no ejecutado: este worktree no contiene `graphify-out/graph.json` para actualizar.

## Cómo verificarlo a mano

1. Sirve el proyecto desde la raíz con `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. Comprueba en la barra superior el día y la estación; tras avanzar del día 7 al 8 debe cambiar de primavera a verano y el terreno debe adoptar otra paleta.
3. En verano, intenta plantar una calabaza: el juego debe explicar que está fuera de temporada y conservar la semilla. Al llegar al día 15 (otoño), debe permitir plantarla.
4. Guarda y vuelve a cargar la partida en otoño; la estación debe seguir correspondiendo al día guardado.

## Pendientes y riesgos

- No se hizo una comprobación visual en navegador; queda revisar allí el HUD y los cambios de paleta.
- La entrada PF-059 de `PROPUESTAS_JUEGO.md` permanece intacta por instrucción del usuario; el coordinador debe registrar el cierre y enlazar este informe.
- No hay grafo previo en este worktree; si el coordinador lo incorpora, deberá generarse o actualizarse desde esa base.