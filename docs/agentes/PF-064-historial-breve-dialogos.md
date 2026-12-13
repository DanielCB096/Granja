# PF-064 — Historial breve de diálogos

- **Agente:** agente-36
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** incluido en la rama `agente/36`; SHA comunicado en la entrega
- **Carril:** 3 — Pueblo y vida social

## Qué se hizo

Se añadió un historial persistente con las diez últimas líneas escuchadas, mostrando quién habla y el texto en orden cronológico. Se registran las conversaciones con vecinos, las charlas espontáneas y los comentarios de la mesa compartida; el panel se puede cerrar sin repetir interacciones.

## Decisiones y por qué

- El historial se guarda dentro del estado normal de la partida y normaliza entradas viejas o dañadas, en lugar de crear otra clave de almacenamiento.
- La consulta usa un diálogo modal y pausa el juego; así no se mueven el personaje ni el reloj mientras se lee.

## Archivos tocados

- `juego/game.js` — registro, límite, normalización, persistencia y apertura/cierre del panel.
- `juego/game.test.js` — límite de diez líneas, orden, entradas inválidas y guardados antiguos.
- `juego/index.html` — botón y diálogo del historial.
- `juego/style.css` — presentación del panel y la lista.
- `juego/README.md` — instrucción para consultar las líneas recientes.
- `docs/agentes/PF-064-historial-breve-dialogos.md` — este informe.
- `propuestas/agente-36.md` — propuesta nueva para el tablero.
- `TAREA.txt` — eliminado según la asignación.

## Pruebas

- `node --check .\juego\game.js` — correcto.
- `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js` — 208/208 aprobadas.
- `git diff --check` — correcto.
- `graphify update . --no-cluster` — grafo actualizado; 1.731 nodos y 3.105 aristas. Graphify avisa que omite 200 archivos sin extractor compatible.

## Cómo verificarlo a mano

1. Desde la raíz, ejecuta `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. Habla con un vecino y avanza varias líneas; abre «Historial de diálogos» desde la mochila y comprueba que las entradas aparecen en orden, con el nombre de quien habla.
3. Escucha una charla espontánea cerca de sus participantes o comparte un plato en la mesa; vuelve a abrir el panel y comprueba que cada aparición añade sus líneas una sola vez.
4. Cierra con «Cerrar» o `Escape`, confirma que el personaje y la interacción no se repiten, y recarga la partida para comprobar que el historial persiste y conserva solo las diez últimas líneas.

## Pendientes y riesgos

- No se hizo una comprobación visual en navegador; conviene ejecutar los pasos manuales anteriores.
- `PROPUESTAS_JUEGO.md` no se modificó: el coordinador debe actualizar el estado, el resultado y el puntero al informe.