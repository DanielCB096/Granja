# Personajes, animación y retratos

14 personajes en formato Butano/GBA, a juego con `player.bmp` de `farm-gba`.

## Ficheros

| Ruta | Contenido | Formato |
|---|---|---|
| `<id>.bmp/.json/.png` | Sprite estático, 4 direcciones | 64×16 (4 frames de 16×16) |
| `walk/<id>.bmp/.json/.png` | Animación de caminar | 128×16 (8 frames de 16×16) |
| `retratos/<id>.bmp/.json/.png` | Retrato para diálogos | 32×32 |

- BMP indexado, paleta de 16 colores, **magenta `#FF00FF` en índice 0**.
- JSON: `width`/`height` = 16 (sprites) o 32 (retratos).
- Sin animación de caminar en el sprite estático: úsalo cuando el personaje esté quieto.

## Direcciones y frames

- Estático: **0 abajo · 1 arriba · 2 izquierda · 3 derecha**.
- Caminar: `frame = dirección * 2 + paso`, con paso 0/1.
  Orden: `down0, down1, up0, up1, left0, left1, right0, right1`.
- Retratos: un único frame frontal por personaje.

## Personajes

| id | Nombre | Rasgos |
|---|---|---|
| `granjero` | Granjero | Sombrero de paja, camisa verde, pañuelo |
| `granjera` | Granjera | Sombrero de paja, vestido rosa, delantal, pelo largo |
| `tendero` | Tendero | Pelo castaño, camisa roja, delantal |
| `herrera` | Herrera | Pañuelo rojo, delantal de cuero |
| `alcalde` | Alcalde | Sombrero de copa, traje, bigote, pajarita |
| `anciana` | Anciana | Pelo gris, chal morado, bastón |
| `nina` | Niña | Coletas rubias, vestido rosa |
| `nino` | Niño | Gorra roja, camisa amarilla, pantalón azul |
| `medica` | Médica | Bata blanca, cruz roja |
| `pescador` | Pescador | Sombrero azul, chaleco, barba |
| `panadero` | Panadero | Gorro de cocinero, delantal, bigote |
| `maestro` | Maestro | Gafas, traje azul, corbata |
| `guardia` | Guardia | Casco, uniforme azul, placa |
| `posadera` | Posadera | Pelo rojo, vestido verde, delantal |

## Previsualizaciones

- `../_preview_personajes.png` — los 14, 4 direcciones.
- `../_preview_caminar.png` — los 14 con los 8 frames de caminar.
- `../_preview_retratos.png` — los 14 retratos 32×32.

## Integración en farm-gba

1. Copia los `.bmp` + `.json` estáticos y de `walk/` a `farm-gba/graphics/`.
2. Quieto: muestra el frame `dirección` del sprite estático.
3. Moviéndose: alterna `dirección*2` y `dirección*2+1` del sprite de `walk/`.
4. Diálogos: usa `retratos/<id>` como sprite 32×32 junto a la caja de texto.

## Regenerar

- `../generar_personajes.py` — sprites estáticos y animación.
- `../generar_retratos.py` — retratos 32×32.
