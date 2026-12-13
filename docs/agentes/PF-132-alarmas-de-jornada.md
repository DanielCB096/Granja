# PF-132 — Alarmas de jornada

- **Agente:** agente-104
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** se comunica en la entrega final
- **Carril:** asignación directa

## Qué se hizo

Se añadió un panel para crear, editar y quitar hasta tres recordatorios diarios con hora y texto breve. Al cruzar la hora, el juego muestra un aviso sin guardar marcas de disparo ni cambiar la configuración de alarmas; cada partida conserva su propia lista.

## Decisiones y por qué

- Las alarmas se repiten cada jornada y aceptan horas entre las 06:00 y las 23:59, para ajustarse al horario jugable.
- El cruce del reloj genera un evento transitorio, en vez de guardar un indicador de alarma disparada; así no se duplica el aviso entre actualizaciones.
- El diálogo pausa el reloj mientras se configuran alarmas, y los cambios se guardan inmediatamente en la ranura activa.

## Archivos tocados

- `juego/game.js` — reglas, saneamiento por ranura, detección de cruces y panel de alarmas.
- `juego/game.test.js` — creación, edición, eliminación, validación, notificación y aislamiento de guardados.
- `juego/index.html` — acceso y diálogo de configuración.
- `juego/style.css` — presentación adaptable del panel.
- `docs/agentes/PF-132-alarmas-de-jornada.md` — informe de cierre.
- `propuestas/agente-104.md` — propuesta nueva para el tablero futuro.
- `TAREA.txt` — eliminado según el encargo.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 369/369 correctas
git diff --check — correcto
graphify update . --no-cluster — actualizado (2669 nodos, 4561 relaciones)
```

## Cómo verificarlo a mano

1. Abre `juego/`, pulsa «Alarmas» y crea una alarma dentro del horario permitido.
2. Deja avanzar el reloj hasta esa hora y comprueba que aparece el texto una sola vez.
3. Edita o quita la alarma; crea o carga otra ranura y comprueba que la lista corresponde a esa partida.

## Pendientes y riesgos

La comprobación visual en navegador no se ejecutó en este entorno; las reglas y la sintaxis sí quedaron verificadas automáticamente.