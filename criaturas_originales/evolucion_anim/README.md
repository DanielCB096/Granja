# Animación de evolución

14 secuencias de evolución (8 base → etapa 2 y 6 etapa 2 → etapa 3) como
referencia visual y especificación para implementarla en el juego.

## Secuencia

Cada GIF usa 8 frames con esta secuencia:

| Frame | Contenido | ms |
|---|---|---:|
| 0 | Forma base | 140 |
| 1 | Base con flash blanco 60 % | 130 |
| 2 | Silueta blanca de la base | 100 |
| 3 | Pantalla blanca | 90 |
| 4 | Silueta blanca de la evolución | 110 |
| 5 | Evolución con flash 60 % | 100 |
| 6 | Evolución | 160 |
| 7 | Evolución + destellos | 320 |

## Ficheros

- `<from>_to_<to>.gif` — animación lista para ver/compartir (14 en total).
- `<from>_to_<to>_frames.png` — tira de 256×32 con los 8 frames.
- `evolucion_anim.json` — pares, duración de frames, orden y color de flash.
- `_preview_animacion.png` — ejemplo Voltín → Voltazo.

## Integración en Butano

Los GIF son **previews**; en GBA conviene hacer el efecto con paletas y sprites:

1. Bloquear la entrada y mostrar la criatura base.
2. Hacer un **fade de la paleta a blanco** durante ~0,5 s.
3. Sacudir la cámara ±1 px mientras dura el flash.
4. En el pico de blanco, cambiar los tiles por los de la evolución.
5. Volver desde blanco a la paleta nueva.
6. Reproducir el sonido de evolución y lanzar 3–4 destellos.
7. Actualizar la especie, el tipo y el oficio en los datos.

La especificación (`evolucion_anim.json`) sirve para ajustar tiempos sin tocar
los sprites.

## Regenerar

`../generar_animacion_evolucion.py` (Pillow). Cambia `PAIRS` o los tiempos para
crear otras secuencias.

## Licencia

Diseños originales para este proyecto; sin elementos de Pokémon/Nintendo.
