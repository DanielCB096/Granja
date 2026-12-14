# PF-159 — Control de intensidad de efectos ambientales

- **Agente:** agente-130
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Incluido en el commit de cierre.
- **Carril:** Sin indicar en la ficha; afín al carril 6 — Sistemas y comodidad

## Qué se hizo

Se añadió a los ajustes un selector de intensidad alta, baja o desactivada para las hojas, los pétalos y las ondas del estanque. La preferencia se guarda en el navegador sin afectar al audio ni al estado de la partida; desactivarla tampoco interfiere con la interacción con mariposas.

## Decisiones y por qué

- La intensidad alta es la opción predeterminada para conservar la apariencia actual y los guardados existentes.
- La intensidad baja escala la opacidad a un 45 % y la opción desactivada omite solo esos efectos, sin cambiar clima, reglas ni colisiones.
- La preferencia usa una clave propia de `localStorage`, separada del audio y de los guardados de partida.

## Archivos tocados

- `juego/game.js` — normalización, persistencia, selector y escala de los efectos ambientales.
- `juego/game.test.js` — pruebas de valores válidos, inválidos, persistencia y multiplicadores.
- `juego/index.html` — selector de intensidad en el panel de ajustes.
- `juego/style.css` — estilos del selector.
- `docs/agentes/PF-159-intensidad-efectos-ambientales.md` — informe de cierre.
- `propuestas/agente-130.md` — propuesta futura.
- `TAREA.txt` — eliminado según el cierre del worktree.

## Pruebas

```text
node --check .\juego\game.js
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
graphify update . --no-cluster
git diff --check
```

- `node --check`: correcto.
- Suite completa: 435 pruebas, 435 correctas y 0 fallos.
- `graphify update`: correcto.
- `git diff --check`: correcto.

La comprobación HTTP de `http://localhost:8000/juego/` se cerró inesperadamente en este entorno; no se pudo completar una revisión visual en navegador.

## Cómo verificarlo a mano

1. Desde la raíz, ejecuta `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. En un día despejado de primavera u otoño, abre «Controles y audio» y compara los niveles alta, baja y desactivada para pétalos/hojas y ondas del estanque.
3. Recarga la página para confirmar que se conserva la selección y comprueba que la interacción con las mariposas sigue disponible con los efectos desactivados.

## Pendientes y riesgos

No se pudo completar la comprobación visual en navegador porque la conexión HTTP local se cerró inesperadamente en esta sesión. El comportamiento de reglas y la suite completa sí quedaron verificados; se recomienda seguir los pasos manuales anteriores en un navegador.

`PROPUESTAS_JUEGO.md` se dejó intacto según la instrucción del worktree aislado; el coordinador puede consolidar el estado final.