# PF-111 — Geodas ocultas de la mina

- **Agente:** agente-83
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** PF-111: Geodas ocultas de la mina (rama privada `agente/83`).
- **Carril:** 2 — Terreno

## Qué se hizo

La minería puede encontrar geodas, que se abren en la herrería para obtener minerales o gemas decorativas. Las gemas pueden colocarse en la granja y los hallazgos se consultan en un registro que conserva su progreso al guardar y cargar la partida.

## Decisiones y por qué

- La probabilidad de hallar una geoda es del 25 % por extracción exitosa, con una fuente aleatoria inyectable para pruebas reproducibles.
- Las geodas solo se abren junto a la herrería; así la nueva acción forma parte del lugar de minería y mejora de herramientas.
- Las gemas se integran como decoraciones colocables y se dibujan en Canvas sin sprites adicionales; no se ofrecen en la tienda.

## Archivos tocados

- `juego/game.js` — reglas de geodas, inventario, guardado, registro, interfaz y dibujo de gemas.
- `juego/game.test.js` — pruebas de extracción, apertura, restricciones, registro, persistencia y colocación.
- `juego/index.html` — sección de apertura y registro en la herrería.
- `juego/style.css` — presentación del área de geodas.
- `docs/agentes/PF-111-geodas-mina.md` — informe de cierre.
- `propuestas/agente-83.md` — nueva propuesta para el tablero.
- `TAREA.txt` — eliminado al cerrar la tarea.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 308 aprobadas, 0 fallidas
Pruebas dirigidas de geodas — 3 aprobadas, 0 fallidas
graphify update . --no-cluster — correcto
```

## Cómo verificarlo a mano

1. Entra al Prado, acércate a una veta y mina hasta encontrar una geoda; el aviso confirma el hallazgo.
2. Ve a Villa Semilla, acércate a la herrería y abre la sección «Geodas ocultas»; abre una geoda y revisa el contenido y el registro.
3. Si obtienes una gema, abre el menú de decoraciones en la granja y colócala en una casilla libre.
4. Guarda y vuelve a cargar la partida; comprueba el inventario, la gema colocada y el registro de descubrimientos.

## Pendientes y riesgos

- No se realizó una comprobación visual en navegador; las reglas e integración están cubiertas por pruebas automatizadas. Se recomienda revisar el panel de herrería en móvil y escritorio.