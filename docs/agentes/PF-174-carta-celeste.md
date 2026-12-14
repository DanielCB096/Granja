# PF-174 — Carta celeste de Granja Brisa

- **Agente:** agente-145
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** commit de cierre de la rama `agente/145`
- **Carril:** 5 — Mundo y exploración

## Qué se hizo

Se añadió en el Mirador una carta celeste que muestra los patrones, nombres, estaciones y horarios de las constelaciones observadas. El telescopio y la carta comparten las mismas definiciones para que el cielo mostrado coincida con la estación y franja horaria actuales. Consultar el diálogo modal no avanza el reloj y los descubrimientos continúan usando el progreso guardado existente.

## Decisiones y por qué

- Se reutilizó `observedConstellations`, ya normalizado y persistido por partida, en lugar de añadir un campo de guardado redundante.
- Las estaciones y coordenadas se centralizaron en las definiciones de constelación; así el render del cielo y la carta comparten una única fuente.
- La carta solo se abre desde el Mirador y se presenta como diálogo modal con cierre por botón o Escape, para mantener el contexto del telescopio y pausar la simulación.

## Archivos tocados

- `juego/game.js` — temporadas y patrones estelares compartidos, consulta de la carta, validación de visibilidad y panel modal con pausa.
- `juego/game.test.js` — carta filtrada, datos de estaciones/horarios, pausa y persistencia de observaciones.
- `juego/index.html` — botón contextual y diálogo de la carta celeste.
- `juego/style.css` — estilos responsivos para las fichas y patrones estelares.
- `docs/agentes/PF-174-carta-celeste.md` — informe de cierre.
- `propuestas/agente-145.md` — propuesta nueva para el tablero.
- `TAREA.txt` — eliminado según las instrucciones de cierre.

## Pruebas

- `node --check .\juego\game.js` — correcto.
- `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js` — 487/487 pruebas aprobadas.
- La suite incluye y aprueba las pruebas de carta, visibilidad estacional y persistencia.
- `graphify update . --no-cluster` — grafo actualizado (3398 nodos y 5704 aristas; artefacto local ignorado por Git).

## Cómo verificarlo a mano

1. Desde la raíz, ejecuta `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. Llega al Mirador y acércate al telescopio; en las estaciones y horarios definidos, pulsa `E` para observar una constelación.
3. Abre «Carta celeste»; deben aparecer solo las constelaciones observadas, con su patrón, estaciones y horario. Anota la hora, cierra con Escape y comprueba que no avanzó.
4. Guarda y carga la partida; las observaciones deben seguir en la carta.

## Pendientes y riesgos

- No se pudo hacer una comprobación visual en navegador en esta sesión; queda pendiente confirmar el aspecto del diálogo en pantalla.
- `PROPUESTAS_JUEGO.md` no se modificó, tal como se indicó para este worktree.