# PF-183 — Recopilatorio de melodías del valle

- **Agente:** agente-154
- **Fecha:** 2026-12-13
- **Estado final:** Hecha; pendiente de integración por el coordinador
- **Commit:** SHA en el historial de la rama privada
- **Carril:** Asignación directa (no indicado en la ficha)

## Qué se hizo

Se añadieron cinco melodías desbloqueables al hablar con vecinos y explorar el mirador y el Remanso. La colección y la elección se guardan por partida, y en casa aparece un selector para reproducir una melodía descubierta.

## Decisiones y por qué

- La música seleccionada suena solo en casa; fuera se conserva la melodía base, para que la elección sea propia del hogar.
- Las nuevas pistas usan variaciones del arreglo procedimental existente en vez de añadir archivos de audio, manteniendo el juego autocontenido.

## Archivos tocados

- `juego/game.js` — estado, normalización, desbloqueos, selector y persistencia.
- `juego/audio.js` — pistas seleccionables dentro del canal de música.
- `juego/game.test.js` y `juego/audio.test.js` — pruebas de reglas, persistencia, selector y separación de canales.
- `juego/index.html` y `juego/style.css` — panel musical de casa.
- `propuestas/agente-154.md` — propuesta nueva para el tablero.
- `TAREA.txt` — eliminado según las instrucciones del worktree aislado.

## Pruebas

- `node --check .\juego\game.js` — correcto.
- `node --test .\juego\game.test.js .\juego\audio.test.js` — 471 aprobadas.
- `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js` — 490 aprobadas.
- `graphify update . --no-cluster` — grafo actualizado, 3401 nodos y 5714 aristas.

## Cómo verificarlo a mano

1. Inicia el juego desde `http://localhost:8000/juego/`.
2. Habla con el Maestro y la guía del bosque, observa una constelación desde el mirador y examina la Piedra del Remanso tras reparar el puente.
3. Entra en casa y elige una de las partituras desbloqueadas; sal y confirma que vuelve la melodía base.
4. Guarda y carga la partida; comprueba que la colección y la selección siguen disponibles.

## Pendientes y riesgos

- No se hizo una comprobación visual ni auditiva en navegador; la interfaz y el contrato de audio se verificaron con pruebas automatizadas.
- El tablero permanece sin cambios para que el coordinador consolide el cierre del worktree aislado.