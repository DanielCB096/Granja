# Arte de minería y oficios

Paquete de arte para el oficio de minería, listo para que PF-019 (Mina de
minerales) lo conecte sin generar nada. Misma paleta, tamaños y formato Butano
que el resto del proyecto.

**Regenerar:** `python generar_mineria.py`
**Vista del paquete:** `_preview_mineria.png`. **Todo el arte:** `_hoja_arte.png`.

## Contenido

### Minerales — 16×16 (`iconos/producto/`)

| Archivo | Uso sugerido | id de inventario |
|---|---|---|
| `mineral_cobre.bmp` | mena de cobre | `mineral_cobre` |
| `mineral_hierro.bmp` | mena de hierro | `mineral_hierro` |
| `mineral_oro.bmp` | mena de oro | `mineral_oro` |
| `piedra.bmp` | piedra común, relleno de vetas | `piedra` |

### Vetas — 32×32 (`props/`)

`veta_cobre`, `veta_hierro`, `veta_oro`. Misma silueta que `roca`, con la mena
visible para que se distingan a simple vista desde lejos.

### Puestos de oficio — 32×32 (`props/`)

| Archivo | Qué representa |
|---|---|
| `boca_mina.bmp` | entrada al yacimiento, con marco de madera |
| `yunque.bmp` | puesto de herrería |
| `horno_fundicion.bmp` | fundición de mena, con fuego encendido |

### Herramienta — 16×16 (`herramientas/`)

`martillo.bmp`, para herrería o construcción. El `pico` ya existía.

### Personaje

`personajes/minero.png` y `personajes/walk/minero.png` (64×16 y 128×16), con
casco, barba y ropa de cuero. **No está dado de alta como NPC**: falta su
entrada en `dialogos.json`, su posición en `NPC_LAYOUT` y su rutina, que son
trabajo de juego, no de arte.

## Cómo conectarlo

1. Copiar los `.bmp` y `.json` junto a los demás recursos.
2. Añadir los minerales al inventario y a la tienda como productos, no como
   cultivos: no crecen ni tienen semilla.
3. Usar las vetas como obstáculos interactivos con la herramienta `pico`, con
   un contador de usos por veta.
4. Si se añade el minero como NPC, comprobar `juego/assets.test.js`: valida que
   exista el sprite de cada vecino del mapa.

## Convenciones respetadas

- BMP indexado, 15 colores máximo + magenta `#FF00FF` en índice 0.
- JSON Butano: `{"type":"sprite","width":N,"height":N}`.
- PNG de previsualización con alfa.
- Nombres en minúsculas y sin acentos, como el resto de los recursos.
