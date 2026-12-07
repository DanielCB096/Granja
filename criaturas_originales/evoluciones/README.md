# Evoluciones — 8 líneas

> Inspiración **conceptual** en las contrapartes Pokémon (alas, cañones, flor,
> cola larga, púas, cresta, corona), con arte, nombres y paletas originales.
> Detalle en `../inspiracion_pokemon.md`. Versiones anteriores en `_v1/`.

Una evolución por criatura original. Mismo formato y estilo que las bases:
32×32, 15 colores + magenta, contorno 1 px.

## Líneas

| Base | Evolución | Tipo | Oficio | Condición sugerida |
|---|---|---|---|---|
| Rumi | **Rumión / Rumion** | Normal | none | 4 días |
| Brasa | **Brasón / Blaze** | Fuego | cook | 5 días |
| Marea | **Mareón / Tideon** | Agua | waterer | 5 días |
| Brota | **Brotón / Bloom** | Planta | farmer | 6 días |
| Terra | **Terratón / Boulder** | Tierra | builder | 7 días |
| Brisa | **Vendaval / Gale** | Volador | none | 6 días |
| Zumbi | **Enjambre / Swarm** | Bicho | farmer | 7 días |
| Voltín | **Voltazo / Boltz** | Eléctrico | electrician | 8 días |

Las condiciones son sugerencias en **días de juego**; se pueden cambiar por nivel,
número de tareas o un objeto sin tocar el arte.

## Terceras etapas

Seis líneas tienen una forma final:

| Etapa 2 | Etapa 3 | Tipo | Oficio | Condición |
|---|---|---|---|---|
| Brasón | **Brasario / Inferno** | Fuego | cook | 11 días |
| Mareón | **Mareasol / Tsunami** | Agua | waterer | 11 días |
| Brotón | **Arbóreo / Forest** | Planta | farmer | 12 días |
| Voltazo | **Voltán / Storm** | Eléctrico | electrician | 12 días |
| Vendaval | **Tempestad / Tempest** | Volador | none | 11 días |
| Enjambre | **Aguijón / Sting** | Bicho | farmer | 12 días |

Preview de las líneas completas: `_preview_lineas.png`.
Rumi y Terra se quedan en 2 etapas.

## Ficheros

- `<id>.bmp/.json/.png` — evolución 32×32.
- `<id>_idle.bmp/.json/.png` — 64×32 (base + parpadeo).
- `../evoluciones.json` — catálogo `from → to`, tipo, oficio, condición y rutas.
- `_preview_evoluciones.png` — las 8 líneas (base + evolución).

## Integración

- Son sprites independientes, como las bases; cárgalos con su propio
  `bn::sprite_item` o intégralos en una hoja compartida.
- La evolución conserva tipo y oficio; si quieres cambiar el oficio al evolucionar,
  hazlo en los datos (`job`) y en el código.
- El juego actual no tiene niveles; usa `condition.kind = "days"` o el criterio
  que prefieras.

## Licencia

Diseños originales para este proyecto; puedes usarlos y modificarlos libremente.
No contienen elementos de Pokémon/Nintendo.

## Regenerar

`../generar_evoluciones.py`.
