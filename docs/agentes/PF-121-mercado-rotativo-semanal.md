# PF-121 — Mercado rotativo semanal

---

- **Agente:** agente-93
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Incluido en el commit final de la rama
- **Carril:** asignación independiente en worktree aislado

## Qué se hizo

La tienda anuncia dos productos vendibles con mejor precio durante cada semana de juego y muestra sus cotizaciones antes de vender. La prima del 25 % se aplica por unidad elegible, se suma a las cotizaciones dinámicas y de calidad, y la oferta permanece estable al guardar y cargar.

## Decisiones y por qué

- Las ofertas avanzan de forma determinista por el catálogo de productos vendibles, dos posiciones por semana; se descartó la selección aleatoria para que el calendario sea reproducible.
- La prima semanal se calcula sobre el precio ya ajustado por calidad, mercado y visitante; así se mantienen esas mecánicas y la interfaz puede enseñar el importe que se pagará.
- El guardado conserva la semana y los dos identificadores, pero `normalizeState` los valida contra la oferta calculada y reconstruye datos antiguos o inválidos.

## Archivos tocados

- `juego/game.js` — calendario y persistencia de ofertas, precio por unidad, integración en ventas y panel de tienda.
- `juego/game.test.js` — rotación, migración, cambio de semana, prima por unidad, protección y combinación con otras bonificaciones.
- `juego/index.html` — sección visible de ofertas semanales en la tienda.
- `docs/agentes/PF-121-mercado-rotativo-semanal.md` — informe de cierre.
- `propuestas/agente-93.md` — nueva propuesta para el tablero.
- `TAREA.txt` — eliminado según el flujo del worktree aislado.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test '--test-name-pattern=mercado semanal|oferta semanal' .\juego\game.test.js — 2/2 aprobadas
node --test '--test-name-pattern=calidades persisten|proteger productos|la tienda cobra el precio|el mercado baja el precio|solo el visitante del día' .\juego\game.test.js — 5/5 aprobadas
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 368/368 aprobadas
graphify update . --no-cluster — 2660 nodos y 4533 relaciones
```

## Cómo verificarlo a mano

1. Servir el proyecto desde la raíz con `python -m http.server 8000` y abrir `http://localhost:8000/juego/`.
2. Abrir la tienda y comprobar el número de semana, sus dos productos ofertados y el precio anunciado por calidad.
3. Vender varias unidades de un producto ofertado y comprobar el mensaje de monedas extra; vender un producto no ofertado no debe recibir esa prima.
4. Dormir hasta la semana siguiente y comprobar que las ofertas rotan; guardar y cargar durante la misma semana conserva los mismos productos.

## Pendientes y riesgos

No se realizó una comprobación visual en navegador; el panel se validó por inspección del HTML y las reglas de oferta y venta por pruebas automatizadas.