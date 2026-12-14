# PF-182 — Lista personal de tareas

- **Agente:** agente-153
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Incluido en `PF-182: Lista personal de tareas`.
- **Carril:** 6 — Sistemas y comodidad

## Qué se hizo

Se añadió un panel para anotar, editar, completar y eliminar hasta diez recordatorios breves por partida. La lista se guarda con cada ranura y se restaura al cargarla; los textos vacíos, duplicados y los datos corruptos se normalizan.

## Decisiones y por qué

- Se limitó cada texto a 80 caracteres para conservar recordatorios breves y dar un límite claro en el formulario.
- Los datos antiguos sin `personalTasks` se convierten en una lista vacía, sin cambiar la versión del guardado.
- Los identificadores inválidos o duplicados se reemplazan por valores únicos durante la normalización; se recortan textos demasiado largos.

## Archivos tocados

- `juego/game.js` — reglas, saneamiento, persistencia y panel interactivo.
- `juego/game.test.js` — pruebas de CRUD, límite, guardados y accesibilidad estructural.
- `juego/index.html` — controles y diálogo de tareas.
- `juego/style.css` — estilos del panel y las tareas completadas.
- `docs/agentes/PF-182-lista-personal-de-tareas.md` — informe de cierre.
- `propuestas/agente-153.md` — propuesta nueva para el tablero.
- `TAREA.txt` — eliminado según la instrucción de la tarea.

## Pruebas

- `node --check .\juego\game.js` — correcto (código de salida 0).
- `node --test --test-name-pattern 'lista personal|tareas personales' .\juego\game.test.js` — 3/3 pruebas aprobadas.
- `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js` — 488 aprobadas, 0 fallidas, 0 omitidas.
- `graphify update . --no-cluster` — correcto; 3.407 nodos y 5.736 relaciones.

## Cómo verificarlo a mano

1. Abre `http://localhost:8000/juego/` y pulsa «Mis tareas».
2. Añade una tarea, edítala, márcala y desmárcala como completada; comprueba el contador y elimina una tarea.
3. Guarda la partida, carga otra ranura y vuelve a la primera; la lista debe mantenerse aislada y restaurarse.

## Pendientes y riesgos

- No se ejecutó una comprobación manual en navegador durante esta sesión; la UI está cubierta por una prueba estructural y la suite automatizada completa.