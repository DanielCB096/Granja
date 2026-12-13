# PF-072 — Confirmación antes de borrar una partida

- **Agente:** agente-44
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** incluido en la rama `agente/44`; SHA comunicado en la entrega
- **Carril:** 6 — Sistemas y comodidad

## Qué se hizo

El menú de partidas solicita confirmación antes de borrar una ranura, indicando su nombre y que las demás partidas no cambiarán. Cancelar detiene el flujo antes de guardar o modificar el estado; confirmar continúa con el borrado de la ranura seleccionada.

## Decisiones y por qué

- Se conserva la confirmación nativa del navegador y se extrae su decisión a una regla pura, en lugar de añadir un diálogo propio que duplique la interfaz existente.
- La decisión requiere una confirmación estrictamente afirmativa y una ranura válida; cancelar o indicar un identificador inexistente no permite continuar.

## Archivos tocados

- `juego/game.js` — regla de confirmación exportada y conexión con el borrado de ranuras.
- `juego/game.test.js` — cobertura de cancelación, mensaje, confirmación y ranura inválida.
- `docs/agentes/PF-072-confirmacion-borrado-partida.md` — este informe.
- `propuestas/agente-44.md` — propuesta nueva para el tablero.
- `TAREA.txt` — eliminado según la asignación.

## Pruebas

- `node --check .\juego\game.js` — correcto.
- `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js` — ejecución final: 222/222 aprobadas.
- `git diff --check` — correcto.
- `graphify update . --no-cluster` — grafo actualizado: 1.828 nodos y 3.248 aristas; Graphify avisa que omite 200 archivos sin extractor compatible.
- Servidor estático en puerto 8001 — HTTP 200 para `/juego/` y `/juego/game.js`; el JavaScript servido contiene la regla nueva.

## Cómo verificarlo a mano

1. Desde la raíz, ejecuta `python -m http.server 8001` y abre `http://localhost:8001/juego/`.
2. Abre el menú «Partidas» y pulsa «Borrar» en una ranura; cancela la confirmación y verifica que la ranura siga apareciendo.
3. Vuelve a pulsar «Borrar» en esa ranura y confirma; verifica que solo desaparezca esa partida y que las demás sigan intactas.

## Pendientes y riesgos

- No se pudo interactuar con la confirmación ni comprobar la consola en un navegador; solo se verificó la respuesta HTTP de la interfaz y del script. Conviene realizar los pasos manuales anteriores.
- `PROPUESTAS_JUEGO.md` no se modificó: el coordinador debe actualizar el estado, el resultado y el puntero al informe.