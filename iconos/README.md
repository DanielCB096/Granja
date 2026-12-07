# Iconos 16×16 — productos y semillas

Set de iconos para inventario y tienda, a juego con los 14 cultivos.

## Contenido

- `producto/<cultivo>.bmp` / `.json` / `.png` — el fruto o verdura cosechada.
- `semilla/<cultivo>.bmp` / `.json` / `.png` — sobre de semillas con una miniatura
  del producto dentro y una franja del color del cultivo.
- `_preview_iconos.png` — vista ampliada (producto | semilla).

Cultivos (14): `tomate`, `zanahoria`, `maiz`, `fresa`, `calabaza`, `berenjena`,
`chile`, `sandia`, `calabacin`, `pimiento`, `lechuga`, `uva`, `cebolla`, `patata`.

## Formato

- Tamaño: **16×16 px** (1 tile de 16×16).
- Paleta indexada de **4–7 colores** por icono (≤16, GBA 4bpp).
- Transparencia: **magenta `#FF00FF` en el índice 0** (igual que `crops.bmp`).
- JSON Butano: `{"type":"sprite","width":16,"height":16}`.

## Integración

1. Copia los `.bmp` + `.json` a `farm-gba/graphics/` (o subcarpeta).
2. Carga cada icono como sprite de 16×16.
3. Para el inventario, usa `producto/<cultivo>`; para la tienda/siembra,
   `semilla/<cultivo>`.

## Regenerar

`../generar_iconos.py` (Python + Pillow). Reutiliza las formas de los productos;
puedes cambiar colores o añadir cultivos y volver a ejecutarlo.

## Licencia

Diseño original para este proyecto; úsalo y modifícalo libremente.
No contiene sprites de Pokémon/Nintendo.
