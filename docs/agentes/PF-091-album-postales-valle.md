# PF-091 — Álbum de postales del valle

- **Agente:** agente-63
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** rama `agente/63` (SHA en el historial Git)
- **Carril:** 5 — Mundo y exploración

## Qué se hizo

Se añadió un álbum accesible desde la mochila con ocho postales de zonas del valle. Al visitar cada lugar se descubre su escena una sola vez; las postales pendientes muestran pistas y el progreso se conserva al guardar y cargar.

## Decisiones y por qué

- El descubrimiento ocurre al visitar la ubicación, en vez de pedir una interacción adicional, para que explorar sea suficiente.
- La postal del invernadero requiere que esté construido; el resto corresponde a lugares visitables, incluida la granja inicial y el interior de casa.
- Los guardados antiguos reconstruyen postales a partir de `exploredLocations`; se filtran IDs inválidos y duplicados para mantener una migración compatible.
- Las escenas se presentan como texto y no requieren sprites nuevos.

## Archivos tocados

- `juego/game.js` — catálogo, desbloqueo por visita, normalización, persistencia, panel y avisos.
- `juego/game.test.js` — desbloqueo, viajes inválidos, deduplicación, invernadero y migración de guardados.
- `juego/index.html` — botón de mochila y panel accesible del álbum.
- `juego/style.css` — presentación de las postales descubiertas y pendientes.
- `juego/README.md` — descripción de la mecánica.
- `docs/agentes/PF-091-album-postales-valle.md` — informe de cierre.
- `propuestas/agente-63.md` — propuesta futura.
- `TAREA.txt` — eliminado según las instrucciones del agente.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 259/259 aprobadas
graphify update . --no-cluster — actualizado, 2099 nodos y 3657 relaciones
Servidor HTTP en puerto 8765 — index.html, game.js y style.css respondieron 200; se encontraron sus marcadores del álbum
```

Graphify advirtió que 200 archivos no tienen extractor compatible y tres archivos de código no generaron símbolos.

## Cómo verificarlo a mano

1. Desde la raíz del proyecto, ejecuta `python -m http.server 8765 --directory .` y abre `http://localhost:8765/juego/`.
2. Inicia una partida y abre el álbum de postales desde la mochila: debe aparecer la postal inicial y las demás deben mostrar pistas sin revelar sus escenas.
3. Viaja a Villa Semilla, entra en casa y visita otras zonas. Cada llegada válida debe añadir su postal y anunciarla una sola vez; el invernadero solo debe dar la suya después de construirlo.
4. Guarda y carga la partida. El contador y las postales descubiertas deben conservarse.

## Pendientes y riesgos

- No se comprobó el renderizado ni la consola en un navegador; solo se validó que la página y sus recursos principales se sirven correctamente por HTTP. Conviene completar esa comprobación visual.
- `PROPUESTAS_JUEGO.md` se dejó intacto por instrucción; el coordinador debe registrar allí el resultado, la verificación y el enlace a este informe.