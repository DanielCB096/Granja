# Expansión del mapa — especificación técnica

Complementa `docs/EXPANSION_MAPA.md` (plan funcional, PF-188…PF-193). No cambia código.

Hecho base en `juego/game.js`: no hay mapa continuo. Cada zona es una pantalla
propia de `WORLD = {width:768, height:448, tile:32}` (línea 33). Todas las
coordenadas de abajo son `(x,y,w,h)` dentro de esa pantalla, salvo salidas
(`x,y`) y llegadas (`x,y`), que siguen el patrón actual.

Zonas nuevas propuestas (ids cortos, en `LOCATION_NAMES`):

| id | Nombre | Tipo |
|---|---|---|
| `sheep-hills` | Colinas del Rebaño | nueva (PF-188) |
| `meadow-wetland` | Humedal del Remanso | nueva tras el Remanso (PF-189) |
| `market-quarter` | Barrio del Mercado | nueva (PF-190) |
| `deep-forest` | Bosque Profundo | nueva (PF-191) |
| `lookout` | Mirador ampliado | existente, sin id nuevo (PF-192) |
| `meadow-riverbank` | Remanso | existente, sin id nuevo (PF-189) |

## 1. Constantes y funciones exactas a tocar

Por cada zona nueva hay que tocar **todos** estos puntos; olvidar uno deja la
zona medio invisible (ver §6).

| Punto (línea aprox.) | Cambio |
|---|---|
| `LOCATION_NAMES` (62) | Añadir los 4 ids. Sin esto, `normalizeState` manda al jugador a `farm`. |
| `EXPLORATION_NOTES` (92) | Añadir nota por zona. Sin esto, `recordLocationVisit` devuelve `invalid-location` y `normalizeState` descarta la zona de `exploredLocations`. |
| `POSTCARD_DEFINITIONS` (103, opcional) | Una postal por zona si se quiere en el álbum. |
| `MAP_CONNECTIONS` (1370) | Pareja ida/vuelta: dónde aparece el jugador en destino. Lo usa `travelToLocation`. |
| `MAP_EXITS` (1404) | Pareja ida/vuelta: letrero (`x,y,label`) en origen. Lo usan `drawMapExits`, la interacción (<40 px), el mapa de bolsillo, el acompañante y la flora. Las zonas de interior (`house`, `greenhouse`, `grandma-house`) **no** están aquí por diseño; las nuevas son exterior, deben estar. |
| `HOMEWARD_LIGHT_DESTINATIONS` (1548) | Entrada por zona: `{...MAP_EXITS[z].find(e => e.destination === destinoDeVuelta), range:40}`. Si `find` no encuentra la salida, la ayuda nocturna queda con `x/y` indefinidos. |
| `LOCATION_BLOCKERS` (13426) | Entrada por zona, aunque sea `[]`. Ojo: `collidesAt` (23275) hace `LOCATION_BLOCKERS[state.location] \|\| BLOCKERS`, y `BLOCKERS = FARM_STATIC_BLOCKERS` (14800). Sin entrada, una zona nueva hereda los bloqueos de la granja en silencio. |
| Constantes `*_BLOCKERS` tipo `FOREST_BLOCKERS` (670, opcional pero recomendado) | Si se crea una constante nueva, exportarla en `rules` (13610), como `FOREST_BLOCKERS`/`LOOKOUT_BLOCKERS`, para poder testarla. `LOCATION_BLOCKERS` hoy no se exporta. |
| `LOCATION_DECORATIONS` (13390, opcional) | Árboles/arbustos de la zona, con el mismo rect que su bloqueador. |
| `BIOME_FLORA_DEFINITIONS`/`BIOME_FLORA_PATHS` (13456, opcional) | Solo si se quiere flora procedural: los caminos de `PATHS` deben copiar los rect de `drawGround`. |
| `drawGround` (23479) | Rama `else if` por zona nueva + segmentos nuevos en zonas existentes (ver §2). Sin rama, la zona se dibuja como hierba genérica. |
| `drawBuildings` (25241) | Rama por zona nueva con sus edificios y sus bloqueadores coincidiendo. |
| `drawMapExits` (26089) | **Sin cambio**: bucle genérico sobre `MAP_EXITS[state.location]`. Usar etiquetas cortas (el letrero mide 30 px): «Colinas», «Humedal», «Mercado», «Bosque». |
| Interacción de salida (18049, 17562, 23019) | **Sin cambio**: busca en `MAP_EXITS` a <40 px y llama a `travelToLocation`. |
| `travelToLocation` (11303) | Añadir condición `locked` por zona (patrón `greenhouse`/`meadow-riverbank`). |
| `recordLocationVisit` (11318) | Añadir las mismas condiciones `locked`. |
| `findCompanionGuidedWalkRoute` (1430) | Añadir las zonas a la lambda `canVisit`. |
| `normalizeCompanionGuidedWalkRoute` (1501) | Sanea rutas guardadas: añadir el `locked` de cada zona (hoy solo chequea `meadow-riverbank`). |
| `normalizeMapMarkers` (1558) / `getPocketMap` (1639) | **Sin cambio**: validan y enumeran por `MAP_EXITS`, así que las zonas nuevas entran solas en marcadores y mapa de bolsillo. Nota: `getPocketMap` no filtra por exploradas ni desbloqueadas (comportamiento actual); decidir si se mantiene. |
| Minimapa | No existe en pantalla (sin resultados al buscarlo). El «mapa» jugable es el de bolsillo (`renderPocketMap`, 15575), genérico. |
| `createInitialState` (5594) / `normalizeState` (12001) | Campos y migración de §4. |
| `NPC_LAYOUT` (1658, solo si hay PNJ nuevos) | Entrada con `location` nueva; exige sprite en disco (`assets.test.js`). |
| `rules` (13610) | Exportar toda constante/función nueva que usen las pruebas. |

## 2. Coordenadas propuestas

Convención de llegadas: 48 px desde el borde, sobre el camino, para que el
rect de pies (`x+8, y+22, 16, 9`, ver `collidesAt`) no pise bloqueadores.

### Colinas del Rebaño (`sheep-hills`, 768×448)

- Camino este–oeste: `{0,164,768,32}` (dibujar también en `farm`: `{0,164,118,32}`).
- Salidas: en `farm` `{x:16,y:180}` → `sheep-hills`; en `sheep-hills` `{x:748,y:180}` → `farm`.
- Llegadas: `farm→sheep-hills {700,158}`; `sheep-hills→farm {48,158}` (en `farm`, libre: la casa bloquea hasta y=135).
- Bloqueadores: aprisco `{576,48,120,64}`; conejera `{64,296,104,56}`; cercas `{240,88,160,10}` y `{240,240,160,10}`; árboles 32×32 en `(48,48) (176,48) (400,48) (640,320) (448,344) (112,344)`.

### Humedal del Remanso (`meadow-wetland`, 768×448)

- Pasarela este–oeste como la del Remanso: `{0,300,768,48}`.
- Salidas: en `meadow-riverbank` `{x:748,y:324}` → `meadow-wetland`; en `meadow-wetland` `{x:20,y:324}` → `meadow-riverbank`.
- Llegadas: `riverbank→wetland {48,302}`; `wetland→riverbank {700,302}`.
- Bloqueadores: charca `{96,96,256,144}`; hotel de insectos `{480,80,64,48}`; cañas `{352,120,16,64}` y `{560,160,16,64}`. La pasarela vertical de observación `{368,192,32,108}` se dibuja caminable sobre el borde de la charca (no bloquearla).

### Remanso (`meadow-riverbank`, existente)

- Sin id ni salida nueva salvo la del Humedal de arriba. No mover la Piedra del Remanso `(580,264)` ni la salida «Puente» `{20,320}`.
- Mantener `LOCATION_BLOCKERS['meadow-riverbank'] = []`: hoy el agua dibujada no bloquea, y una partida antigua puede estar guardada sobre ella. Añadir bloqueadores grandes ahí atraparía al jugador.
- Nuevo punto de observación (solo visual/interacción, sin bloqueador): `{480,208,48,32}`.

### Barrio del Mercado (`market-quarter`, 768×448)

- Camino este–oeste: `{0,196,768,48}` (en `village` ya existe en toda la pantalla, no hay que dibujar nada nuevo).
- Salidas: en `village` `{x:748,y:220}` → `market-quarter`; en `market-quarter` `{x:20,y:220}` → `village`.
- Llegadas: `village→market {48,198}`; `market→village {700,198}` (sobre la plaza; el bloqueador del maestro está en y≈268).
- Bloqueadores (puestos): fila norte `{80,64,96,48} {224,64,96,48} {368,64,96,48} {512,64,96,48}`; fila sur `{112,320,96,48} {400,320,96,48} {592,320,96,48}`.

### Bosque Profundo (`deep-forest`, 768×448)

- Camino este–oeste: `{0,146,768,32}` (en `forest` también ya llega al borde este).
- Salidas: en `forest` `{x:748,y:164}` → `deep-forest`; en `deep-forest` `{x:20,y:164}` → `forest`.
- Llegadas: `forest→deep {48,142}`; `deep→forest {700,142}`.
- Bloqueadores: árboles 32×32 en `(96,40) (224,40) (384,40) (544,40) (64,344) (224,344) (416,344) (624,344) (176,208) (512,208) (352,272)`; refugio de fauna `{576,248,104,64}`. Oscurecer más que el bosque en `drawGround` (hoy `alpha 0.18`).

### Mirador ampliado (`lookout`, existente)

- Sin conexiones nuevas. No mover el telescopio (`363,218`) ni `CONSTELLATION_VIEWPOINT (384,224)`.
- Observatorio meteorológico: `{96,64,128,80}` en la zona de piedra (libre: el árbol más cercano bloquea `{176,176,32,32}`).
- Punto de descanso/luciérnagas: bloqueador `{600,320,56,32}` (sur, libre) y tablón `{560,256,48,32}` (libre: el árbol bloquea hasta x=528).

## 3. Conexiones y bloqueos (desbloqueo)

| Pareja | Ida | Vuelta | Desbloqueo de la zona nueva |
|---|---|---|---|
| `farm ↔ sheep-hills` | `MAP_EXITS.farm` + `MAP_CONNECTIONS.farm` | `MAP_EXITS['sheep-hills']` + `MAP_CONNECTIONS['sheep-hills']` | `zoneUnlocks.sheepHills === true` |
| `meadow-riverbank ↔ meadow-wetland` | ídem | ídem | `zoneUnlocks.wetland === true` **y** `meadowBridgeRepaired === true` |
| `village ↔ market-quarter` | ídem | ídem | `zoneUnlocks.marketQuarter === true` |
| `forest ↔ deep-forest` | ídem | ídem | `zoneUnlocks.deepForest === true` |
| `lookout` (ampliado) | — | — | Sin desbloqueo nuevo; el observatorio puede exigir su propia flag de contenido, no de zona |
| `meadow-riverbank` (remanso) | — | — | Ya exige `meadowBridgeRepaired` |

En las cuatro zonas nuevas, el desbloqueo se aplica igual en `travelToLocation`,
`recordLocationVisit`, `normalizeState` (ubicación y exploradas) y en el
acompañante (`canVisit` + normalización de ruta). `zoneUnlocks` es la fuente
única; el progreso de la misión que la abre puede vivir en `flags`/`quests`
actuales, pero no duplicar la verdad en dos sitios.

## 4. Guardado y migración

Hoy solo existe `version: 1`, y `normalizeState` (12003) descarta todo lo que
no sea `version === 1` devolviendo el estado inicial. Por tanto:

- **No subir `version` a 2** sin aceptar también la 1: una partida antigua se
  reiniciaría. En su lugar, campo nuevo aditivo `saveVersion: 2` junto al
  `version: 1` intacto. Si algún día se sube `version`, aceptar `1` y `2`.
- `createInitialState` añade: `saveVersion: 2` y
  `zoneUnlocks: {sheepHills:false, wetland:false, marketQuarter:false, deepForest:false}`.
- `normalizeState` normaliza `zoneUnlocks` así: si `raw.zoneUnlocks` no es un
  objeto, todo `false`; por clave, solo `=== true` cuenta. Sin migración que
  desbloquee nada sola: una partida antigua amanece con las zonas nuevas
  cerradas y las abre por misión/carta, una sola vez.
- `state.location` (12402): añadir la condición de desbloqueo de cada zona
  nueva (y `meadowBridgeRepaired` para el Humedal); si no, cae a `farm`, como
  hoy con `greenhouse`/`meadow-riverbank`.
- `exploredLocations` (12405): mismo filtro; `exploredLocationDays` y las
  postales se derivan después y no necesitan cambio.
- `mapMarkers`: sin cambio (validan contra `MAP_EXITS` en `normalizeMapMarkers`).
- Nada existente cambia de `location`: parcelas, decoraciones, establos y PNJ
  conservan su zona. Las mudanzas de PF-193 quedan fuera de esta migración.
- El slot/clave de guardado no cambia (`SAVE_KEY`, `SAVE_SLOTS_KEY`).

## 5. Pruebas mínimas por zona

Comunes a las 4 zonas nuevas (en `juego/game.test.js`, exportando lo necesario
en `rules`):

1. Viaje bloqueado: sin `zoneUnlocks[z]`, `travelToLocation` → `code:'locked'`
   y `location` no cambia. Con el desbloqueo (y el puente, en el Humedal): `ok`.
2. Ida y vuelta: `travelToLocation` a la zona y de vuelta al origen, `ok` en
   ambos sentidos; el jugador llega a las coordenadas de `MAP_CONNECTIONS`.
3. Llegada libre: el rect de pies del jugador al llegar no solapa ningún
   bloqueador de `LOCATION_BLOCKERS[z]` (testear contra la constante `*_BLOCKERS` exportada).
4. Guardado antiguo: `normalizeState` con un `raw` versión 1 sin campos nuevos
   conserva `location`, `exploredLocations` y resto de datos; devuelve
   `saveVersion:2` y `zoneUnlocks` todo `false`. Y con `location` en una zona
   nueva sin desbloquear: cae a `farm` y la zona no está en `exploredLocations`.
5. Mapa de bolsillo: `getPocketMap` incluye la zona y sus dos salidas;
   un marcador en la zona sobrevive a guardar/cargar.
6. Acompañante: la ruta guiada puede llegar (máximo 4 áreas: granja→prado→
   remanso→humedal y granja→prado→bosque→profundo usan justo 4).

Por zona, además:

- **Colinas**: la llegada a `farm` no cae en el bloqueador de la casa; el
  aprisco/conejera aparecen solo en `sheep-hills`.
- **Humedal**: sin puente reparado sigue `locked` aunque `wetland` sea `true`;
  el Remanso no gana bloqueadores nuevos.
- **Barrio**: la salida este de `village` no pisa la panadería ni a ningún PNJ.
- **Bosque Profundo**: la salida este de `forest` no pisa árboles existentes.
- **Mirador**: `lookout` sigue accesible como antes; observatorio y
  telescopio no solapan (`CONSTELLATION_VIEWPOINT` intacto).

Verificación obligatoria al cerrar cada tarea (`/.junie/AGENTS.md`):
`node --check .\juego\game.js` y la suite completa de los 4 archivos de test
en verde, más revisión en navegador (letrero, interacción, vuelta).

## 6. Riesgos y dependencias

Orden: PF-188 primero, porque fija el patrón completo (ids, `zoneUnlocks`,
`saveVersion`, los 5 puntos de bloqueo, bloqueadores exportados). PF-189,
PF-190 y PF-191 copian ese patrón; PF-192 solo toca `lookout`; PF-193
(mudanzas) depende de que existan las zonas destino y queda fuera de aquí.
Como todo vive en un solo archivo, estas tareas no deben hacerse en paralelo
sobre las mismas constantes: conflictos seguros en `MAP_EXITS`,
`MAP_CONNECTIONS` y `normalizeState`.

Riesgos concretos:

1. **`MAP_EXITS` olvidado**: la zona funciona a medias — se puede viajar con
   `MAP_CONNECTIONS` pero sin letrero, sin interacción, sin mapa de bolsillo,
   sin rutas del acompañante y sin protección de la flora (patrón actual de
   las zonas de interior).
2. **`LOCATION_BLOCKERS` olvidado**: la zona hereda los bloqueadores de la
   granja (`collidesAt`, 23323). Es el fallo más silencioso de todos.
3. **`EXPLORATION_NOTES` olvidado**: la visita se rechaza y la zona se borra
   de lo explorado al cargar.
4. **Bloqueador sobre posición guardada**: si una partida antigua está
   guardada donde ahora hay un bloqueador (riesgo real en el Remanso, cuyo
   agua hoy no bloquea), el jugador queda atrapado sin ruta de salida.
   Por eso el Remanso no gana bloqueadores en PF-189.
5. **Llegada dentro de un bloqueador**: comprobar cada coordenada de
   `MAP_CONNECTIONS` contra bloqueadores y PNJ del destino (pies
   `x+8,y+22,16,9`); el juego clampea la posición a los bordes pero no la
   expulsa de un bloqueador.
6. **`version` subida sin aceptar la 1**: reinicia partidas antiguas (12003).
7. **Mapa de bolsillo muestra zonas bloqueadas**: comportamiento actual
   (no filtra); aceptarlo o filtrar es decisión previa a PF-188, no sobre la marcha.
8. **Tope de ruta del acompañante = 4 áreas**: hoy justo, pero cualquier
   atajo futuro que alargue rutas lo romperá en silencio (`unreachable`).
9. **Etiquetas largas**: el letrero mide 30 px; «Humedal»/«Colinas» ya van
   justas a fuente 6. No alargarlas.
10. **Contenido con PNJ/criaturas nuevas**: sin sprite en disco el juego
    falla en silencio (`assets.test.js` lo caza). Los catálogos generados
    (`catalogo.json`, etc.) no se editan a mano: se regeneran.
