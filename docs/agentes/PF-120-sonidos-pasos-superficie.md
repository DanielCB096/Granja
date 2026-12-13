# PF-120 — Sonidos de pasos por superficie

---

- **Agente:** agente-92
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Incluido en el commit final de la rama
- **Carril:** asignación independiente en worktree aislado

## Qué se hizo

La granjera produce pasos distintos al andar por tierra, piedra, madera y agua. Los pasos se activan según el desplazamiento real, conservan un ritmo único al alternar superficies y dejan de sonar al detenerse.

## Decisiones y por qué

- Se detecta la superficie bajo los pies desde la ubicación y el terreno existente; no se añade estado persistente porque la clasificación se deriva del mapa.
- Cada sonido es un efecto sintetizado corto y de una nota, enviado al canal de efectos para respetar el volumen y el silencio existentes.
- Se conserva el efecto `step` anterior por compatibilidad, aunque el movimiento ahora usa los efectos específicos por superficie.

## Archivos tocados

- `juego/audio.js` — efectos de pasos por material y controlador de cadencia.
- `juego/audio.test.js` — pruebas de cadencia, detención, cambio de superficie, volumen y silencio.
- `juego/game.js` — clasificación de terreno e integración con el desplazamiento real.
- `juego/game.test.js` — pruebas de clasificación de las cuatro superficies.
- `docs/agentes/PF-120-sonidos-pasos-superficie.md` — informe de cierre.
- `propuestas/agente-92.md` — nueva propuesta para el tablero.
- `TAREA.txt` — eliminado según el flujo del worktree aislado.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test --test-name-pattern='pasos|sonido de los pasos' .\juego\audio.test.js .\juego\game.test.js — 4/4 aprobadas
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 309/309 aprobadas
git diff --check — correcto
graphify update . --no-cluster — 2367 nodos y 4034 relaciones
```

## Cómo verificarlo a mano

1. Servir el proyecto desde la raíz con `python -m http.server 8000` y abrir `http://localhost:8000/juego/`.
2. Caminar por el terreno de la granja, la plaza de Villa Semilla, el interior de cualquiera de las casas y la orilla oriental transitable del río; cada zona debe producir su sonido de superficie.
3. Alternar entre superficies mientras se camina: debe sonar un paso por intervalo, sin superposición ni ráfagas.
4. Detenerse, bajar el volumen de efectos y usar el silencio global; no debe sonar ningún paso en reposo y los controles deben afectar a los pasos.

## Pendientes y riesgos

No se realizó una escucha manual en navegador; la generación, clasificación, cadencia y controles de audio quedaron cubiertos por pruebas automatizadas.