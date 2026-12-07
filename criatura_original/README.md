# Voltín — criatura original

Criatura **original** (sin IP de Pokémon) para el juego de granja, creada como
ejemplo práctico de la guía de diseño.

## Identidad

| Campo | Valor |
|---|---|
| Nombre | **Voltín** / Voltin |
| Tipo | Eléctrico |
| Oficio | Electricista |
| Cuerpo | Turquesa (variante del tipo) |
| Acentos | Rombos azules, orejas naranjas, cola de enchufe |
| Motivo | Rayo/enchufe (2 patrones: rombos + enchufe) |

## Ficheros

| Fichero | Contenido | Formato |
|---|---|---|
| `voltin.bmp/.json/.png` | Frame único | 32×32 |
| `voltin_idle.bmp/.json/.png` | Base + parpadeo | 64×32 |
| `_preview.png` | Vista ampliada | — |

- BMP indexado, 15 colores + magenta `#FF00FF` en índice 0.
- JSON Butano: `width`/`height` = 32.

## Por qué cumple la guía

- **Tipo eléctrico**: acento azul y motivo de enchufe/rayo, oficio electricista.
- **Variante de cuerpo**: turquesa en vez del ámbar clásico para evitar parecerse
  a Pikachu; mantiene acento, motivo y oficio del tipo.
- **Anatomía**: cabeza grande, ojos 3×4 con brillo, patas en y28–31, cola a la
  derecha, contorno de 1 px.
- **Patrones**: 2 (rombos en mejillas + enchufe), sin tapar ojos ni boca.
- **Nombre original**: Voltín (no usa nombres ni marcas de Pokémon).

## Integración

- Puede añadirse como **quinta especie** al juego: crear una hoja de 160×32
  (5 frames de 32×32), ampliar `species_table` en `game_types.h` y su insignia
  de tipo si se desea.
- También sirve como criatura decorativa/NPC sin tocar el sistema de especies.

## Licencia

Diseño original para este proyecto; puedes usarlo y modificarlo libremente.
No contiene elementos de Pokémon/Nintendo.
