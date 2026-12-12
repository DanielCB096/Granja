# PF-019 — Mina de minerales en el Prado del Río

- **Agente:** Junie-PF019-Ola4
- **Fecha:** 2026-12-11
- **Estado final:** Hecha
- **Commit:** — (no realizado; no solicitado)
- **Carril:** 2 — Terreno y edificios

## Qué se hizo

Se verificó en Edge la extracción de minerales en el Prado del Río. A distancia de una veta no se obtuvo mineral; junto a la veta de hierro, el pico mostró tres usos disponibles, entregó una unidad de hierro y dejó dos usos para ese día. La veta quedó agotada y el mineral se conservó al recargar, sin permitir cobrar la recompensa otra vez.

## Decisiones y por qué

- Se comprobó una veta de hierro real de la partida, usando la indicación del pico y el inventario visible para confirmar el uso consumido y el mineral entregado, sin forzar el estado del juego.
- No se modificó la lógica: la tarea consistía en validar en navegador una implementación y pruebas ya existentes.

## Archivos tocados

- `PROPUESTAS_JUEGO.md` — estado, resultado, verificación y enlace al informe de PF-019.
- `docs/agentes/PF-019-mina-minerales.md` — informe de cierre.

## Pruebas

```text
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
138/138 aprobadas

node --check .\juego\game.js
Correcto (código de salida 0)
```

En Edge, la consola no registró excepciones JavaScript. El aviso al llegar a la veta indicó «Picar mineral de hierro · pico 3/3»; tras extraerlo, indicó dos usos restantes. La repetición informó que la veta volvería a estar lista el día 4. Después de recargar, el inventario seguía mostrando un Mineral de hierro y la veta no entregó otro.

## Cómo verificarlo a mano

1. Inicia una partida y viaja al Prado del Río.
2. Desde un punto alejado de las vetas, pulsa `E`; no debe añadirse ningún mineral.
3. Acércate a la veta de hierro hasta que aparezca «Picar mineral de hierro · pico 3/3» y pulsa `E`; debe añadirse un Mineral de hierro y quedar dos usos del pico.
4. Vuelve a pulsar `E` junto a esa veta: debe indicar que está agotada y no aumentar el inventario.
5. Recarga el juego y confirma que el mineral persiste y que esa veta no entrega una segunda recompensa.

## Pendientes y riesgos

Ninguno.