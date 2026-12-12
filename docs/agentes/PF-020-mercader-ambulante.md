# PF-020 — Mercader ambulante con inventario rotativo

- **Agente:** Junie-Agente27
- **Fecha:** 2026-12-12
- **Estado final:** Hecha
- **Commit:** Se informa en el cierre de la rama `agente/27`.
- **Carril:** 5 — Mundo y exploración

## Qué se hizo

El mercader aparece en Villa Semilla los días 4, 11, 18 y 25 del calendario, con una oferta reproducible de una semilla y dos objetos que cambia en cada visita. Se puede comprar cada producto una sola vez; la compra descuenta monedas, actualiza el inventario y se conserva al guardar y cargar la partida.

## Decisiones y por qué

- La visita se repite cada 28 días y se muestra en un puesto de la plaza en los días distintos a la feria; así la rotación es predecible y no se solapan los eventos.
- El mercader reutiliza el sprite del tendero existente, evitando añadir un NPC o un asset nuevo.
- Cada artículo tiene una unidad de existencias y su compra se registra para el día actual; el registro se normaliza al cargar y se reinicia al cambiar de día.

## Archivos tocados

- `juego/game.js` — calendario, inventario, persistencia, puesto e interfaz de compra.
- `juego/game.test.js` — pruebas de calendario, compra, rechazos, existencias y normalización.
- `juego/index.html` — panel del mercader.
- `juego/style.css` — estilos del panel.
- `docs/agentes/PF-020-mercader-ambulante.md` — informe de cierre.
- `propuestas/agente-27.md` — propuesta nueva del agente.
- `TAREA.txt` — eliminado según la tarea.

## Pruebas

```text
node --check .\juego\game.js
Correcto (código de salida 0)

node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
142/142 aprobadas

git diff --check
Correcto (código de salida 0)
```

`graphify update . --no-cluster` terminó correctamente y actualizó el grafo con 1.382 nodos y 2.520 relaciones.

## Cómo verificarlo a mano

1. Inicia una partida y avanza hasta el día 4; viaja a Villa Semilla.
2. Acércate al puesto marcado «MERCADER» y pulsa `E`; debe aparecer la semilla de patata, bayas silvestres y mineral de cobre.
3. Compra un producto y confirma que bajan las monedas y aumenta el inventario; el artículo debe quedar desactivado como «Agotado».
4. Guarda y carga la partida, vuelve al puesto el mismo día e intenta comprar el artículo otra vez; no debe descontar monedas ni añadir otra unidad.
5. Avanza hasta el día 11 y comprueba que la oferta ha rotado.

## Pendientes y riesgos

- No se realizó una comprobación visual en navegador; los pasos anteriores quedan como verificación manual pendiente.
- `PROPUESTAS_JUEGO.md` se dejó intacto por instrucción; el coordinador debe actualizar ahí el estado, el resultado, la verificación y el enlace a este informe.