# Cultivos nuevos — 14 variedades × 4 etapas (GBA)

Sprites originales de plantas de frutos y verduras para `farm-gba` (Butano / GBA)
y reutilizables en cualquier motor 2D.

## Contenido

Cada cultivo tiene una hoja de **128×32 px** con **4 frames de 32×32**:

| Frame | Etapa |
|---|---|
| 0 | Brote |
| 1 | Joven (sin fruto o fruto verde) |
| 2 | Maduro |
| 3 | Cosecha (fruto extra + brillo) |

Cultivos (14): `tomate`, `zanahoria`, `maiz`, `fresa`, `calabaza`, `berenjena`,
`chile`, `sandia`, `calabacin`, `pimiento`, `lechuga`, `uva`, `cebolla`, `patata`.

## Ficheros

- `<cultivo>.bmp` — hoja indexada 128×32 (4 frames de 32×32).
- `<cultivo>.json` — metadatos Butano: `{"type":"sprite","width":32,"height":32}`.
- `<cultivo>.png` — la misma hoja en PNG con alfa.
- `etapas/<cultivo>_0..3.png` — cada etapa suelta en 32×32.
- `_preview_etapas.png` — vista ampliada de los 14 cultivos × 4 etapas.

## Formato

- Frame: **32×32 px** (2×2 tiles de 16×16).
- Paleta indexada de **8–13 colores** por hoja (≤16, válida para GBA 4bpp).
- Transparencia: **magenta `#FF00FF` en el índice 0** (igual que `crops.bmp`).
- Sin suelo ni sombra: se dibujan encima del tile de tierra.

## Integración en farm-gba

1. Copia los `.bmp` + `.json` a `farm-gba/graphics/`.
2. Carga cada uno como sprite de 4 frames (mismo esquema que `crops.bmp`).
3. Si prefieres una sola hoja, concatena los frames respetando 32 px por frame.

## Regenerar o ampliar

`../generar_cultivos.py` (Python + Pillow). Cambia formas, colores, etapas o añade
cultivos y vuelve a ejecutarlo.

## Licencia

Diseño original para este proyecto; úsalo y modifícalo libremente.
No contiene sprites de Pokémon/Nintendo.
