# PF-090 — Cuaderno de rotación de cultivos

- **Agente:** agente-62
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** SHA indicado en la entrega
- **Carril:** 62

## Qué se hizo

Se añadió un cuaderno que muestra por parcela las tres siembras recientes, el cultivo activo y el efecto actual de la rotación. La previsión usa la misma fórmula que la cosecha, incluidos los modificadores de especialización y el remanente de rendimiento, y el historial existente permanece guardado con la partida.

## Decisiones y por qué

- Se reutilizó el historial `rotationHistory` y se compartió el cálculo entre la consulta del cuaderno y la cosecha, en lugar de añadir datos persistentes o mantener una previsión paralela que pudiera quedar desincronizada.
- Se muestran solo parcelas desbloqueadas y se identifican por nombre, número y zona para facilitar la lectura de parcelas personalizadas.

## Archivos tocados

- `juego/game.js` — consulta del cuaderno, cálculo compartido del rendimiento y panel interactivo.
- `juego/game.test.js` — historial, efectos, previsión exacta y restauración de partida.
- `juego/index.html` — acceso y diálogo del cuaderno.
- `juego/style.css` — presentación del panel y estados de rotación.
- `docs/agentes/PF-090-cuaderno-rotacion-cultivos.md` — informe de cierre.
- `propuestas/agente-62.md` — nueva propuesta para el tablero.
- `TAREA.txt` — eliminado según el flujo del worktree.

## Pruebas

Comandos ejecutados y resultado:

```text
node --check .\juego\game.js
Correcto (código de salida 0).

node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
258 pruebas aprobadas; 0 fallidas, canceladas o omitidas.
```

## Cómo verificarlo a mano

1. Abrir `http://localhost:8000/juego/` y pulsar «Rotación de cultivos».
2. Revisar que cada parcela disponible muestre su nombre, zona, siembras recientes y el modificador aplicable.
3. Sembrar tres veces seguidas el mismo cultivo en una parcela y confirmar el −25%; alternar familias en otra y confirmar el +10% y la estimación de cosecha.
4. Cosechar, guardar y volver a cargar la partida; abrir el cuaderno y comprobar que el historial y la estimación siguen la cosecha real.

## Pendientes y riesgos

La lógica y la suite están verificadas; no se hizo una comprobación visual en navegador durante esta tarea.