# PF-152 — Macetas de interior

- **Agente:** agente-123
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Incluido en el cierre de la rama `agente/123`.
- **Carril:** 6 — Sistemas y comodidad

## Qué se hizo

La casa permite fabricar con barro y colocar macetas en espacios válidos. Se pueden plantar semillas de hierbas y flores, regarlas una vez al día y cosecharlas sin usar parcelas exteriores; el crecimiento y el progreso de cada maceta se conservan al guardar y cargar.

## Decisiones y por qué

- La receta de la maceta cuesta 2 de barro; los demás muebles mantienen su compra con monedas.
- Se añadió la menta aromática al catálogo de cultivos de ejecución, ya que el juego no ofrecía semillas de hierbas cultivables; no se editaron archivos de catálogo generados.
- Las macetas solo aceptan cultivos de categoría hierba o flor con semilla y crecimiento por horas. En interiores el crecimiento no depende de la temporada, pero sí requiere riego diario.
- El cultivo se guarda dentro de la entrada existente `houseFurniture`; la normalización sanea el progreso antiguo o inválido sin añadir campos globales de guardado.

## Archivos tocados

- `juego/game.js` — receta, cultivo de menta, reglas de maceta, crecimiento, cosecha, renderizado, interacción y persistencia.
- `juego/house.test.js` — pruebas de fabricación, plantado, riego, cosecha, incompatibilidades y guardado/carga.
- `juego/index.html` — instrucciones para fabricar y usar macetas.
- `propuestas/agente-123.md` — propuesta nueva.
- `TAREA.txt` — eliminado según el flujo del worktree aislado.

## Pruebas

- `node --check .\juego\game.js` — correcto (código de salida 0).
- `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js` — 438 aprobadas, 0 fallidas, 0 omitidas.
- `git diff --check` — correcto.
- `graphify update . --no-cluster` — grafo actualizado.

## Cómo verificarlo a mano

1. Reúne 2 de barro en el Prado del Río y compra semillas de menta aromática o de una flor.
2. Abre la tienda, fabrica la maceta; entra en casa, pulsa `P`, selecciona la maceta y pulsa `E` en un espacio libre.
3. Selecciona la semilla con `Q`, acércate a la maceta y pulsa `E` para plantar; riégala con `E` una vez por día hasta que esté lista y vuelve a interactuar para cosechar.
4. Guarda la partida y vuelve a cargarla para comprobar que la maceta conserva su cultivo, crecimiento y riego.

## Pendientes y riesgos

- No se hizo una revisión visual en navegador en este entorno; la UI y el sprite/fallback deben comprobarse al integrar la rama.