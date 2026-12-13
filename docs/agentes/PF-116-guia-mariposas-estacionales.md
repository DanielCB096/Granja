# PF-116 — Guía de mariposas estacionales

- **Agente:** agente-88
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Se registra en el commit de cierre de esta rama.
- **Carril:** PF-116

## Qué se hizo

El Prado ahora recibe cuatro mariposas estacionales bajo condiciones fijas de estación, horario y flor melífera madura cercana. Acercarse y pulsar `E` registra cada especie una sola vez; la guía de la mochila revela nombre y hábitat de las observadas y ofrece pistas para las pendientes, con progreso compatible con partidas antiguas y guardado/carga.

## Decisiones y por qué

- La aparición depende de condiciones reproducibles y no de azar, para que las pistas indiquen cómo encontrar cada especie.
- Se reutilizan las flores melíferas y parcelas existentes del Prado; no se añaden cultivos ni sprites requeridos.
- El registro guarda identificadores de especies, no objetos consumibles, para mantener la observación como actividad de descubrimiento.

## Archivos tocados

- `juego/game.js` — especies, condiciones de aparición, observación, saneamiento del progreso, interacción, dibujo y guía.
- `juego/game.test.js` — aparición por estación/hora/flor, alcance, registro único, pistas y migración del progreso.
- `juego/index.html` — diálogo y acceso a la guía desde la mochila.
- `juego/style.css` — presentación de la guía y sus entradas pendientes.
- `juego/README.md` — controles y condiciones para encontrar mariposas.
- `docs/agentes/PF-116-guia-mariposas-estacionales.md` — este informe.
- `propuestas/agente-88.md` — propuesta nueva para el tablero.
- `TAREA.txt` — eliminado según el cierre del worktree.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 309 correctas, 0 fallidas
git diff --check — correcto
```

## Cómo verificarlo a mano

1. Planta una flor melífera en una parcela del Prado y deja que madure.
2. Visita el Prado durante la estación y franja horaria indicadas por la pista correspondiente; la mariposa debe aparecer junto a la flor.
3. Acércate y pulsa `E`; abre la guía desde la mochila para ver su nombre y hábitat, y las pistas de las especies aún pendientes.
4. Guarda y carga la partida; el registro debe conservarse y volver a observar una especie ya registrada no debe duplicarla.

## Pendientes y riesgos

No se comprobó visualmente en navegador durante esta sesión; validar los pasos anteriores manualmente para revisar la presentación y la interacción en pantalla.