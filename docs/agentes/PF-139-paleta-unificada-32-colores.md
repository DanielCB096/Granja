# PF-139 — Paleta unificada de 32 colores

- **Agente:** agente-111
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** No realizado; las pautas generales reservan la consolidación al coordinador.
- **Carril:** 5 — Mundo y exploración

## Qué se hizo

El terreno y los edificios de granja, pueblo, prado y bosque comparten una paleta nominal de 32 colores, también usada por caminos, agua, madera, paredes y piedra. Las variantes estacionales toman sus tonos de la misma paleta; los sprites existentes no se modificaron.

## Decisiones y por qué

- La paleta y las variantes estacionales son constantes congeladas y exportadas por `rules`, para que las pruebas puedan verificar sus 32 colores y su uso.
- La sombra del bosque usa `globalAlpha` sobre el color común `bosque`, en lugar de conservar un color `rgba` fuera de la paleta.
- No se editó `PROPUESTAS_JUEGO.md`, según la instrucción específica de esta tarea; el coordinador puede registrar allí el cierre.

## Archivos tocados

- `juego/game.js` — paleta y colores del terreno, caminos, detalles del paisaje y edificios.
- `juego/game.test.js` — unicidad, tamaño, congelación y ausencia de literales hex en el dibujo de terreno y edificios.
- `docs/agentes/PF-139-paleta-unificada-32-colores.md` — informe y capturas comparativas.
- `docs/agentes/PF-139-{antes,despues}-{granja,pueblo}.png` — evidencia visual antes/después.
- `propuestas/agente-111.md` — propuesta nueva PF-146.
- `TAREA.txt` — eliminado por solicitud.

## Pruebas

- `node --check .\juego\game.js` — correcto.
- `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js` — 416 aprobadas, 0 fallidas, 0 omitidas.
- `graphify update . --no-cluster` — grafo actualizado.
- Navegador en `http://127.0.0.1:8003/juego/` — sin excepciones, errores de consola ni solicitudes fallidas (incluidos errores HTTP).
- Capturas con Edge headless, tamaño `1280x900` y presupuesto virtual de `7000` ms, sobre `http://127.0.0.1:8003/juego/`.

## Cómo verificarlo a mano

1. Abrir `http://127.0.0.1:8003/juego/` y comprobar que el canvas dibuja la granja.
2. Entrar a Villa Semilla y comparar los tonos base del césped, caminos, agua y piedra con los de la granja.
3. Las capturas siguientes documentan el antes y el después en ambas zonas.

| Zona | Antes | Después |
|---|---|---|
| Granja | ![Antes: granja](PF-139-antes-granja.png) | ![Después: granja](PF-139-despues-granja.png) |
| Villa Semilla | ![Antes: pueblo](PF-139-antes-pueblo.png) | ![Después: pueblo](PF-139-despues-pueblo.png) |

## Pendientes y riesgos

- `PROPUESTAS_JUEGO.md` sigue con PF-139 en curso porque esta tarea prohíbe editarlo; corresponde al coordinador anotar `Resultado`, `Verificación` e `Informe`.
- No se hizo commit, de acuerdo con la regla general del proyecto de no crear commits.