# PF-078 — Luciérnagas del Prado

- **Agente:** agente-50
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** rama privada `agente/50`
- **Carril:** asignación directa; no consta carril en el tablero

## Qué se hizo

Se añadieron luciérnagas capturables en cuatro puntos del Prado, solo en noches soleadas entre las 20:00 y las 23:00. Cada punto puede capturarse una vez por noche con la red reutilizable inicial; las luciérnagas se guardan en la mochila y se colocan en faroles decorativos de hasta tres, cuya luz se representa en la granja.

La captura diaria, la red, el inventario y los faroles sobreviven al guardado y a la normalización de partidas antiguas o inválidas. Se añadieron pruebas de horario, ubicación, distancia, herramienta, límite del farol y persistencia.

## Decisiones y por qué

- La red se entrega con la partida y queda como equipo interno, no como recurso visible o vendible de la mochila.
- Las luciérnagas y el farol se dibujan en Canvas; no necesitan sprites externos ni cambios al catálogo generado.
- Cada punto reaparece al cambiar el día; se eligió un límite de tres luciérnagas por farol.
- Se buscó y renderizó `weather/fireflies` de `pixelfx`; no se integró el atlas porque muestra una pradera completa en 360 fotogramas y duplicaría el escenario, mientras que el renderizado Canvas mantiene los cuatro objetivos interactivos alineados con el mapa.

## Archivos tocados

- `juego/game.js` — reglas de captura, estado persistente, decoración, interacción y renderizado Canvas.
- `juego/game.test.js` — pruebas de ciclo nocturno, captura, capacidad y normalización.
- `juego/README.md` — controles y horario de la mecánica.
- `docs/agentes/PF-078-luciernagas-del-prado.md` — informe de cierre.
- `propuestas/agente-50.md` — nueva propuesta.
- `TAREA.txt` — eliminado según la instrucción de la tarea.

## Pruebas

```text
node --check .\juego\game.js — pasó
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 224/224 pasaron
graphify update . --no-cluster — terminó con código 0
```

`git diff --check` y `git diff --cached --check` pasaron. Graphify omitió 200 de 831 archivos por falta de extractor compatible y actualizó el grafo con 1.844 nodos y 3.270 relaciones.

Para el efecto se ejecutaron `node tools/list.mjs weather fireflies` y `node tools/render.mjs weather/fireflies --sheet` en `pixelfx`; se inspeccionó la hoja exportada y se decidió no añadirla al juego por su composición de escena completa.

## Cómo verificarlo a mano

1. Inicia el juego con `python -m http.server 8000` desde la raíz y abre `http://localhost:8000/juego/`.
2. En un día soleado, viaja al Prado del Río entre las 20:00 y las 23:00; acerca a Brota a una luciérnaga y pulsa `E`. Debe desaparecer hasta el siguiente día y aumentar la cantidad en la mochila.
3. Compra un farol en la tienda, colócalo en la granja con `P` y `E`, y acércate sin solaparte con él. Pulsa `E` hasta guardar tres luciérnagas; el farol debe iluminarse y rechazar la cuarta.
4. Guarda y carga la partida: el farol y su luz, el inventario y los puntos capturados de esa noche deben mantenerse.

## Pendientes y riesgos

No se comprobó visualmente en un navegador durante esta sesión; los pasos anteriores quedan como verificación manual recomendada. La prueba automatizada valida las reglas y la persistencia, no la apariencia final del brillo.