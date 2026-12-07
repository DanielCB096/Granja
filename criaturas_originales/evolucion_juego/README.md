# Evolución en el juego — integración

Snippet listo para `farm-gba`, usando la API real de Butano:
`bn::blending` (fade a blanco), `bn::camera_ptr` (sacudida) y
`sprite::set_tiles` (cambio de forma). No he modificado `farm-gba`; aplica estos
parches en tu copia.

## Ficheros

- `evolucion.h` — lógica y animación de evolución.
- `species_table_22.h` — tabla de las 22 formas compatible con `farm::species_info`.

Copia `evolucion.h` y `species_originales.h` a `farm-gba/include/` y añade
`#include "evolucion.h"` en `main.cpp`.

## 1. Añadir `set_species` a `creature`

En `include/creature.h`, dentro de `public:`:

```cpp
void set_species(int species_index);
```

En `src/creature.cpp`:

```cpp
void creature::set_species(int species_index)
{
    _species_index = species_index;
    _sprite.set_tiles(bn::sprite_items::creatures.tiles_item(), species_index);
}
```

Si usas sprites separados por especie (mejor para conservar paletas), sustituye
`creatures` por un `switch` que cargue el `sprite_item` de cada forma.

## 2. Guardar especie y días por criatura

En `save_data` (`src/main.cpp`), sustituye:

```cpp
unsigned char padding2[4];
```

por:

```cpp
unsigned char creature_species[farm_map::creature_count];
unsigned char creature_days[farm_map::creature_count];
```

Sube la versión de guardado:

```cpp
constexpr unsigned short save_version = 7;
```

Si prefieres no invalidar partidas antiguas, añade una migración de la versión 6
que rellene `creature_species` con la especie del mapa y `creature_days` a 0.

En `default_save()` inicializa la especie:

```cpp
for(int index = 0; index < farm_map::creature_count; ++index)
{
    save.creature_species[index] = farm_map::creatures[index].species;
    save.creature_days[index] = 0;
}
```

En `valid_save()`, rechaza especies fuera de rango:

```cpp
for(int index = 0; index < farm_map::creature_count; ++index)
{
    if(save.creature_species[index] >= farm::original::species_count)
    {
        return false;
    }
}
```

## 3. Aplicar la especie guardada al cargar

Justo después de crear cada criatura:

```cpp
creatures.push_back(farm::creature(farm_map::creatures[index].species, spawn_x, spawn_y, camera));

unsigned char saved_species = save.creature_species[index];
if(saved_species < farm::original::species_count)
{
    creatures[index].set_species(saved_species);
}
```

## 4. Guardar la especie actual

En el `save_game` lambda, dentro del bucle de criaturas:

```cpp
for(int index = 0; index < farm_map::creature_count; ++index)
{
    int house = creatures[index].house_index();
    save.house_index[index] = (house < 0) ? 255 : static_cast<unsigned char>(house);
    save.creature_species[index] =
            static_cast<unsigned char>(creatures[index].species_index());
}
```

## 5. Envejecer y evolucionar al dormir

En `perform_sleep`, después de `++day;`:

```cpp
for(int index = 0; index < farm_map::creature_count; ++index)
{
    if(save.creature_days[index] < 255)
    {
        ++save.creature_days[index];
    }
}
```

Al final del reporte de trabajos, antes de abrir la UI de reporte:

```cpp
farm::evolution_event evolved =
        farm::try_evolve(creatures, save.creature_days, camera);

if(evolved.creature_index >= 0)
{
    add_report_line("A creature evolved!");
    hud_dirty = true;
}
```

`try_evolve` bloquea el juego durante el flash (usa `bn::core::update()`), así que
llámalo cuando no haya otra transición de UI activa. Si prefieres un mensaje
aparte, usa `show_dialogue("Evolution!", "A creature evolved!");` después.

## 6. Tabla de especies y assets

`species_table` debe tener las **22 formas** en el mismo orden que
`original::species` y que la hoja de sprites (índices 0–21). Puedes copiar las
filas de `species_table_22.h` en `game_types.h` o cambiar las referencias.

Para los assets hay dos packs ya generados:

1. **`../creatures_22/`** — hoja única de 704×32 con 22 frames y paleta
   compartida. Copia `creatures_22.bmp/.json` como `graphics/creatures.bmp/.json`.
   Es lo más parecido al código actual; algunos colores se aproximan.
2. **`../creatures_items/`** — 22 `sprite_item` independientes con su paleta
   original y `creature_assets.h` con `create_creature_sprite` y
   `set_creature_tiles`. Conserva el color; requiere cambiar el constructor de
   `creature` y usar `set_creature_tiles` en `set_species`.

Recomendado: opción 2 si quieres fidelidad de color; opción 1 si quieres tocar
menos código.

## 7. Lógica de trabajos

`perform_sleep` actual compara `species == 0..3` (Pikachu, Bulbasaur, Squirtle,
Charmander). Al pasar a las 22 formas originales, cambia esa lógica por
**tipo/oficio** (por ejemplo, `farm::original::species[species].default_job`) para
que las criaturas nuevas también generen reportes de trabajo.

## 8. Ajustes

- `play_evolution` hace fade a blanco, sacudida de ±1 px, cambio de tiles y fade
  de vuelta. Para añadir destellos, lanza 3–4 sprites de chispa en el pico.
- `can_evolve` usa `evolve_days` del catálogo; puedes cambiarlo por nivel, tareas
  u objeto.
- Una evolución por sueño; si quieres varias, llama a `try_evolve` en bucle.
- El contador `creature_days` se reinicia a 0 al evolucionar.
