# PF-079 — Cestas de fruta para los vecinos

- **Agente:** agente-51
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** incluido en el commit de cierre de la rama `agente/51`; SHA consultable en el historial.
- **Carril:** 51

## Qué se hizo

Se añadió una receta que combina una manzana, una pera y una cereza para preparar una cesta desde el panel de regalos. Cada vecino tiene una fruta favorita y responde al recibir su primera cesta; la amistad recompensa la entrega, que queda limitada a una cesta por vecino y persiste al guardar.

## Decisiones y por qué

- La cesta usa el límite de un regalo diario existente, además del límite permanente de una recompensa de cesta por vecino, para que no se pueda eludir el sistema de regalos.
- Las preferencias se asocian a las tres frutas disponibles y solo se muestran después de entregar una cesta; así la reacción sirve para descubrir el gusto del vecino.

## Archivos tocados

- `juego/game.js` — receta, gustos y reacciones, entrega y saneamiento del historial, y panel de regalos.
- `juego/game.test.js` — preparación, falta de ingredientes, límites por día y vecino, preferencias y guardado/carga.
- `juego/index.html` — controles para ver la receta y preparar la cesta.
- `juego/style.css` — disposición del botón de preparación.
- `juego/README.md` — controles y mecánica de cestas.
- `propuestas/agente-51.md` — propuesta nueva del agente.
- `TAREA.txt` — eliminado según las instrucciones de cierre.

## Pruebas

- `node --check .\juego\game.js` — correcto.
- `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js` — correcto, 227 pruebas aprobadas.
- `git diff --check` — correcto.
- `graphify update . --no-cluster` — correcto; grafo reconstruido sin clustering.

## Cómo verificarlo a mano

1. Inicia el servidor estático desde la raíz y abre `http://localhost:8000/juego/`.
2. Cosecha al menos una manzana, una pera y una cereza; acércate a un vecino y abre «Regalar» con `G`.
3. Comprueba los ingredientes y sus cantidades, prepara la cesta y confirma que se descuentan las frutas.
4. Entrégala a un vecino y observa su reacción favorita y el aumento de amistad; prueba con vecinos de gustos distintos.
5. Guarda y vuelve a cargar la partida: el gusto descubierto permanece y el mismo vecino no vuelve a recibir la recompensa de cesta.

## Pendientes y riesgos

- No se hizo una comprobación visual en navegador durante esta ejecución; queda pendiente confirmar el aspecto del panel y el flujo de interacción en una sesión manual.