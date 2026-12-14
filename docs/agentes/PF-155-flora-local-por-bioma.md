# PF-155 — Flora local por bioma

- **Agente:** agente-126
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Se registra en el commit de cierre de esta rama.
- **Carril:** PF-155

## Qué se hizo

Se añadieron detalles vegetales propios y reproducibles para la granja, Villa Semilla, el Prado del Río y el Bosque de los Susurros. La flora se integra con la paleta pixel art y cambia algunos acentos por estación, sin añadir colisiones ni estado persistente; los caminos, edificios, parcelas, objetos y posiciones de vecinos quedan despejados.

## Decisiones y por qué

- Se genera una distribución determinista con semilla fija por zona en lugar de guardar posiciones o usar aleatoriedad en cada carga, para que el ambiente no amplíe el formato de guardado.
- La flora es exclusivamente visual y no modifica las reglas de movimiento; se filtra contra los bloqueos y objetos actuales, incluidos senderos de piedra y decoraciones colocados en la granja.

## Archivos tocados

- `juego/game.js` — distribución reproducible, exclusiones de mapa y dibujo pixel art por bioma.
- `juego/game.test.js` — cobertura de determinismo, diferencias entre biomas, caminos, objetos y senderos colocados.
- `docs/agentes/PF-155-flora-local-por-bioma.md` — informe de cierre.
- `propuestas/agente-126.md` — propuesta nueva para el siguiente ciclo.
- `TAREA.txt` — eliminado según la instrucción del worktree.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 435 pruebas aprobadas, 0 fallidas
```

La revisión visual en Edge confirmó la presentación en los cuatro mapas: granja, pueblo, prado y bosque.

## Cómo verificarlo a mano

1. Inicia el servidor desde la raíz con `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. Recorre la granja, Villa Semilla, el Prado del Río y el Bosque de los Susurros: cada zona muestra vegetación distinta y los senderos, edificios e interactuables permanecen despejados.
3. Camina sobre las zonas con flora; el movimiento no cambia porque los detalles no participan en las colisiones.

## Pendientes y riesgos

Ninguno.