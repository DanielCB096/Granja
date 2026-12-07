# Criaturas originales — una por tipo

Colección de **8 criaturas originales** (sin IP de Pokémon), creadas con la
`diseno/guia_estilo.md`. Cada tipo del juego tiene su criatura.

## Roster

| id | Nombre | Tipo | Oficio | Rasgo principal |
|---|---|---|---|---|
| `rumi` | Rumi | Normal | none | orejas redondas, bandas |
| `brasa` | Brasa / Ember | Fuego | cook | cola de llama, penacho |
| `marea` | Marea / Tide | Agua | waterer | aletas y cola ondulada |
| `brota` | Brota / Sprout | Planta | farmer | brote de hojas, manchas |
| `terra` | Terra | Tierra | builder | placas rocosas, hocico |
| `brisa` | Brisa / Breeze | Volador | none | alas y plumas, pico |
| `zumbi` | Zumbi / Buzz | Bicho | farmer | antenas, caparazón segmentado |
| `voltin` | Voltín / Voltin | Eléctrico | electrician | rombos azules, cola de enchufe |

Voltín vive en `../criatura_original/`; el resto en esta carpeta.
La preview conjunta es `_preview.png` y el catálogo máquina `catalogo.json`.

## Ficheros

- `<id>.bmp` + `<id>.json` + `<id>.png` — 32×32.
- `<id>_idle.bmp` + `.json` + `.png` — 64×32 (base + parpadeo).
- `catalogo.json` — id, nombre ES/EN, tipo, oficio, rutas y paleta.
- `_preview.png` — las 8 en orden.

Formato: BMP indexado, 15 colores + magenta `#FF00FF` en índice 0,
JSON Butano `width`/`height` = 32.

## Evoluciones

Cada criatura tiene una evolución en `evoluciones/`:

| Base | Evolución | Tipo | Oficio | Condición |
|---|---|---|---|---|
| Rumi | Rumión / Rumion | Normal | none | 4 días |
| Brasa | Brasón / Blaze | Fuego | cook | 5 días |
| Marea | Mareón / Tideon | Agua | waterer | 5 días |
| Brota | Brotón / Bloom | Planta | farmer | 6 días |
| Terra | Terratón / Boulder | Tierra | builder | 7 días |
| Brisa | Vendaval / Gale | Volador | none | 6 días |
| Zumbi | Enjambre / Swarm | Bicho | farmer | 7 días |
| Voltín | Voltazo / Boltz | Eléctrico | electrician | 8 días |

Seis líneas tienen tercera etapa: **Brasario**, **Mareasol**, **Arbóreo**,
**Voltán**, **Tempestad** y **Aguijón** (11–12 días). Preview de líneas completas:
`evoluciones/_preview_lineas.png`.

- Catálogo: `evoluciones.json` (incluye campo `inspiration`).
- Animación de evolución: `evolucion_anim/` (GIF + frames + especificación).
- Cabecera con las 20 formas: `species_originales.h`.
- Inspiración y cues: `inspiracion_pokemon.md`.
- Copia del arte anterior a la revisión: `evoluciones/_v1/`.
- Pack de integración hoja única: `creatures_22/`.
- Pack de integración sprites separados: `creatures_items/`.
- Snippet de evolución: `evolucion_juego/`.

## Integración en farm-gba

El juego usa una hoja `creatures.bmp` de 128×32 con **una paleta compartida** para
4 especies. Estas criaturas tienen paletas propias, así que hay dos caminos:

1. **Recomendado:** cargar cada criatura como `bn::sprite_item` independiente y
   ampliar `species_table` con su tipo y oficio.
2. **Hoja única:** crear una hoja de 256×32 (8 frames de 32×32) con una paleta
   común de 15 colores; se pierde algo de color, pero encaja con el código actual
   de `creatures`.

### Cabecera `species_originales.h`

Incluye las **22 formas** con id, nombre, tipo, oficio, `sprite_index`,
`evolves_to`, `evolve_days` y `stage`.

1. Copia `species_originales.h` a `farm-gba/include/`.
2. Añade los sprite items en el orden de `sprite_index` (0–19).
3. Reemplaza o amplía `species_table` y ajusta `species_count`.
4. Para evolucionar: si `evolves_to >= 0`, al cumplir `evolve_days` cambia a esa
   especie y actualiza tipo/oficio.

No he modificado `farm-gba`; los assets están listos para copiar.

## Licencia

Diseños originales para este proyecto; puedes usarlos y modificarlos libremente.
No contienen elementos de Pokémon/Nintendo.

## Regenerar

- `../generar_criaturas_originales.py` — las 7 criaturas nuevas.
- `../generar_voltin.py` — Voltín.
- `../generar_guia.py` — tipos, hoja visual y plantilla.
