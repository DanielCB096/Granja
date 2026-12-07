# Pack `creatures_items` — 22 sprites separados

Un `sprite_item` por forma, cada uno con **su paleta original**. Es la opción de
máxima fidelidad de color.

## Contenido

- 22 × `<id>.bmp` + `<id>.json` (32×32, magenta índice 0).
- 22 × `<id>.png` (preview).
- `creature_assets.h` — factoría y cambio de tiles por índice.

Orden (índice 0–21): `rumi`, `rumion`, `brasa`, `brason`, `brasario`, `marea`,
`mareon`, `mareasol`, `brota`, `broton`, `arboreo`, `terra`, `terraton`, `brisa`,
`vendaval`, `tempestad`, `zumbi`, `enjambre`, `aguijon`, `voltin`, `voltazo`,
`voltan`.

## Integración

1. Copia los `.bmp` + `.json` a `farm-gba/graphics/`.
2. Copia `creature_assets.h` a `farm-gba/include/`.
3. En `src/creature.cpp`, incluye el header:

```cpp
#include "creature_assets.h"
```

4. Cambia el constructor para crear el sprite según la especie:

```cpp
creature::creature(int species_index, int x, int y, const bn::camera_ptr& camera) :
    _species_index(species_index),
    _sprite(farm::create_creature_sprite(species_index, x - 256, y - 256)),
    _x(x),
    _y(y),
    // ...
{
    _sprite.set_camera(camera);
    _sprite.set_z_order(1);
}
```

5. Implementa `set_species` con el cambio de tiles:

```cpp
void creature::set_species(int species_index)
{
    _species_index = species_index;
    farm::set_creature_tiles(_sprite, species_index);
}
```

`creature_assets.h` incluye los 22 headers `bn_sprite_items_<id>.h`; Butano los
genera a partir de los BMP/JSON copiados a `graphics/`.

## Nota

Los nombres de los assets deben coincidir con los ids (`rumi`, `rumion`, …). Si
cambias un nombre de fichero, actualiza también el `switch` del header.
