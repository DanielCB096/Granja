# PF-168 — Pesca nocturna

- **Agente:** agente-139
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** incluido en la rama privada
- **Carril:** 139

## Qué se hizo

Se añadieron especies que aparecen de noche según el hábitat, el horario y el clima, tanto en el río como en el estanque construido. La pesca reutiliza el desafío de tirones existente y registra descubrimientos y récords en la guía, conservándolos al guardar y cargar.

## Decisiones y por qué

- Se aprovecharon las definiciones de peces y la normalización existentes, en vez de añadir estado de guardado específico para las nuevas especies.
- Se añadió una acción de pesca al panel del estanque para iniciar el desafío desde ese hábitat sin interferir con las acciones de cría.

## Archivos tocados

- `juego/game.js` — especies, filtros de hábitat/horario/clima y acción de pesca en el panel.
- `juego/index.html` — botón para pescar desde el panel del estanque.
- `juego/game.test.js` — capturas y desafíos nocturnos, condiciones no disponibles, guía y persistencia.
- `docs/agentes/PF-168-pesca-nocturna.md` — informe de cierre.
- `propuestas/agente-139.md` — propuesta nueva.
- `TAREA.txt` — eliminado según el flujo del worktree aislado.

## Pruebas

- `node --check .\juego\game.js` — correcto.
- `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js` — 437 aprobadas, 0 fallidas.
- `git diff --check` — correcto.
- `graphify update . --no-cluster` — grafo actualizado (3092 nodos, 5207 relaciones).
- Revisión visual: no completada; Edge headless devolvió `ERR_EMPTY_RESPONSE` al abrir el servidor local.

## Cómo verificarlo a mano

1. Sirve el juego desde la raíz con `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. Construye el estanque, acércate de noche y abre su panel; pulsa «Pescar de noche» y completa la secuencia indicada.
3. Prueba también el río en una noche lluviosa; confirma la captura en la guía y vuelve a cargar la partida para comprobar que descubrimiento y récord se conservan.

## Pendientes y riesgos

- Confirmar en un navegador interactivo el aspecto y flujo del botón del estanque; la comprobación automatizada del navegador no llegó a cargar la página.