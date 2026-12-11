# Poke Farm — Original Assets & Design System

Colección de **arte y herramientas originales** para un juego de granja con
criaturas, más el sistema de diseño, catálogos y snippets de integración.

> Este repositorio **no contiene sprites de Pokémon** ni descargas de terceros.
> Solo incluye diseños originales y código/documentación propios.

## Contenido

### Cultivos e inventario
- `cultivos/` — 14 cultivos × 4 etapas (brote, joven, maduro, cosecha).
  Hojas de 128×32 (4 frames de 32×32) + `etapas/` con cada frame suelto.
- `iconos/producto/` - 18 iconos de producto (16×16): los 14 cultivos y los minerales de cobre, hierro, oro y piedra.
- `iconos/semilla/` — 14 sobres de semilla (16×16).
- `props/` - 15 props (32×32): árbol, pozo, espantapájaros, vetas de mineral, boca de mina, yunque y horno de fundición.
- `herramientas/` — 12 iconos de herramientas/UI (16×16).

### Personajes
- `personajes/` - 16 aldeanos (64×16, 4 direcciones), incluidos Lira y el minero.
- `personajes/walk/` — animación de caminar (128×16, 8 frames).
- `personajes/retratos/` — retratos para diálogos (32×32).

### Criaturas originales
- `criatura_original/` — Voltín, la criatura eléctrica original.
- `criaturas_originales/` — 8 criaturas base + 14 evoluciones (22 formas).
  - `evoluciones/` — etapas 2 y 3, con idle.
  - `evolucion_anim/` — 14 animaciones GIF + frames + especificación.
  - `evolucion_juego/` — snippet C++ para integrar la evolución.
  - `creatures_22/` — hoja única 704×32 con las 22 formas.
  - `creatures_items/` — 22 sprite_items separados + `creature_assets.h`.
  - `catalogo.json` — tipos, oficios, paletas y rutas.
  - `inspiracion_pokemon.md` — notas de inspiración conceptual (sin assets).

### Diseño y datos
- `diseno/` — guía de estilo, `tipos.json`, plantilla 32×32 y hoja visual.
- `catalogo.json` / `catalogo.h` — catálogo de cultivos, precios y tiempos.
- `dialogos.json` / `dialogos.h` — diálogos ES/EN de los 14 NPCs.
- `CATALOGO.md` / `DIALOGOS.md` — documentación legible.
- `generar_*.py` — generadores de arte, catálogos y guías.

### Prototipo jugable 2D
- `juego/` — aventura agrícola web con movimiento, NPC, cultivos, tienda y guardado local.
- Consulta `juego/README.md` para ejecutarlo y probar la lógica.

## Formatos

- BMP indexado, **15 colores + magenta `#FF00FF` en índice 0**.
- JSON Butano: `{"type":"sprite","width":...,"height":...}`.
- PNG de previsualización.
- Tamaños: 32×32 (cultivos/criaturas), 16×16 (iconos/herramientas),
  64×16 (personajes), 128×16 (caminar), 32×32 (retratos).

## Regenerar

Requiere **Python 3 + Pillow**.

```powershell
python generar_cultivos.py
python generar_iconos.py
python generar_personajes.py
python generar_retratos.py
python generar_criaturas_originales.py
python generar_voltin.py
python generar_evoluciones.py
python generar_evoluciones_finales.py
python generar_evoluciones_extra2.py
python generar_catalogo.py
python generar_dialogos.py
python generar_mineria.py
python generar_hoja_arte.py
python generar_guia.py
```

## Qué NO incluye (a propósito)

- Sprites de Pokémon (Pikachu, Bulbasaur, Squirtle, Charmander) creados como
  fan art de prueba.
- El repositorio `PokeAPI/sprites` ni sus imágenes.
- Los repos de terceros descargados (`pokeemerald`, `Pokémon Showdown`,
  `Tuxemon`, etc.).
- El proyecto `farm-gba` de otro agente.

Enlaces a los originales:
- https://github.com/PokeAPI/sprites
- https://github.com/pret/pokeemerald
- https://github.com/smogon/pokemon-showdown
- https://github.com/Tuxemon/Tuxemon

## Licencias

- **Arte original:** CC BY 4.0 — ver `LICENSE-ART`.
- **Código y scripts:** MIT — ver `LICENSE-CODE`.
- Los nombres y marcas de terceros pertenecen a sus dueños. Este proyecto no
  está afiliado a Nintendo, Game Freak ni The Pokémon Company.

## Autor

Daniel Bernal — 2026.
