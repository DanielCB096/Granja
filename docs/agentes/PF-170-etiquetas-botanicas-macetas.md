# PF-170 — Etiquetas botánicas para macetas

- **Agente:** agente-141
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Commit local en `agente/141`; SHA omitido para evitar autorreferencia.
- **Carril:** 2 — Terreno (clasificación temática por alcance).

## Qué se hizo

Se pueden fabricar etiquetas botánicas con barro y poner nombre a cultivos plantados en macetas de casa. La placa dibujada junto a cada maceta identifica el cultivo y el día de siembra; los nombres y fechas se guardan y se sanea la información inválida sin modificar el crecimiento.

## Decisiones y por qué

- Cada etiqueta consume una unidad de barro y se puede renombrar sin fabricar otra; así el coste corresponde al objeto físico, no a cada edición.
- Los nombres aceptan hasta 16 letras o números y separadores sencillos; se descartan símbolos que no sean texto de etiqueta.
- Los guardados antiguos que no tienen día de siembra conservan la fecha como desconocida en lugar de inventar una.
- La placa se dibuja en Canvas, sin añadir sprites externos.

## Archivos tocados

- `juego/game.js` — receta, validación, estado, saneamiento, controles, tienda y dibujo de etiquetas.
- `juego/house.test.js` — fabricación, cultivo válido, validación de nombres y persistencia/saneamiento.
- `juego/game.test.js` — comprobación de integración entre controles y dibujo de la placa.
- `juego/README.md` — instrucciones para fabricar y usar etiquetas.
- `docs/agentes/PF-170-etiquetas-botanicas-macetas.md` — informe de cierre.
- `propuestas/agente-141.md` — propuesta nueva del agente.
- `TAREA.txt` — eliminado al completar el trabajo.

## Pruebas

- `node --check .\juego\game.js`: aprobado.
- `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js`: 488/488 pruebas aprobadas.
- `git diff --check`: aprobado.
- `graphify update . --no-cluster`: grafo actualizado (3398 nodos, 5709 aristas).

## Cómo verificarlo a mano

1. Inicia el servidor desde la raíz con `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. Consigue barro en la orilla del Prado y fabrica una etiqueta en la sección de muebles de la tienda.
3. En casa, coloca una maceta, planta una flor o hierba compatible y pulsa `N` frente a ella; escribe un nombre y comprueba la placa y el día de siembra.
4. Vuelve a pulsar `N` para renombrarla; confirma que no se consume otra etiqueta ni cambia el crecimiento. Guarda y carga la partida para comprobar que la placa permanece.

## Pendientes y riesgos

- No se realizó una comprobación visual en navegador porque no hay un ejecutable de navegador disponible en esta sesión; queda pendiente confirmar la presentación de la placa dentro del juego.