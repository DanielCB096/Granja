# PF-156 — Paseos guiados de Brota

- **Agente:** agente-127
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Incluido en el commit privado de cierre de esta tarea.
- **Carril:** No especificado para la asignación individual.

## Qué se hizo

Se añadió al mapa de bolsillo la selección de paseos breves por lugares descubiertos y alcanzables, con indicación del recorrido y de la siguiente parada. Brota acompaña a la granjera sin atravesar bloqueos del escenario ni NPC; el paseo puede cancelarse y la ruta elegida se conserva en cada partida guardada sin cambiar su tarea diaria.

## Decisiones y por qué

- Se calculan las rutas sobre las salidas existentes del mapa y solo se usan zonas exploradas; así no se proponen destinos desconocidos ni conexiones bloqueadas.
- El progreso se deriva de la ubicación actual de la granjera, evitando almacenar un contador redundante que podría desincronizarse al desviarse.
- Brota mantiene el seguimiento de la granjera y usa las colisiones existentes del mundo, en vez de introducir un sistema de navegación autónomo separado.

## Archivos tocados

- `juego/game.js` — reglas de rutas, normalización del guardado, controles del mapa y seguimiento con colisiones.
- `juego/game.test.js` — rutas válidas e inválidas, saneamiento, cancelación, tareas y colisiones.
- `juego/index.html` — selector, estado y acciones del paseo.
- `juego/style.css` — presentación del control del paseo y contraste alto.
- `docs/agentes/PF-156-paseos-guiados-brota.md` — informe de cierre.
- `propuestas/agente-127.md` — propuesta futura distinta.
- `TAREA.txt` — eliminado según la asignación del worktree.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 437 aprobadas, 0 fallidas
graphify update . --no-cluster — grafo actualizado (3099 nodos, 5226 aristas)
```

## Cómo verificarlo a mano

1. Explorar la Villa Semilla, el Prado del Río y el Bosque.
2. Abrir el mapa desde la granja, elegir el Bosque y comprobar que el recorrido pasa por el Prado.
3. Seguir las salidas del mapa; comprobar que el estado indica la siguiente parada y que Brota no atraviesa obstáculos ni NPC.
4. Guardar y cargar para comprobar que la ruta permanece; cancelarla y confirmar que la tarea diaria de Brota no cambia.

## Pendientes y riesgos

No se realizó una revisión visual en navegador; las pruebas automatizadas no ejecutan el DOM ni Canvas. Los pasos anteriores quedan como comprobación manual de la interfaz.