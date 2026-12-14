# PF-178 — Estantería de semillas favoritas

- **Agente:** agente-149
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** — (se incorpora al commit de cierre)
- **Carril:** asignación por worktree aislado

## Qué se hizo

Se añadió una estantería interactiva para fijar hasta tres variedades que ya estén en la mochila, consultar sus existencias y retirarlas cuando se quiera. Cada acceso puede seleccionar la semilla para plantar; la selección se guarda por partida y las cantidades siempre se leen del inventario, sin duplicarlas.

## Decisiones y por qué

- Se limitó la estantería a tres variedades para mantenerla como una lista breve de accesos directos.
- La selección de un acceso reutiliza la regla habitual de semillas, incluidos el rechazo de existencias agotadas y las restricciones del invernadero.
- Las semillas exclusivas del invernadero solo se pueden seleccionar desde la estantería cuando este está construido; la regla de plantación sigue impidiendo cultivarlas fuera de él.
- La estantería tiene estado propio, separado de las semillas favoritas de la tienda, para no mezclar ambos usos.

## Archivos tocados

- `juego/game.js` — reglas, saneamiento del guardado, interacción con el mueble y panel.
- `juego/game.test.js` — pruebas de existencias, selección, límite, validación de ubicación y migración.
- `juego/index.html` — diálogo accesible de la estantería.
- `juego/style.css` — presentación del panel y sus accesos.
- `propuestas/agente-149.md` — propuesta nueva para consideración del coordinador.
- `TAREA.txt` — eliminado según la instrucción de cierre.

## Pruebas

- `node --check .\juego\game.js` — correcto.
- `node --test .\juego\game.test.js` — 462 aprobadas.
- `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js` — 491 aprobadas, 0 fallidas, 0 omitidas.
- `graphify update . --no-cluster` — grafo actualizado (3412 nodos, 5736 relaciones).

## Cómo verificarlo a mano

1. Sirve el repositorio con `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. Coloca una estantería en casa desde el menú de muebles y acércate hasta ver «E · Consultar la estantería de semillas».
3. Fija una semilla poseída, comprueba el conteo, pulsa «Usar» y verifica que queda seleccionada para plantar; si es exclusiva del invernadero, construye primero esa zona.
4. Siembra esa variedad y vuelve a la estantería: el conteo debe reflejar la unidad consumida; retírala y guarda/carga la partida para comprobar la persistencia.

## Pendientes y riesgos

La interfaz no se comprobó visualmente en un navegador; la lista y sus enlaces se validaron con pruebas estructurales y de reglas. `PROPUESTAS_JUEGO.md` permanece sin cambios por instrucción explícita, así que el coordinador debe consolidar allí el cierre de PF-178.