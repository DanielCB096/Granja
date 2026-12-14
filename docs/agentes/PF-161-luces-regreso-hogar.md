# PF-161 — Luces de regreso al hogar

- **Agente:** agente-132
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** incluido en el commit de cierre (sha en el mensaje final)
- **Carril:** PF-161

## Qué se hizo

De noche, aparecen pequeños destellos que guían desde los exteriores del valle hacia la casa o hacia la salida que acerca a ella. El recorrido evita obstáculos y desaparece al amanecer o al entrar en un interior, sin modificar la partida.

## Decisiones y por qué

- Se recalcula una ruta sobre puntos transitables y se comprueban también sus tramos; así las luces no señalan atravesar obstáculos. Se limita la búsqueda a mapas exteriores y a la salida que conduce de vuelta a la granja.
- La ruta se calcula desde el estado actual y no se guarda, porque es una ayuda visual temporal.

## Archivos tocados

- `juego/game.js` — cálculo, caché y dibujo de la ruta nocturna.
- `juego/game.test.js` — recorrido, obstáculos, ubicaciones exteriores, horarios y rechazo de rutas bloqueadas.
- `docs/agentes/PF-161-luces-regreso-hogar.md` — informe de cierre.
- `propuestas/agente-132.md` — propuesta nueva para el tablero de ideas.
- `TAREA.txt` — eliminado según la solicitud de cierre.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 435 aprobadas, 0 fallidas
```

## Cómo verificarlo a mano

1. Inicia el servidor desde la raíz y abre `http://localhost:8000/juego/` con una partida nocturna en una zona exterior.
2. Comprueba que los destellos indiquen un recorrido hacia la casa o la salida de regreso, sin cruzar obstáculos.
3. Entra en un interior o avanza hasta las 06:00 y confirma que el sendero ya no aparece.

## Pendientes y riesgos

- No se hizo una comprobación visual en navegador; confirmar el aspecto de los destellos durante una partida nocturna.

## Resultado

Hecha: el sendero cumple sus condiciones de ubicación, horario, transitabilidad y ausencia de cambios en colisiones o guardados.

## Verificación

`node --check` y la suite completa pasaron; 435 pruebas aprobadas.

**Informe:** `docs/agentes/PF-161-luces-regreso-hogar.md`