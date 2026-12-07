# Dialogos / Dialogue catalog

Fuente editable: `dialogos.json` (ES/EN). Generado por `generar_dialogos.py`.

## Esquema

- `npcs[]`: id, nombre, sprite, retrato, rol y dialogos.
- Cada dialogo: `priority` (mayor gana), `conditions[]`, `lines[]`, `actions[]`.
- Condiciones: `flag`, `quest` (none/active/done), `has_item`, `day_min`.
- Acciones: `set_flag`, `give_item`, `give_coins`, `open_shop`, `start_quest`, `heal`, `sleep`.
- El juego elige el primer dialogo cuya condicion se cumpla; debe haber uno sin condiciones.

## Resumen

| NPC | Rol | Dialogos |
|---|---|---:|
| Granjero / Farmer (`granjero`) | farmer | 2 |
| Granjera / Farmer (`granjera`) | farmer | 2 |
| Tendero / Shopkeeper (`tendero`) | shop | 2 |
| Herrera / Blacksmith (`herrera`) | blacksmith | 2 |
| Alcalde / Mayor (`alcalde`) | mayor | 4 |
| Anciana / Elder (`anciana`) | elder | 2 |
| Niña / Girl (`nina`) | child | 1 |
| Niño / Boy (`nino`) | child | 1 |
| Médica / Doctor (`medica`) | doctor | 1 |
| Pescador / Fisher (`pescador`) | fisher | 1 |
| Panadero / Baker (`panadero`) | baker | 1 |
| Maestro / Teacher (`maestro`) | teacher | 2 |
| Guardia / Guard (`guardia`) | guard | 2 |
| Posadera / Innkeeper (`posadera`) | innkeeper | 1 |

## Granjero / Farmer (`granjero`)

- Sprite: `personajes/granjero.bmp`
- Retrato: `personajes/retratos/granjero.bmp`

### `primer_dia` (prioridad 10)
- Condiciones: flag primera_charla=false
- Acciones: set_flag primera_charla=true

| ES | EN |
|---|---|
| ¡Hola! Soy el granjero. | Hi! I'm the farmer. |
| Planta una semilla en la parcela y riégala cada día. | Plant a seed in the plot and water it every day. |

### `saludo` (prioridad 0)
- Condiciones: sin condiciones
- Acciones: -

| ES | EN |
|---|---|
| La tierra agradece el esfuerzo. | The soil rewards hard work. |

## Granjera / Farmer (`granjera`)

- Sprite: `personajes/granjera.bmp`
- Retrato: `personajes/retratos/granjera.bmp`

### `fresas` (prioridad 5)
- Condiciones: item semilla_fresa>=1
- Acciones: -

| ES | EN |
|---|---|
| Veo que llevas semillas de fresa. | I see you have strawberry seeds. |
| Vuelven a dar fruto tras la cosecha. | They regrow after harvest. |

### `saludo` (prioridad 0)
- Condiciones: sin condiciones
- Acciones: -

| ES | EN |
|---|---|
| Las fresas son mis favoritas. | Strawberries are my favorite. |

## Tendero / Shopkeeper (`tendero`)

- Sprite: `personajes/tendero.bmp`
- Retrato: `personajes/retratos/tendero.bmp`

### `primera_visita` (prioridad 10)
- Condiciones: flag tienda_abierta=false
- Acciones: give_item semilla_lechuga x3, set_flag tienda_abierta=true

| ES | EN |
|---|---|
| ¡Bienvenido a la tienda! | Welcome to the shop! |
| Toma estas semillas de lechuga de regalo. | Take these lettuce seeds as a gift. |

### `tienda` (prioridad 0)
- Condiciones: sin condiciones
- Acciones: open_shop semillas

| ES | EN |
|---|---|
| ¿Qué semillas te llevas hoy? | Which seeds are you taking today? |

## Herrera / Blacksmith (`herrera`)

- Sprite: `personajes/herrera.bmp`
- Retrato: `personajes/retratos/herrera.bmp`

### `molino` (prioridad 5)
- Condiciones: quest molino=active
- Acciones: -

| ES | EN |
|---|---|
| El molino necesita una pieza nueva. | The mill needs a new part. |
| Habla con el alcalde. | Talk to the mayor. |

### `saludo` (prioridad 0)
- Condiciones: sin condiciones
- Acciones: -

| ES | EN |
|---|---|
| Puedo mejorar tus herramientas. | I can upgrade your tools. |

## Alcalde / Mayor (`alcalde`)

- Sprite: `personajes/alcalde.bmp`
- Retrato: `personajes/retratos/alcalde.bmp`

### `mision_nueva` (prioridad 10)
- Condiciones: quest molino=none
- Acciones: start_quest molino

| ES | EN |
|---|---|
| El molino está parado. | The mill is stopped. |
| Busca a Bulbasaur al sur del campo. | Find Bulbasaur south of the field. |

### `mision_activa` (prioridad 5)
- Condiciones: quest molino=active
- Acciones: -

| ES | EN |
|---|---|
| ¿Ya encontraste a Bulbasaur? | Did you find Bulbasaur? |

### `mision_hecha` (prioridad 20)
- Condiciones: quest molino=done, flag recompensa_molino=false
- Acciones: give_coins 50, set_flag recompensa_molino=true

| ES | EN |
|---|---|
| ¡El molino vuelve a girar! | The mill turns again! |
| Toma 50 monedas. | Take 50 coins. |

### `despues` (prioridad 0)
- Condiciones: sin condiciones
- Acciones: -

| ES | EN |
|---|---|
| El pueblo prospera gracias a ti. | The town thrives thanks to you. |

## Anciana / Elder (`anciana`)

- Sprite: `personajes/anciana.bmp`
- Retrato: `personajes/retratos/anciana.bmp`

### `dias` (prioridad 5)
- Condiciones: dia>=3
- Acciones: -

| ES | EN |
|---|---|
| El pueblo cambia con los días. | The town changes with the days. |

### `saludo` (prioridad 0)
- Condiciones: sin condiciones
- Acciones: -

| ES | EN |
|---|---|
| En mis tiempos las berenjenas eran enormes. | In my day eggplants were huge. |

## Niña / Girl (`nina`)

- Sprite: `personajes/nina.bmp`
- Retrato: `personajes/retratos/nina.bmp`

### `saludo` (prioridad 0)
- Condiciones: sin condiciones
- Acciones: -

| ES | EN |
|---|---|
| ¡Tengo una fresa favorita! | I have a favorite strawberry! |
| Es roja y brillante. | It's red and shiny. |

## Niño / Boy (`nino`)

- Sprite: `personajes/nino.bmp`
- Retrato: `personajes/retratos/nino.bmp`

### `saludo` (prioridad 0)
- Condiciones: sin condiciones
- Acciones: -

| ES | EN |
|---|---|
| ¡El chile es súper picante! | Chili is super spicy! |
| ¡No me creas! | Don't believe me! |

## Médica / Doctor (`medica`)

- Sprite: `personajes/medica.bmp`
- Retrato: `personajes/retratos/medica.bmp`

### `curar` (prioridad 0)
- Condiciones: sin condiciones
- Acciones: heal

| ES | EN |
|---|---|
| ¿Necesitas curarte? | Do you need healing? |
| Un momento, ya está. | One moment, all done. |

## Pescador / Fisher (`pescador`)

- Sprite: `personajes/pescador.bmp`
- Retrato: `personajes/retratos/pescador.bmp`

### `saludo` (prioridad 0)
- Condiciones: sin condiciones
- Acciones: -

| ES | EN |
|---|---|
| El agua está tranquila hoy. | The water is calm today. |
| Dicen que hay peces junto al molino. | They say there are fish near the mill. |

## Panadero / Baker (`panadero`)

- Sprite: `personajes/panadero.bmp`
- Retrato: `personajes/retratos/panadero.bmp`

### `saludo` (prioridad 0)
- Condiciones: sin condiciones
- Acciones: -

| ES | EN |
|---|---|
| El pan recién hecho da energía. | Fresh bread gives you energy. |
| Vuelve por la mañana. | Come back in the morning. |

## Maestro / Teacher (`maestro`)

- Sprite: `personajes/maestro.bmp`
- Retrato: `personajes/retratos/maestro.bmp`

### `tutorial` (prioridad 10)
- Condiciones: flag tutorial_visto=false
- Acciones: set_flag tutorial_visto=true

| ES | EN |
|---|---|
| Recuerda: plantar, regar y esperar. | Remember: plant, water, wait. |
| Cada cultivo tiene su tiempo. | Every crop has its time. |

### `saludo` (prioridad 0)
- Condiciones: sin condiciones
- Acciones: -

| ES | EN |
|---|---|
| El conocimiento también se cultiva. | Knowledge also grows. |

## Guardia / Guard (`guardia`)

- Sprite: `personajes/guardia.bmp`
- Retrato: `personajes/retratos/guardia.bmp`

### `pista_molino` (prioridad 5)
- Condiciones: quest molino=active
- Acciones: -

| ES | EN |
|---|---|
| Vi a Bulbasaur al sur del campo. | I saw Bulbasaur south of the field. |

### `saludo` (prioridad 0)
- Condiciones: sin condiciones
- Acciones: -

| ES | EN |
|---|---|
| El camino al molino está al norte. | The path to the mill is north. |

## Posadera / Innkeeper (`posadera`)

- Sprite: `personajes/posadera.bmp`
- Retrato: `personajes/retratos/posadera.bmp`

### `descansar` (prioridad 0)
- Condiciones: sin condiciones
- Acciones: sleep

| ES | EN |
|---|---|
| ¿Quieres descansar? | Do you want to rest? |
| Te despertarás con energía. | You'll wake up full of energy. |
