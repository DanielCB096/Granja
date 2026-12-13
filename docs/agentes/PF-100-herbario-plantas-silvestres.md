# PF-100 — Herbario de plantas silvestres

- **Agente:** agente-72
- **Fecha:** 2026-12-13
- **Estado final:** Hecha en el worktree; el tablero queda intacto para que lo consolide el coordinador.
- **Commit:** Incluido en el commit de cierre de esta rama.
- **Carril:** PF-100

## Qué se hizo

La mochila muestra un herbario con las cuatro plantas silvestres, sus zonas de aparición y sus tiempos de regeneración. Las entradas permanecen desconocidas hasta recoger cada planta, y el descubrimiento se conserva al guardar y cargar.

## Decisiones y por qué

- Se excluyó el barro del herbario porque no es una planta; se conservaron los cuatro recursos vegetales indicados en PF-100.
- Los guardados antiguos que ya contienen una planta en el inventario la reconocen al normalizarse, evitando perder descubrimientos previos.

## Archivos tocados

- `juego/game.js` — registro, normalización, consulta y render del herbario.
- `juego/game.test.js` — descubrimientos, datos ocultos, persistencia y saneamiento de guardados.
- `juego/index.html` — sección de herbario en la mochila.
- `juego/style.css` — presentación de las entradas.
- `propuestas/agente-72.md` — propuesta nueva para el siguiente carril.
- `TAREA.txt` — eliminado según las instrucciones del worktree.

## Pruebas

- `node --check .\juego\game.js` — correcto.
- `node --test --test-name-pattern=herbario .\juego\game.test.js` — 2 pruebas aprobadas.
- `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js` — 258 pruebas aprobadas, 0 fallidas.
- `git diff --check` — correcto.
- `graphify update . --no-cluster` — actualizado; el comando advirtió que algunos archivos sin extractor no se representan en el grafo.

## Cómo verificarlo a mano

1. Abre `juego/` y revisa la sección «Herbario silvestre» de la mochila: las cuatro entradas deben aparecer como «Desconocida».
2. Viaja al Prado del Río y recoge una baya, hierba, seta o flor con `E`.
3. Vuelve a la mochila: la entrada recogida debe mostrar nombre, «Prado del Río» y los días de regeneración; las demás seguirán ocultas.
4. Guarda y carga la partida para comprobar que la entrada descubierta permanece conocida.

## Pendientes y riesgos

- No se realizó comprobación visual en navegador; las reglas, la persistencia y la suite automatizada sí se verificaron.
- `graphify update` informó que 200 archivos sin extractor compatible no se incluyen en el grafo; el grafo sí se actualizó.