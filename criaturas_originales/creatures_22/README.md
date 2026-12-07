# Hoja `creatures_22` — 704×32

Hoja única con las **22 formas** en el orden de `species_table_22.h`, pensada
para el código actual de `creatures` (un frame de 32×32 por especie).

## Ficheros

- `creatures_22.bmp` — BMP indexado, 704×32, paleta de 15 colores + magenta.
- `creatures_22.json` — `{"type":"sprite","width":32,"height":32}`.
- `creatures_22.png` — PNG con transparencia.
- `_preview_creatures_22.png` — vista ampliada en 11×2.

## Orden de frames

| Índice | Forma | Índice | Forma |
|---:|---|---:|---|
| 0 | Rumi | 11 | Terra |
| 1 | Rumión | 12 | Terratón |
| 2 | Brasa | 13 | Brisa |
| 3 | Brasón | 14 | Vendaval |
| 4 | Brasario | 15 | Tempestad |
| 5 | Marea | 16 | Zumbi |
| 6 | Mareón | 17 | Enjambre |
| 7 | Mareasol | 18 | Aguijón |
| 8 | Brota | 19 | Voltín |
| 9 | Brotón | 20 | Voltazo |
| 10 | Arbóreo | 21 | Voltán |

## Integración

1. Copia `creatures_22.bmp` y `creatures_22.json` a `farm-gba/graphics/`.
2. Renómbralos a `creatures.bmp` y `creatures.json` (guarda copia del original).
3. Usa la tabla de 22 formas (`species_table_22.h`) en el mismo orden.
4. `create_sprite(..., species_index)` y `set_tiles(..., species_index)` ya
   funcionan con cualquier índice 0–21.

## Paleta

La hoja usa una **paleta compartida de 15 colores + magenta**. Es la opción que
menos código toca, pero algunos colores se aproximan (por ejemplo, el turquesa de
Voltín o el ocre de Terra). Si quieres fidelidad exacta de color, usa el pack
`../creatures_items/`, que conserva la paleta de cada forma.
