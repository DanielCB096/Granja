# PF-114 — Puente viejo del Prado

- **Agente:** agente-86
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** incluido en el commit de cierre de la rama `agente/86`
- **Carril:** asignación directa en worktree aislado; sin número de carril registrado

## Qué se hizo

Se añadió una reparación interactiva del puente viejo del Prado que consume 2 minerales de cobre y 3 de barro una sola vez. Al repararlo se abre el acceso al Remanso del Prado, donde la granjera puede observar la Piedra del Remanso; el progreso queda guardado de forma independiente por ranura.

## Decisiones y por qué

- La escena del puente y la piedra se dibuja en Canvas, en lugar de añadir sprites, para mantener el alcance local y no introducir nuevos assets.
- Las partidas antiguas normalizan el puente como sin reparar y no conservan una visita al Remanso ni un hito sin el desbloqueo correspondiente.

## Archivos tocados

- `juego/game.js` — reglas de reparación, nueva zona, bloqueo dinámico, interacción y escena Canvas.
- `juego/game.test.js` — coste exacto, acceso, repetición, punto de interés, persistencia por ranura y saneamiento de partidas antiguas.
- `docs/agentes/PF-114-puente-viejo-del-prado.md` — informe de cierre.
- `propuestas/agente-86.md` — propuesta nueva para el tablero.
- `TAREA.txt` — eliminado según la instrucción del worktree aislado.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 308 aprobadas, 0 fallidas
git diff --check — correcto
graphify update . --no-cluster — correcto
```

## Cómo verificarlo a mano

1. Inicia el juego desde la raíz con `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. Llega al Prado y acércate al puente viejo. Sin suficientes materiales, la interacción debe indicar lo que falta y conservar el inventario.
3. Lleva 2 minerales de cobre y 3 de barro, repáralo y comprueba que el inventario se descuenta una vez y que el puente deja pasar.
4. Entra al Remanso del Prado, observa la Piedra del Remanso y guarda la partida; al cargarla deben seguir abiertos el acceso y el hito, mientras otra ranura nueva sigue bloqueada.

## Pendientes y riesgos

- No se pudo hacer una comprobación visual en navegador porque este entorno no tiene `msedge.exe` ni `chrome.exe`; la escena Canvas y sus interacciones quedan cubiertas por el código y las pruebas de reglas, no por una inspección gráfica manual.