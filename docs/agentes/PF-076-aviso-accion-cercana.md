# PF-076 — Aviso de acción cercana

- **Agente:** agente-48
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Cierre en la rama privada `agente/48` (consultable con `git log`).
- **Carril:** asignación privada de agente-48

## Qué se hizo

Al acercarse a un objetivo interactivo, ahora aparece junto al personaje una señal breve con la acción disponible y la tecla configurada para interactuar. El aviso cambia con el objetivo, desaparece cuando no hay una acción disponible y no ejecuta la interacción; también contempla el uso de compost sobre cultivos válidos.

## Decisiones y por qué

- Se reutilizó el texto de interacción existente como fuente de acción para evitar duplicar las reglas de proximidad y disponibilidad.
- Se muestra la tecla de interacción configurada en lugar de fijar `E` en el globo, para respetar la reasignación de controles.
- Se mantuvo el aviso textual existente debajo del lienzo como alternativa accesible.

## Archivos tocados

- `juego/game.js` — derivación y dibujo de la señal junto al personaje; compatibilidad con compost sobre un cultivo válido.
- `juego/game.test.js` — prueba del texto de acción, instrucciones no accionables y entradas inválidas.
- `docs/agentes/PF-076-aviso-accion-cercana.md` — informe de cierre.
- `propuestas/agente-48.md` — propuesta nueva para el coordinador.
- `TAREA.txt` — eliminado según la asignación del worktree privado.

## Pruebas

- `node --check .\juego\game.js` — correcto.
- `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js` — 222 aprobadas, 0 fallidas, 0 canceladas y 0 omitidas.
- `git diff --check` — correcto.
- `graphify update . --no-cluster` — correcto; 1.829 nodos y 3.250 relaciones. Graphify indicó que omitió 200 archivos sin extractor compatible.
- `python -m http.server 8000` — la página `http://localhost:8000/juego/` y `juego/game.js` respondieron HTTP 200. No se pudo hacer una comprobación visual en navegador.

## Cómo verificarlo a mano

1. Desde la raíz, ejecuta `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. Inicia una partida y acércate a un vecino: debe aparecer junto al personaje la tecla configurada y una acción como «Hablar con…»; al alejarte, debe desaparecer.
3. Acércate a la orilla de pesca o a una parcela madura: la acción debe cambiar a pescar o cosechar sin ejecutarse hasta pulsar la tecla.
4. Activa compost y acércate a un cultivo en crecimiento y en temporada: debe indicar «Aplicar compost»; al alejarte o no tener un cultivo válido, el globo desaparece.

## Pendientes y riesgos

- No se verificó visualmente el lienzo en un navegador; los pasos anteriores quedan para comprobación manual.
- La actualización del grafo fue de código y omitió 200 archivos que Graphify no clasifica; esto no afecta al juego ni a la suite.