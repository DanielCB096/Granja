# PF-180 — Hotel de insectos del valle

- **Agente:** agente-151
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Incluido en el commit de cierre de esta tarea
- **Carril:** Sin número indicado en la asignación del worktree

## Qué se hizo

Se añadió un hotel construible en la tienda, con coste en monedas y materiales, colocación en una casilla libre de la granja y persistencia en el guardado. Ocho especies aparecen de forma reproducible según estación, clima y hora; observarlas cerca del hotel las registra en una guía que oculta las especies pendientes.

## Decisiones y por qué

- Se definieron ocho especies, una para cada combinación de estación y tipo de clima. Así las visitas son fáciles de anticipar y probar sin azar.
- La observación no entrega recursos: PF-180 pide atraer y registrar especies, no añadir una recompensa económica.
- El hotel se dibuja con formas de Canvas y las especies usan un atlas SVG propio; no se incorporaron dependencias ni sprites externos.

## Archivos tocados

- `juego/game.js` — reglas, estados, normalización, dibujo, tienda e interacción de visitas y guía.
- `juego/game.test.js` — pruebas de recursos, posiciones, condiciones, observación y persistencia.
- `juego/assets.test.js` — valida la existencia y los ocho marcos del atlas.
- `juego/index.html` — controles de construcción y guía.
- `juego/style.css` — presentación de la guía y los sprites.
- `juego/assets/insectos-valle.svg` — atlas SVG de ocho especies.
- `propuestas/agente-151.md` — propuesta nueva para el acuario decorativo.
- `TAREA.txt` — eliminado según las instrucciones del worktree.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 491 aprobadas, 0 fallidas, 0 canceladas, 0 omitidas
graphify update . --no-cluster — 3416 nodos y 5739 relaciones
```

`node --check` y la suite se ejecutaron realmente después del commit inicial. La comprobación visual no se pudo completar: no se encontró Chrome, Edge ni Chromium en `PATH`, y no había una herramienta de navegador disponible en esta sesión.

## Cómo verificarlo a mano

1. Ejecuta `python -m http.server 8000` desde la raíz y abre `http://localhost:8000/juego/`.
2. Desde la tienda, consigue 36 monedas, 2 de barro, 1 hierba aromática y 1 flor silvestre; construye el hotel en la casilla libre que indica la tienda.
3. En una estación y clima compatibles, acércate a la visita y pulsa `E`; abre la guía para comprobar el registro y guarda/carga la partida para comprobar que persiste.

## Pendientes y riesgos

- La interfaz y el renderizado del atlas están cubiertos por pruebas estructurales y de assets, pero queda pendiente una comprobación visual con navegador porque no había un navegador disponible.