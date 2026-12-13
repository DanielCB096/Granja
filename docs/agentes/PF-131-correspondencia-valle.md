# PF-131 — Correspondencia del valle

- **Agente:** agente-103
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Se incluye en el commit de cierre de PF-131.
- **Carril:** 103

## Qué se hizo

El buzón permite enviar cartas a los vecinos y consultar las respuestas recibidas junto con pedidos de semillas. Cada respuesta llega dos días después, incluye una noticia o pista y puede aumentar la amistad una sola vez; los envíos y sus estados sobreviven al guardado y a la carga de cada partida.

## Decisiones y por qué

- Cada carta cuesta 8 monedas, se permite un envío al día y solo se puede escribir una vez a cada vecino; los valores son visibles en el buzón y fáciles de validar antes del cobro.
- Las respuestas son contenido fijo por destinatario para mantener las pistas reproducibles y evitar recompensas duplicadas.
- La correspondencia se añadió al panel existente del buzón para conservar el acceso a los pedidos de semillas.

## Archivos tocados

- `juego/game.js` — reglas de envío, entrega, amistad, normalización, persistencia y panel del buzón.
- `juego/index.html` — controles para enviar cartas y consultar respuestas.
- `juego/game.test.js` — validaciones, plazo, recompensa única y saneamiento de guardados.
- `docs/agentes/PF-131-correspondencia-valle.md` — informe de cierre.
- `propuestas/agente-103.md` — propuesta nueva para el tablero.
- `TAREA.txt` — eliminado según el flujo de este worktree.

## Pruebas

Comandos ejecutados y resultado:

```text
node --check .\juego\game.js
Correcto (código de salida 0).

node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
369 pruebas pasadas; 0 fallos, cancelaciones, omisiones o pendientes (código de salida 0).
```

También se actualizó el grafo con `graphify update . --no-cluster`.

## Cómo verificarlo a mano

1. Sirve el repositorio con `python -m http.server 8000` desde la raíz y abre `http://localhost:8000/juego/`.
2. Acércate al buzón de la granja, pulsa `E`, selecciona un vecino y envía la carta; comprueba el cobro de 8 monedas, el límite diario y la fecha de entrega.
3. Guarda la partida antes de la entrega, vuelve a cargarla y avanza dos días; abre el buzón para leer la respuesta y comprobar el aumento de amistad.

## Pendientes y riesgos

No se realizó una comprobación visual en navegador durante esta sesión; la UI queda pendiente de verificación manual. La sintaxis y la suite automatizada quedaron verdes.