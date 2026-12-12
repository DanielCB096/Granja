# PF-056 — Guía de aves del valle

- **Agente:** agente-31
- **Fecha:** 2026-12-12
- **Estado final:** Hecha
- **Commit:** Commit local PF-056 en `agente/31`; el SHA no se incluye aquí para evitar autorreferencia.
- **Carril:** 4

## Qué se hizo

Se añadieron tres aves observables en distintas zonas y condiciones: un gorrión en las mañanas soleadas de la granja, un martín pescador en las mañanas lluviosas del Prado y un búho por la noche en el bosque. Al observarlas, se anotan sus nombres y hábitats en una guía accesible desde la mochila, y los descubrimientos se conservan al guardar y cargar.

## Decisiones y por qué

- Se dibujan con formas de Canvas en vez de añadir sprites, para evitar nuevos recursos y dependencias de assets.
- La guía oculta nombres y hábitats hasta el descubrimiento, en lugar de mostrar el catálogo completo desde el inicio.
- `normalizeState` filtra IDs desconocidos y duplicados, en vez de conservar datos corruptos que no corresponden a especies reales.

## Archivos tocados

- `juego/game.js` — reglas de avistamiento, estado persistente, dibujos, interacción y panel de guía.
- `juego/game.test.js` — condiciones de aparición, rechazo, duplicados y saneamiento del progreso.
- `juego/index.html` — botón de mochila, panel y ayuda de controles.
- `juego/style.css` — presentación adaptable de la guía.
- `juego/README.md` — condiciones de aparición y controles.
- `docs/agentes/PF-056-guia-aves.md` — informe de cierre.
- `propuestas/agente-31.md` — propuesta nueva del agente.
- `TAREA.txt` — eliminado al completar el trabajo.

## Pruebas

- `node --test --test-name-pattern='las aves|observar aves|guía de aves' .\juego\game.test.js`: 3/3 pruebas aprobadas.
- `node --check .\juego\game.js`: aprobado.
- `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js`: 141/141 pruebas aprobadas.
- `git diff --check`: aprobado.

## Cómo verificarlo a mano

1. Inicia el servidor desde la raíz con `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. En la mañana soleada del primer día, ve a la granja, acércate al gorrión y pulsa `E`; abre «Guía de aves» desde la mochila y comprueba su nombre y hábitat.
3. En una mañana lluviosa (cada tercer día), acércate al martín pescador en el Prado; después de las 18:00, busca el búho en el bosque. Registra cada uno con `E`.
4. Recarga la partida y vuelve a abrir la guía: los tres descubrimientos deben conservarse.

## Pendientes y riesgos

- No se realizó una comprobación visual en navegador durante esta ejecución; seguir los pasos manuales para confirmar el aspecto final y la accesibilidad de las posiciones de las aves.