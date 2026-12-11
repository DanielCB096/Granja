# PF-035 — Brota como ayudante

- **Agente:** Junie-NPC
- **Fecha:** 2026-12-11
- **Estado final:** Hecha
- **Commit:** No aplica (sin commit)
- **Carril:** 4

## Qué se hizo

Se añadió una tarea diaria persistente para que Brota riegue una parcela plantada al amanecer, sin necesitar intervención del jugador. Al evolucionar a Brotón se desbloquea la recolección automática de un cultivo maduro; los días lluviosos conservan el riego habitual del juego.

## Decisiones y por qué

- Se aplica la tarea a una sola parcela elegible por amanecer, en lugar de automatizar todo el campo, para mantener el alcance de la propuesta.
- La tarea de riego no actúa cuando llueve, porque la lluvia ya riega los cultivos y ejecutar ambas acciones sería redundante.
- La recolección se desbloquea con Brotón según su etapa evolutiva, en vez de estar disponible desde el inicio, para ligar la ayuda al progreso del compañero.

## Archivos tocados

- `juego/game.js` — estado persistente, desbloqueo por evolución y ejecución diaria de las tareas.
- `juego/index.html` — selector de tarea y texto de ayuda.
- `juego/style.css` — estilos del selector.
- `juego/game.test.js` — pruebas de riego, lluvia, recolección y persistencia.
- `juego/README.md` — instrucciones para asignar y desbloquear tareas.
- `PROPUESTAS_JUEGO.md` — estado, resultado, verificación e informe de `PF-035`.

## Pruebas

```text
node --test '--test-name-pattern=Brota|compañero|compañero|companion' .\juego\game.test.js — 6/6 aprobadas
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js — 65/73 aprobadas; 8 fallos en pruebas de PF-025 (3), PF-027 (2) y aserciones NPC relacionadas con PF-050 (3)
git diff --check — correcto
```

## Cómo verificarlo a mano

1. Inicia el juego, planta cultivos en dos parcelas y selecciona «Regar una casilla seca» en «Tarea diaria».
2. Termina el día en una jornada soleada; al amanecer siguiente, comprueba que una parcela plantada aparece regada y la otra no.
3. Evoluciona a Brotón, cambia la tarea a «Recoger un cultivo maduro» y deja una cosecha lista antes del siguiente amanecer.
4. Comprueba que se recoge una sola cosecha y que el cultivo aparece en la mochila; con lluvia, verifica que el riego normal del clima sigue funcionando.

## Pendientes y riesgos

La suite completa conserva ocho fallos en pruebas de otras propuestas que continúan en paralelo (PF-025, PF-027 y PF-050); las pruebas enfocadas del compañero pasan 6/6. No se modificaron esas pruebas ni las tareas de otros carriles.

## Revisión posterior (2026-12-11)

- **Medición desactualizada:** la suite se midió con otros carriles a medio hacer. Al cerrar todos, `node --test` da **79/79** y los ocho fallos citados arriba ya no existen.
- **Regla nueva:** el informe se escribe después de la última ejecución verde, no antes. Este caso es el ejemplo de por qué.