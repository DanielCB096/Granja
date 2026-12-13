# PF-135 — Vivero de plantones frutales

- **Agente:** agente-107
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** HEAD de la rama agente-107 (SHA verificable con `git log -1 --format=%h`)
- **Carril:** Asignación individual en worktree aislado

## Qué se hizo

Se añadió un vivero construible en la granja que se conserva al guardar y cargar partidas. Al interactuar con él, el catálogo permite reproducir un solo plantón por variedad descubierta a cambio de frutas y hierbas aromáticas, e informa de los materiales disponibles sin consumirlos al consultar.

## Decisiones y por qué

- El vivero se coloca en el claro sur y cuesta 80 monedas, 2 de barro y 2 hierbas aromáticas para que su construcción tenga un coste visible y evite superponer edificios existentes.
- El inventario de semillas representa los plantones y limita a uno por variedad; se reutiliza el guardado existente en lugar de crear un inventario paralelo del vivero.

## Archivos tocados

- `juego/game.js` — estado persistente, construcción, catálogo, reproducción, dibujo e interacción.
- `juego/game.test.js` — pruebas de costes, ubicación, descubrimiento, materiales, duplicados y persistencia.
- `juego/index.html` — panel del vivero.
- `juego/README.md` — controles y materiales necesarios.
- `docs/agentes/PF-135-vivero-plantones-frutales.md` — informe de cierre.
- `propuestas/agente-107.md` — propuesta nueva para el tablero.
- `TAREA.txt` — eliminado al cerrar el worktree.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 370 aprobadas, 0 fallos
graphify update . --no-cluster — actualizado
```

## Cómo verificarlo a mano

1. Sirve el repositorio con `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. Reúne 80 monedas, 2 de barro y 2 hierbas aromáticas; acércate al claro sur de la granja y pulsa `E`. Debe construirse el vivero y conservarse al recargar la partida.
3. Descubre un frutal y lleva 2 frutas de su variedad y 1 hierba aromática. Abre el vivero con `E` y reproduce el plantón; el botón debe deshabilitarse mientras tengas ese plantón y no debe descontar recursos al consultar variedades sin materiales.

## Pendientes y riesgos

- No se hizo una comprobación visual en navegador porque este entorno no ofrece un navegador ejecutable; queda pendiente confirmar en pantalla la posición del vivero y el aspecto del panel.