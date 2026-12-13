# PF-075 — Proteger productos de la mochila

- **Agente:** agente-47
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Incluido en el commit de cierre de la rama agente-47.
- **Carril:** Asignación directa en worktree aislado

## Qué se hizo

Desde la mochila se pueden proteger y desproteger los productos vendibles. Las cosechas se protegen por calidad —incluida la excepcional— y los demás productos por unidad de producto; las ventas conservan lo protegido y venden normalmente el resto. La protección se guarda y se restaura al cargar la partida.

## Decisiones y por qué

- La protección de cosechas se guarda por calidad para poder reservar una cosecha excepcional sin impedir la venta de las calidades normal y buena; los demás productos usan una marca única.
- Los objetos que no se pueden vender no ofrecen protección, así no se muestran controles que no tengan efecto en una venta.

## Archivos tocados

- `juego/game.js` — reglas de protección, venta parcial por calidad, normalización, persistencia y controles de mochila.
- `juego/game.test.js` — pruebas de venta, desprotección, guardado/carga y datos inválidos.
- `juego/style.css` — presentación de los botones de protección.
- `docs/agentes/PF-075-proteger-productos-mochila.md` — este informe.
- `propuestas/agente-47.md` — propuesta nueva para el tablero.
- `TAREA.txt` — eliminado según la instrucción de esta asignación aislada.

## Pruebas

- `node --check .\juego\game.js` — correcto.
- `node '--test' '--test-name-pattern=proteger productos|la protección solo admite' '.\juego\game.test.js'` — 2/2 pruebas aprobadas.
- `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js` — 223/223 pruebas aprobadas; sin fallos, saltos ni cancelaciones.
- `git diff --check` — correcto.
- `graphify update . --no-cluster` — grafo actualizado (1831 nodos y 3263 relaciones); Graphify avisó que 200 archivos no tienen extractor compatible.

## Cómo verificarlo a mano

1. Abrir `http://localhost:8000/juego/` con el servidor iniciado desde la raíz del proyecto y tener productos vendibles en la mochila.
2. En la lista de la mochila, pulsar «Proteger» en un producto o en una cosecha de calidad excepcional; debe cambiar a «Protegido».
3. Guardar y volver a cargar la partida; la marca debe seguir activa. Vender productos: los protegidos deben permanecer y los demás venderse.
4. Pulsar «Protegido» para quitar la marca y volver a vender; ese producto debe venderse con normalidad.

## Pendientes y riesgos

La interfaz no se comprobó visualmente en un navegador durante esta ejecución; las reglas y la suite sí quedaron verificadas. Graphify actualizó el grafo de código, pero omitió 200 archivos por no tener extractor compatible.