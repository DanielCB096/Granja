# PF-117 — Aviso de parcelas secas

- **Agente:** agente-89
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Sin asignar al redactar; se crea al cerrar el worktree privado.
- **Carril:** Worktree aislado

## Qué se hizo

La barra de estado muestra cuántas parcelas de la granja necesitan riego hoy y resalta el aviso cuando hay alguna pendiente. El conteo se actualiza con el estado del juego y no modifica la partida al consultarlo.

## Decisiones y por qué

- Se cuentan solo cultivos regables, no maduros, en temporada y en parcelas de la granja desbloqueadas; se excluyen árboles frutales, parcelas regadas y zonas ajenas al huerto, porque no requieren riego en ese momento.
- El aviso se deriva del estado existente, sin añadir datos guardados ni una migración, porque `wateredDay` ya refleja el riego manual, la lluvia y los aspersores.

## Archivos tocados

- `juego/game.js` — cálculo puro del conteo y actualización del HUD.
- `juego/game.test.js` — casos de elegibilidad, ausencia de mutaciones, riego, lluvia, cambio de día y aspersores.
- `juego/index.html` — indicador accesible en la barra de estado.
- `juego/style.css` — realce visual si quedan parcelas por regar.
- `docs/agentes/PF-117-aviso-parcelas-secas.md` — informe de cierre.
- `propuestas/agente-89.md` — propuesta nueva.
- `TAREA.txt` — eliminado según las instrucciones del worktree.

## Pruebas

```text
node --check .\juego\game.js — aprobado
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 308/308 aprobadas
git diff --check — limpio
graphify update . --no-cluster — actualizado, 2363 nodos y 4031 relaciones
```

## Cómo verificarlo a mano

1. Abre `juego/` y revisa el valor de «Por regar» en la barra superior.
2. Planta un cultivo de temporada en una parcela vacía de la granja: el contador debe aumentar; al regarlo debe bajar.
3. Comprueba el cambio de día y repite con una lluvia o un aspersor: solo deben desaparecer del conteo las parcelas que hayan recibido agua.

## Pendientes y riesgos

- No se hizo una comprobación visual en navegador; la presentación queda pendiente de revisión manual.