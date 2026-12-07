# Guía de diseño — Criaturas GBA

Convenciones para que todas las criaturas del juego compartan estilo, lectura y
paleta. Fuente de datos: `tipos.json`. Plantilla: `plantilla_32x32.png`.
Referencia visual: `_preview_tipos.png`.

## 1. Formato canónico

| Regla | Valor |
|---|---|
| Lienzo | **32×32 px** |
| Paleta | **máximo 15 colores + magenta** |
| Transparencia | magenta `#FF00FF` en **índice 0** |
| Contorno | **1 px**, más oscuro que la base |
| Antialiasing | prohibido; píxeles duros |
| Ficheros | `.bmp` indexado + `.json` + `.png` |
| JSON Butano | `{"type":"sprite","width":32,"height":32}` |
| Hoja de 4 especies | 128×32 (4 frames de 32×32) |
| Reposo/parpadeo | 64×32 (2 frames de 32×32) |

## 2. Anatomía y proporciones

| Zona | Regla |
|---|---|
| Cabeza | 12–16 px de ancho, centrada en x≈16, y≈5–20 |
| Cuerpo | 12–16 px, y≈16–30; cabeza grande, cuerpo pequeño (chibi) |
| Ojos | **3×4 px**, oscuros, con 1–2 px de brillo blanco |
| Separación de ojos | 6–8 px |
| Patas | 3–5 px de ancho, apoyadas en **y28–31** |
| Cola | a la **derecha**, 4–8 px, visible fuera de la silueta |
| Orejas | arriba, 4–8 px; son la pista de tipo más rápida |
| Silueta | debe reconocerse a 1× sin color |

## 3. Roles de color

| Rol | Uso |
|---|---|
| `base` | color dominante del tipo |
| `light` | luces, vientre, zonas elevadas |
| `dark` | sombra, pliegues, parte inferior |
| `accent` | patrones, mejillas, puntas, cola |
| `belly` | vientre/plastrón (si aplica) |
| `pattern` | manchas, bandas, placas |
| `eye` | casi negro, con brillo blanco |
| `outline` | `#2A2A32` o base muy oscurecida |

Contraste: el acento debe distinguirse de la base a simple vista. La base y la
sombra deben diferir al menos un 25 % de luminosidad.

## 4. Tipos y convenciones

| Tipo | Base | Luz | Sombra | Acento | Motivo | Oficio | Pista |
|---|---|---|---|---|---|---|---|
| Normal | `#A8A878` | `#D0CDA0` | `#6E6E50` | `#F8F8F8` | bandas/puntos | none | orejas redondas, cola simple |
| Fuego | `#F08030` | `#FFBE5A` | `#B4461E` | `#FADC50` | llama | cook | cola de llama, vientre cálido |
| Agua | `#6890F0` | `#A0C8FF` | `#3C5AB4` | `#98D8D8` | ola/gota | waterer | aletas, cola fluida |
| Eléctrico | `#F8B010` | `#FFE15A` | `#C87814` | `#3C6EC8` | rayo/enchufe | electrician | orejas cortas, cola de enchufe |
| Planta | `#78C850` | `#B0E88C` | `#4A9632` | `#F8D030` | hoja/bulbo | farmer | hoja o bulbo, manchas |
| Tierra | `#B8A038` | `#DCC86E` | `#786828` | `#A0522D` | grietas/placas | builder | cuerpo robusto, placas |
| Volador | `#98D8D8` | `#D2F5F5` | `#5AA0AA` | `#F8F8F8` | pluma/viento | none | alas, cuerpo ligero |
| Bicho | `#D8E030` | `#F5FA8C` | `#96A01E` | `#A07030` | segmentos | farmer | antenas, caparazón |

Los colores base coinciden con las insignias de tipo del juego (`type_badges.bmp`).

### Variantes de cuerpo

Se permite cambiar la base (por ejemplo, un eléctrico turquesa) **si se mantienen**
el acento, el motivo y el oficio del tipo. Así se evitan copias y se gana variedad.
Ejemplo: **Voltín** es eléctrico con cuerpo turquesa, rombos azules y cola de
enchufe; su acento azul y su oficio (electrician) siguen leyéndose como eléctrico.

## 5. Patrones: reglas

- Máximo **2 patrones** por criatura.
- Colocaciones válidas: mejillas, lomo, cola, orejas, vientre, frente.
- Nunca cubrir ojos, boca, contorno ni la transparencia.
- Un patrón debe ser **sólido y repetible** (rombo, banda, mancha, placa).
- El patrón usa `accent` o `pattern`; no introduzcas un color nuevo por patrón.
- Si el patrón es el rasgo de tipo, hazlo grande y legible (4–8 px).

## 6. Oficios

| Oficio | Tipos sugeridos | Uso |
|---|---|---|
| electrician | eléctrico | energía, molino, bombillas |
| farmer | planta, bicho | parcelas, polinización |
| waterer | agua | riego, pozos |
| cook | fuego | panadería, cocina |
| builder | tierra | obras, reparaciones |
| none | normal, volador | paseo, recados |

El oficio no cambia la paleta, pero sí el **contexto** de la criatura (HUD,
diálogos, tareas). Un mismo tipo puede tener varios oficios.

## 7. Nombres y ficheros

- `id`: minúsculas ASCII, sin acentos (`voltin`, `brasa`, `marea`).
- Nombre visible: ES/EN en `tipos.json` o en el catálogo de criaturas.
- `<id>.bmp`, `<id>.json`, `<id>.png`.
- Reposo: `<id>_idle.bmp` (64×32).
- Hoja de especies: `creatures_<set>.bmp` (128×32).
- No reutilices ids de Pokémon existentes.

## 8. Animación

- **Reposo**: frame 0 base, frame 1 parpadeo (ojos cerrados).
- **Caminar opcional**: 128×32 con `frame = dirección*2 + paso` (si el motor lo
  soporta). El juego actual usa **un frame por especie** y solo voltea el sprite.
- El parpadeo cubre el ojo con el color de la cara y dibuja una línea oscura.

## 8.1 Evoluciones

- Conserva **tipo y oficio** salvo que el cambio esté justificado en los datos.
- La evolución debe ocupar **más volumen** (20–30 %) y añadir **1–2 rasgos nuevos**:
  melena, cresta, flores, placas, alas, aguijón, batería…
- Mantén la familia de color; añade como máximo un tono oscuro o un acento nuevo.
- Sigue siendo **32×32**; no cambies el formato.
- Registra la línea en `criaturas_originales/evoluciones.json`:
  `from`, `to`, `stage`, `condition`, `sprite`, `idle`.
- Condición sugerida: días de juego, tareas, objeto o nivel (el juego actual no
  tiene niveles).

## 9. Checklist para una criatura nueva

- [ ] 32×32, fondo magenta en índice 0, ≤16 colores.
- [ ] Base/luz/sombra/acento del tipo o variante justificada.
- [ ] Contorno 1 px, ojos 3×4 con brillo, patas y28–31.
- [ ] Cola a la derecha y visible; orejas claras.
- [ ] Máx. 2 patrones, sin tapar cara ni contorno.
- [ ] Silueta legible a 1×; tipo y oficio reconocibles.
- [ ] `.bmp` + `.json` + `.png`, preview y nombre original.
- [ ] Sin copiar silueta, paleta ni marca de Pokémon.

## 10. Plantilla de prompt para IA

```text
Crea una criatura original tipo {tipo} para un juego GBA:
- Lienzo 32x32, pixel art, sin antialiasing, fondo magenta #FF00FF.
- Paleta: base {base}, luz {light}, sombra {dark}, acento {accent},
  contorno #2A2A32.
- Cabeza 12-16 px, ojos 3x4 con brillo, patas en y28-31, cola a la derecha.
- Motivo {motivo} en {colocacion}. Orejas/cola: {pista}.
- Oficio: {oficio}. Estilo chibi, contorno 1px, 8-12 colores.
- No copies siluetas, paletas ni marcas de Pokemon existentes.
```

## 11. Aviso legal

Las criaturas originales de este sistema (por ejemplo, Voltín) son diseños propios
y puedes usarlos libremente. Los Pokémon y sus derivados son propiedad de
Nintendo/Game Freak; no los incluyas en una versión pública/comercial.

## 12. Roster de ejemplo

Las 8 criaturas originales (una por tipo) están en
`../criaturas_originales/catalogo.json`, con sus paletas, oficios y rutas.

## 13. Cómo ampliar el sistema

1. Añade el tipo a `TYPES` en `generar_guia.py` (id, colores, motivo, oficio).
2. Ejecuta `python generar_guia.py` para regenerar `tipos.json`, la hoja visual y
   la plantilla.
3. Si el juego debe reconocerlo, añade el valor al `enum element` de
   `game_types.h`, su insignia en `type_badges.bmp` y su fila en `species_table`.
