# PF-045 — Bancas y fogatas de descanso

- **Agente:** agente-29
- **Fecha:** 2026-12-12
- **Estado final:** Hecha
- **Commit:** se incluye en el commit PF-045 de la rama `agente/29`
- **Carril:** 5 — Mundo y exploración

## Qué se hizo

Se añadieron dos bancas en Villa Semilla y una fogata en el Prado, con interacción de descanso y representación dibujada en el lienzo. Confirmar cerca de una estación avanza exactamente dos horas, actualizando el reloj que ya controla rutinas e iluminación; a partir de las 22:00 el descanso se rechaza para no cerrar el día.

## Decisiones y por qué

- Se reutilizó `advanceHours` para mantener sincronizados el reloj, las rutinas NPC y los sistemas existentes, en lugar de modificar la hora directamente.
- Las estaciones usan arte Canvas y colisiones propias para evitar añadir recursos o campos de guardado.
- Se permite descansar solo desde posiciones alcanzables junto a la estación y se prioriza el diálogo si hay un vecino más cercano.

## Archivos tocados

- `juego/game.js` — reglas, selección de interacción, mensajes, colisiones y dibujo de bancas/fogata.
- `juego/game.test.js` — avance de tiempo, cambios de rutina, accesibilidad y rechazos por zona, distancia y medianoche.
- `propuestas/agente-29.md` — propuesta nueva de gallinero productivo.
- `docs/agentes/PF-045-bancas-fogatas.md` — este informe.
- `TAREA.txt` — eliminado según las instrucciones del worktree.
- `graphify-out/graph.json` — actualizado mediante `graphify update . --no-cluster`.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test --test-name-pattern 'descansar en una banca|descansar rechaza' .\juego\game.test.js — 2/2 aprobadas
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 140/140 aprobadas
git diff --check — correcto
graphify update . --no-cluster — grafo actualizado (1384 nodos, 2513 aristas)
```

## Cómo verificarlo a mano

1. Sirve el juego desde la raíz con `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. Viaja a Villa Semilla y acércate a una banca desde un lado libre; debe aparecer el aviso para descansar durante dos horas. Pulsa `E` y comprueba el reloj y la nueva ubicación de los vecinos al cruzar el mediodía o las 18:00.
3. Viaja al Prado, acércate a la fogata desde el sur y repite la interacción; la hora debe avanzar dos horas sin cambiar de día.

## Pendientes y riesgos

- No se hizo una comprobación visual en navegador; el arte, el aviso y el cambio de iluminación quedan pendientes de revisión manual. La lógica de tiempo y la selección de horarios NPC sí están cubiertas por pruebas.
- `PROPUESTAS_JUEGO.md` queda intacto para que el coordinador registre el cierre, el resultado, la verificación y el puntero al informe.