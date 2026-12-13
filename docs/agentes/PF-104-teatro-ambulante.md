# PF-104 — Teatro ambulante del valle

- **Agente:** agente-76
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** incluido en el commit PF-104 de la rama `agente/76`
- **Carril:** — (tarea aislada)

## Qué se hizo

La compañía ambulante visita Villa Semilla de forma reproducible los días 5, 12, 19 y 26 de cada ciclo de 28 días, con una escena que refleja hitos conocidos de la partida. La primera asistencia a cada función entrega 8 monedas; el guion puede volver a consultarse sin duplicar la recompensa y las funciones vistas sobreviven al guardado y a la migración de partidas antiguas.

## Decisiones y por qué

- El calendario sigue un ciclo fijo de siete días en lugar de elegir fechas al azar, para que las visitas se puedan anticipar y probar.
- Si coinciden varios hitos, se prioriza la restauración de la ribera, luego el invernadero, las constelaciones y la amistad con el alcalde; así el guion es estable y no depende del azar.
- Las funciones usan el panel de diálogo existente y no registran amistad ni desbloquean recetas, evitando crear un NPC ficticio o ampliar sistemas ajenos.

## Archivos tocados

- `juego/game.js` — calendario, escenas, guardado, puesto, interacción y representación del teatro.
- `juego/game.test.js` — calendario, cambios de escena, recompensa única, restricciones y normalización de guardados.
- `juego/README.md` — fechas de visita, interacción y recompensa.
- `docs/agentes/PF-104-teatro-ambulante.md` — informe de cierre.
- `propuestas/agente-76.md` — propuesta futura PF-121.
- `TAREA.txt` — eliminado según la tarea.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 309/309 aprobadas
git diff --check — correcto
graphify update . --no-cluster — 2369 nodos y 4050 relaciones
```

## Cómo verificarlo a mano

1. Inicia el juego, avanza al día 5 y viaja a Villa Semilla.
2. Acércate al escenario del teatro ambulante y pulsa `E`; debe abrirse la escena inicial y sumarse 8 monedas.
3. Vuelve a interactuar durante la misma fecha; el diálogo debe aparecer de nuevo sin aumentar las monedas.
4. Guarda y carga la partida, y comprueba que la función del día sigue marcada como vista. Al completar hitos como el invernadero, la limpieza de la ribera o la observación de constelaciones, las siguientes funciones muestran escenas correspondientes.

## Pendientes y riesgos

- No se pudo comprobar visualmente el escenario en un navegador durante esta sesión; revisar en contexto la ubicación del puesto y la legibilidad del rótulo.
- El diálogo del teatro se añade al historial general de diez líneas y puede desaparecer del historial al acumular conversaciones posteriores; el progreso de funciones vistas sí persiste.