# PF-068 — Senderos de piedra para la granja

- **Agente:** agente-40
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** PF-068: Senderos de piedra para la granja (hash en el resumen de cierre)
- **Carril:** 40

## Qué se hizo

Se pueden fabricar losetas con minerales, colocarlas en casillas libres de la granja y caminar un 35 % más rápido sobre ellas. Las losetas se muestran en la mochila, se pueden guardar en el cofre y los senderos se conservan al guardar y cargar la partida.

## Decisiones y por qué

- Cada loseta requiere un mineral de cobre y uno de hierro; es una receta simple que reutiliza los minerales ya extraíbles en el Prado.
- Las losetas ocupan casillas de 32 px y respetan obstáculos, parcelas, NPC y límites existentes; no bloquean el movimiento para que caminar sobre ellas siga siendo posible.
- El bonus se fija en un 35 % y solo se aplica en la granja cuando el centro del jugador pisa una loseta.

## Archivos tocados

- `juego/game.js` — reglas de fabricación y colocación, estado, render, inventario, cofre y velocidad.
- `juego/game.test.js` — fabricación, validación de espacios, multiplicador, normalización y transferencia al cofre.
- `juego/index.html` — controles para fabricar/colocar e instrucciones visibles.
- `juego/README.md` — controles y coste de los senderos.
- `propuestas/agente-40.md` — propuesta nueva PF-069.
- `docs/agentes/PF-068-senderos-piedra.md` — este informe.
- `TAREA.txt` — eliminado al cerrar la tarea.

## Pruebas

- `node --check .\juego\game.js` — correcto.
- `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js` — 210 aprobadas, 0 fallidas, canceladas u omitidas.
- `git diff --check` — correcto.
- `graphify update . --no-cluster` — grafo actualizado; el comando avisó que 200 archivos sin extractor compatible y 2 archivos sin símbolos quedan fuera del grafo.

## Cómo verificarlo a mano

1. Recoge mineral de cobre y de hierro, abre la mochila y fabrica una loseta de piedra.
2. Activa «Colocar sendero», muévete hasta una casilla libre de la granja y pulsa `E`; la loseta aparece y se descuenta del inventario.
3. Camina sobre la loseta para notar el aumento de velocidad; guarda y vuelve a cargar la partida para comprobar que la distribución persiste. `Escape` cancela la colocación.

## Pendientes y riesgos

No se realizó una comprobación visual en navegador; los pasos anteriores describen la verificación manual pendiente.