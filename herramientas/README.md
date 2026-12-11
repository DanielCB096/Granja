# Herramientas y UI — 16×16

13 iconos para inventario, HUD y tienda, a juego con los cultivos.

## Contenido

`azada`, `regadera`, `hacha`, `pico`, `hoz`, `pala`, `semillas`, `moneda`,
`corazon`, `energia`, `mochila`, `mapa`, `martillo`.

Cada uno: `<nombre>.bmp` + `<nombre>.json` + `<nombre>.png`.
Vista ampliada: `../_preview_herramientas.png`.

## Formato

- 16×16 px (1 tile).
- BMP indexado, paleta de 4–7 colores (≤16, GBA 4bpp).
- Transparencia: magenta `#FF00FF` en índice 0.
- JSON Butano: `{"type":"sprite","width":16,"height":16}`.

## Uso

Copia los `.bmp` + `.json` a `farm-gba/graphics/` y cárgalos como sprites de 16×16.
Sirven tanto para slots de inventario como para botones de acción.

## Regenerar

`../generar_arte_extra.py` y `../generar_mineria.py` (Python + Pillow).
