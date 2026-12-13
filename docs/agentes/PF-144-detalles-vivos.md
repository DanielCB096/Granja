# PF-144 — Detalles vivos

- **Agente:** agente-117
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Incluido en el commit de cierre de PF-144; SHA comunicado en la respuesta final.
- **Carril:** 5 — Mundo y exploración

## Qué se hizo

Las ventanas exteriores se iluminan entre las 19:00 y las 06:00; algunas casas dibujan humo suave y pixelado que se mueve cada 600 ms. El agua tiene brillos animados y cada estación muestra partículas deterministas, sin añadir assets ni colores fuera de `CANVAS_PALETTE`.

## Decisiones y por qué

- Las posiciones del agua y los cuadros temporales son funciones puras exportadas por `rules`, para hacer explícito el paso de 600 ms y comprobarlo sin depender del reloj del navegador.
- La lluvia oculta el humo y las partículas estacionales; las ondas del agua continúan, como reflejos del clima en la superficie.
- Los detalles usan rectángulos de pixel art y colores existentes de `CANVAS_PALETTE`; se descartan hojas de sprites para no anticipar PF-146.

## Archivos tocados

- `juego/game.js` — iluminación nocturna, chimeneas, brillos de agua y partículas por estación.
- `juego/game.test.js` — límites de noche, intervalo temporal, posiciones de agua y determinismo estacional.
- `docs/agentes/PF-144-detalles-vivos.md` — informe de cierre.
- `propuestas/agente-117.md` — propuesta adicional del agente.
- `TAREA.txt` — eliminado según la asignación.

## Pruebas

- `node --check .\juego\game.js` — correcto.
- `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js` — 420/420 aprobadas.
- `git diff --check` — correcto.
- Navegador Edge aislado: `python -m http.server 18765 --bind 127.0.0.1 --directory C:\proyectos\proyectos\Granja-agentes\agente-117`; URL `http://127.0.0.1:18765/juego/`. Con una partida de prueba en Villa Semilla a las 19:00, el HUD mostró la hora esperada, las ventanas tomaron el color cálido de la paleta y la fuente cambió entre capturas separadas por 800 ms. El jugador se desplazó con `D`; consola y red registraron cero errores y cero respuestas 404.

## Cómo verificarlo a mano

1. Sirve este worktree con el comando anterior y abre `http://127.0.0.1:18765/juego/` en un perfil de navegador aislado.
2. Carga una partida de prueba en Villa Semilla a las 19:00; comprueba las ventanas encendidas y las bocanadas de humo sobre las casas.
3. Espera al menos 600 ms y observa cómo cambia el brillo de la fuente; pulsa `D` para confirmar que el movimiento sigue funcionando.
4. Cambia de estación o visita el exterior con lluvia para observar las partículas estacionales y su pausa bajo la lluvia.

## Pendientes y riesgos

Ninguno. Los efectos basados en sprite sheets corresponden a PF-146; esta implementación no depende de ellos.