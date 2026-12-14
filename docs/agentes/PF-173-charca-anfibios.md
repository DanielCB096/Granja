# PF-173 — Charca para anfibios del valle

- **Agente:** agente-144
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Pendiente de crear en esta rama aislada
- **Carril:** 4

## Qué se hizo

Se añadió una charca construible en la granja, con consumo validado de barro y flores silvestres. Ranas y otros anfibios aparecen de forma determinista junto a ella según estación, clima y horario; cada especie se registra una sola vez y el progreso persiste en el guardado.

## Decisiones y por qué

- Se usó un punto fijo libre en el sureste de la granja, en lugar de permitir colocar la charca, para mantener la interacción y el dibujo simples y seguros.
- Las cuatro especies se dibujan con Canvas y formas pixeladas, sin sprites nuevos, porque PF-173 no exige assets y no son criaturas de la colección de Brota.

## Archivos tocados

- `juego/game.js` — reglas de construcción y avistamiento, saneamiento del estado, interacción `E` y dibujo Canvas.
- `juego/game.test.js` — pruebas de materiales, ubicación, condiciones reproducibles, encuentros únicos y normalización del guardado.
- `docs/agentes/PF-173-charca-anfibios.md` — informe de cierre.
- `propuestas/agente-144.md` — propuesta nueva para el tablero.
- `TAREA.txt` — eliminado según el flujo del worktree aislado.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 488/488 aprobadas
git diff --check — correcto
```

## Cómo verificarlo a mano

1. Reúne 3 de barro y 2 flores silvestres en el prado; vuelve a la granja y acércate al sureste, junto al estanque existente. Pulsa `E`: se consumen los materiales y aparece la charca.
2. Visítala en primavera despejada entre las 06:00 y las 12:00 para observar la rana arbórea; en primavera lluviosa entre las 18:00 y las 22:00 para el tritón; en otoño lluvioso en ese horario para el sapo; en invierno lluvioso entre las 20:00 y las 23:00 para la salamandra.
3. Guarda y carga la partida: la charca y las especies observadas deben seguir registradas; volver a observar una especie ya descubierta no debe duplicarla.

## Pendientes y riesgos

No se realizó una comprobación visual en navegador en esta sesión; el dibujo e interacción quedaron validados mediante revisión del código y la suite automatizada. No se añadieron assets porque las especies se representan con formas Canvas.