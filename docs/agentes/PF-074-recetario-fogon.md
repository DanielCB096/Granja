# PF-074 — Recetario del fogón

- **Agente:** agente-46
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** incluido en el commit de cierre de la rama `agente/46`
- **Carril:** 46 (worktree aislado)

## Qué se hizo

Se añadió a la cocina un recetario que muestra todas las recetas conocidas, sus ingredientes y las unidades disponibles frente a las requeridas. Al consultar la lista, la mochila permanece intacta; las recetas incompletas siguen visibles y su botón de preparación queda deshabilitado.

## Decisiones y por qué

- Se centralizó el cálculo en `getCookingRecipeBook` como regla pura, en vez de calcular las cantidades dentro del render, para mantener una sola lógica comprobable.
- Se conservaron visibles las recetas incompletas, en vez de ocultarlas, y las cantidades ausentes, negativas o no enteras se muestran como cero.

## Archivos tocados

- `juego/game.js` — consulta del recetario, exportación en `rules` y renderizado de la cocina.
- `juego/game.test.js` — cobertura de recetas completas, disponibilidad y mochila sin cambios.
- `docs/agentes/PF-074-recetario-fogon.md` — informe de cierre.
- `propuestas/agente-46.md` — propuesta nueva para el tablero.
- `TAREA.txt` — eliminado según las instrucciones de la tarea.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test --test-name-pattern='el recetario muestra todas las recetas' .\juego\game.test.js — 1/1 aprobada
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 222/222 aprobadas
git diff --check — correcto
graphify update . --no-cluster — 1828 nodos y 3247 relaciones
```

## Cómo verificarlo a mano

1. Entra en la casa e interactúa con el fogón para abrir la cocina.
2. Revisa las recetas: cada ingrediente indica unidades disponibles y requeridas; una receta incompleta sigue visible y no permite cocinar.
3. Cierra la cocina, compara la mochila y vuelve a abrirla: solo cocinar, no consultar, debe consumir ingredientes.

## Pendientes y riesgos

No se comprobó visualmente en un navegador durante esta tarea; el comportamiento se verificó mediante las reglas puras y la suite completa.