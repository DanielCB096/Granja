# PF-128 — Ampliación del establo de cabras

- **Agente:** agente-100
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** —
- **Carril:** No indicado en la asignación

## Qué se hizo

El establo ahora admite dos mejoras pagadas que aumentan su capacidad de tres a cinco y después a siete plazas, incorporando dos cabras por mejora. El panel muestra el nivel, el coste y los materiales; la alimentación y la producción de leche crecen con el número de cabras, y las mejoras y la leche pendiente sobreviven al guardado y la carga.

## Decisiones y por qué

- Se definieron dos niveles, con costes crecientes de 120 y 220 monedas, y materiales de barro y hierba aromática; mantienen la ampliación progresiva acotada solicitada.
- Las partidas antiguas sin nivel de mejora se restauran en nivel cero y conservan la capacidad inicial; la capacidad se deriva del nivel para sanear guardados inconsistentes.
- La ampliación conserva la leche ya pendiente y solo suma producción por las cabras alimentadas al amanecer, evitando volver a entregar recompensas al cargar.

## Archivos tocados

- `juego/game.js` — reglas de ampliación, saneamiento del estado, panel y capacidad visible en el mapa.
- `juego/game.test.js` — compras, rechazos, producción y persistencia de ampliaciones.
- `docs/agentes/PF-128-ampliacion-establo-cabras.md` — este informe.
- `propuestas/agente-100.md` — propuesta nueva para el tablero.
- `TAREA.txt` — eliminado según el flujo del worktree aislado.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 369/369 correctas
graphify update . --no-cluster — correcto
```

## Cómo verificarlo a mano

1. Inicia el juego y construye el establo de cabras cerca de su emplazamiento.
2. Reúne 120 monedas, 3 de barro y 2 de hierba aromática; abre el establo y compra la primera ampliación. Debe mostrar capacidad 5 y cuatro cabras.
3. Reúne el coste y materiales del segundo nivel (220 monedas, 5 de barro y 3 de hierba aromática) y amplíalo: debe mostrar capacidad 7 y seis cabras; el panel debe rechazar otra mejora.
4. Alimenta las seis cabras, avanza al amanecer y recoge seis jarras. Guarda y carga antes de recoger para comprobar que la leche pendiente no se duplica.

## Pendientes y riesgos

- No se verificó la presentación visual en un navegador; la validación disponible en esta sesión fue la suite automatizada y la comprobación de sintaxis.