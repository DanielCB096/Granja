# PF-143 — Luz por hora

- **Agente:** agente-116
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Cierre local `PF-143: Luz por hora` (SHA consultable con `git log -1 --oneline`)
- **Carril:** 5 — Mundo y exploración

## Qué se hizo

El escenario cambia gradualmente de tono con el reloj: amanecer al 12 %, atardecer al 15 % y noche al 35 %, con una viñeta de hasta el 15 %. El modo de alto contraste desactiva estas capas, y la iluminación se dibuja antes de personajes, diálogos y ayudas para conservar su legibilidad.

## Decisiones y por qué

- Se reutilizó `CANVAS_PALETTE` para los tintes y la viñeta, en vez de añadir colores hexadecimales o assets nuevos.
- Las intensidades usan curvas `smoothstep` y máximos por franja horaria, en vez de cambios bruscos al cruzar una hora.
- La viñeta se limita al canvas; no se aplica sobre el HUD HTML ni sobre los prompts que se dibujan después.

## Archivos tocados

- `juego/game.js` — cálculo puro de intensidades y render de las capas horarias con paleta existente.
- `juego/game.test.js` — máximos, transiciones y desactivación en alto contraste.
- `docs/agentes/PF-143-luz-por-hora.md` — informe de cierre.
- `propuestas/agente-116.md` — resumen de la propuesta implementada.
- `TAREA.txt` — eliminado según la instrucción del encargo.

## Pruebas

- `node --check .\juego\game.js` — correcto.
- `node --test '--test-name-pattern=la luz por hora transiciona con suavidad y respeta el alto contraste' .\juego\game.test.js` — 1 aprobada, 0 fallidas.
- `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js` — 418 aprobadas, 0 fallidas, canceladas, omitidas o pendientes.
- Navegador: Chrome headless en `http://127.0.0.1:8000/juego/`; el escenario cargó a las 07:00, el canvas y la ayuda de interacción se vieron legibles. No se observaron errores ni 404; la consola mostró avisos de `AudioContext` por falta de gesto de usuario.

## Cómo verificarlo a mano

1. Ejecuta `python -m http.server 8000` desde la raíz y abre `http://localhost:8000/juego/`.
2. Observa el tinte de amanecer y su transición; deja avanzar el reloj para comprobar el atardecer y la noche.
3. Abre `Controles`, activa alto contraste y comprueba que la escena vuelve a su color base sin perder legibilidad del HUD ni de las ayudas.

## Pendientes y riesgos

- La captura visual se hizo a las 07:00; no se tomaron capturas separadas de noche ni alto contraste. Los máximos de esas franjas y el bypass de contraste sí están cubiertos por la prueba automatizada.
- `PROPUESTAS_JUEGO.md` permanece sin cambios por instrucción del encargo; el coordinador consolida allí el estado y la verificación de PF-143.