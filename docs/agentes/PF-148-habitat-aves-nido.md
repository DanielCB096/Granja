# PF-148 — Hábitat correcto al observar aves de nido

- **Agente:** agente-119
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Commit de cierre PF-148 en la rama `agente/119`.
- **Carril:** 4 — Compañero y colección

## Qué se hizo

La guía presenta una sola ficha por especie y muestra el hábitat correspondiente al origen donde se observó por primera vez. El hábitat observado se conserva al guardar y cargar; el aviso de observación continúa usando el ave visible, por lo que también indica correctamente si el Carbonero llegó al comedero o a una caja-nido.

## Decisiones y por qué

- Se guarda `discoveredBirdHabitats` por identificador de especie para conservar el origen sin duplicar descubrimientos ni tarjetas.
- En partidas antiguas sin origen registrado se usa el primer hábitat conocido de la especie; los valores inválidos se descartan durante la normalización.
- No se modificó `PROPUESTAS_JUEGO.md`, según las instrucciones del worktree aislado.

## Archivos tocados

- `juego/game.js` — registro y saneamiento del hábitat observado, y guía deduplicada por especie.
- `juego/game.test.js` — pruebas de observación en comedero y nido, guía única y migración de datos.
- `docs/agentes/PF-148-habitat-aves-nido.md` — informe de cierre.
- `propuestas/agente-119.md` — nueva propuesta para revisión del coordinador.
- `TAREA.txt` — eliminado al cerrar el worktree.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test '--test-name-pattern=la guía muestra el hábitat' .\juego\game.test.js — 1/1 aprobada
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 416/416 aprobadas
git diff --check — sin errores
graphify update . --no-cluster — completado; avisó de archivos sin extractor compatibles
```

## Cómo verificarlo a mano

1. En primavera, coloca una caja-nido en la granja durante una mañana soleada y observa al Carbonero con `E`; el aviso y la única ficha del Carbonero deben decir «Caja-nido de Granja Brisa».
2. En otra partida o visita, rellena el comedero y observa al Carbonero durante una tarde lluviosa; el aviso y su ficha deben decir «Comedero del jardín».
3. Guarda y vuelve a cargar después del avistamiento de nido; la ficha debe conservar el hábitat de caja-nido.

## Pendientes y riesgos

- No se realizó una comprobación visual en navegador; la guía y la selección de hábitat se verificaron mediante las reglas cubiertas por pruebas.
- En guardados anteriores no es posible reconstruir el origen de una observación pasada; se usa el hábitat predeterminado de la especie.