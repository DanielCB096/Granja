# Props de granja — 32×32

15 objetos decorativos y funcionales para el mapa, en pixel art y formato Butano.

## Contenido

`arbol`, `arbusto`, `roca`, `pozo`, `espantapajaros`, `caja`, `barril`,
`letrero`, `colmena`, `veta_cobre`, `veta_hierro`, `veta_oro`, `boca_mina`,
`yunque`, `horno_fundicion`.

Cada uno: `<nombre>.bmp` + `<nombre>.json` + `<nombre>.png`.
Vista ampliada: `../_preview_props.png`.

## Formato

- 32×32 px (2×2 tiles de 16×16).
- BMP indexado, paleta de 5–9 colores (≤16, GBA 4bpp).
- Transparencia: magenta `#FF00FF` en índice 0.
- JSON Butano: `{"type":"sprite","width":32,"height":32}`.

## Uso

Copia los `.bmp` + `.json` a `farm-gba/graphics/` y cárgalos como sprites.
El árbol, el pozo y el espantapájaros están pensados como objetos de 2×2 tiles;
la caja, el barril y la colmena como 2×2 o 1×1 según la escala.

## Regenerar

`../generar_arte_extra.py` y `../generar_mineria.py` (Python + Pillow).
