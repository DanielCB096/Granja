# PF-029 — Calendario de visitantes

- **Agente:** agente-28
- **Fecha:** 2026-12-12
- **Estado final:** Hecha
- **Commit:** Incluido en el commit final PF-029 de esta rama.
- **Carril:** 1 — Economía agrícola

## Qué se hizo

Se añadió un anuncio semanal al almanaque que identificó al visitante, la fecha de llegada y los cultivos que compraría con una prima del 50 %. En la fecha indicada, las ventas aplicaron esa prima al precio de mercado y a cada calidad de cosecha, y mostraron el extra obtenido; al cambiar de semana, el calendario pasó a la siguiente visita según el día guardado y repitió el ciclo de 28 días.

## Decisiones y por qué

- La agenda se calcula a partir del día guardado en lugar de guardar una copia semanal, para que las partidas antiguas migren sin campos nuevos ni riesgo de desincronización.
- La prima se suma al precio de mercado existente y respeta las calidades de cosecha, en vez de fijar un precio distinto que ignoraría las variaciones del mercado.
- Los visitantes aparecen en el calendario como ofertas semanales y no como nuevos NPC con sprite; la venta se hace desde la tienda existente.

## Archivos tocados

- `juego/game.js` — agenda semanal, prima de venta, interfaz del almanaque y mensaje de venta.
- `juego/game.test.js` — pruebas de rotación, migración por día y precio de venta del visitante.
- `juego/index.html` — sección para el calendario semanal dentro del almanaque.
- `juego/style.css` — presentación y desplazamiento del almanaque ampliado.
- `juego/README.md` — controles y reglas del calendario de visitantes.
- `docs/agentes/PF-029-calendario-visitantes.md` — este informe.
- `propuestas/agente-28.md` — nueva propuesta PF-063.
- `TAREA.txt` — eliminado según la asignación del worktree.

## Pruebas

Comandos ejecutados y resultado exacto:

```text
node --check .\juego\game.js
Correcto (código de salida 0).

node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
140 aprobadas, 0 fallidas, 0 canceladas y 0 omitidas.

graphify update . --no-cluster
Correcto; grafo actualizado. Graphify avisó que omite archivos sin extractor compatible.
```

## Cómo verificarlo a mano

1. Sirve el juego desde la raíz con `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. Abre el almanaque desde la mochila: debe anunciar la Cocinera viajera para el día 7, con Lechuga y Zanahoria en la lista y una prima del 50 %.
3. Avanza hasta el día 7 y vuelve al almanaque; se muestran los precios unitarios normales de la visita para ese día.
4. Vende una cosecha solicitada en la tienda: el total debe incluir la prima y el mensaje debe indicar el extra recibido. Tras cambiar al día 8, el almanaque debe anunciar al siguiente visitante para el día 14.

## Pendientes y riesgos

- No se pudo hacer una comprobación visual en navegador en esta sesión. El bloque está conectado a los IDs del HTML y el panel permite desplazarse para mostrar el contenido ampliado.
- Los visitantes son ofertas anunciadas por el calendario; no se añadieron sprites ni personajes visibles en el mapa.