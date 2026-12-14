# Dialogos / Dialogue catalog

Fuente editable: `dialogos.json` (ES/EN). Generado por `generar_dialogos.py`.

## Esquema

- `npcs[]`: id, nombre, sprite, retrato, rol y dialogos.
- Cada dialogo: `priority` (mayor gana), `conditions[]`, `lines[]`, `actions[]`.
- Condiciones: `flag`, `quest` (none/active/done), `has_item`, `day_min`, `friendship`.
- Acciones: `set_flag`, `give_item`, `remove_item`, `give_coins`, `gain_friendship`, `open_shop`, `start_quest`, `complete_quest`, `heal`, `sleep`.
- El juego elige el primer dialogo cuya condicion se cumpla; debe haber uno sin condiciones.

## Resumen

| NPC | Rol | Dialogos |
|---|---|---:|
| Granjero / Farmer (`granjero`) | farmer | 4 |
| Granjera / Farmer (`granjera`) | farmer | 3 |
| Tendero / Shopkeeper (`tendero`) | shop | 3 |
| Herrera / Blacksmith (`herrera`) | blacksmith | 3 |
| Alcalde / Mayor (`alcalde`) | mayor | 5 |
| Anciana / Elder (`anciana`) | elder | 3 |
| Niña / Girl (`nina`) | child | 2 |
| Niño / Boy (`nino`) | child | 2 |
| Médica / Doctor (`medica`) | doctor | 2 |
| Pescador / Fisher (`pescador`) | fisher | 3 |
| Panadero / Baker (`panadero`) | baker | 2 |
| Maestro / Teacher (`maestro`) | teacher | 3 |
| Guardia / Guard (`guardia`) | guard | 4 |
| Posadera / Innkeeper (`posadera`) | innkeeper | 5 |

## Granjero / Farmer (`granjero`)

- Sprite: `personajes/granjero.bmp`
- Retrato: `personajes/retratos/granjero.bmp`

### `primer_dia` (prioridad 10)
- Condiciones: flag primera_charla=false
- Acciones: give_item semilla_lechuga x3, set_flag primera_charla=true

| ES | EN |
|---|---|
| ¡Hola! Soy el granjero. | Hi! I'm the farmer. |
| Toma estas tres semillas de lechuga. Planta una en la parcela y riégala cada día. | Take these three lettuce seeds. Plant one in the plot and water it every day. |

### `entrega_granjero` (prioridad 12)
- Condiciones: quest correo_granjero=active, item carta_granjero>=1
- Acciones: complete_quest correo_granjero, remove_item carta_granjero x1, give_coins 15, gain_friendship granjero +1

| ES | EN |
|---|---|
| ¡Una carta de Villa Semilla! Gracias por traerla hasta la granja. | A letter from Seedling Village! Thanks for bringing it all the way to the farm. |
| Toma estas monedas por ayudar con el reparto. | Take these coins for helping with the deliveries. |

### `amistad` (prioridad 4)
- Condiciones: friendship granjero>=3, flag amistad_granjero=false
- Acciones: set_flag amistad_granjero=true

| ES | EN |
|---|---|
| Ya no eres solo alguien de paso: confío en ti como en un buen vecino. | You're more than a passerby now; I trust you like a good neighbor. |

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

### `amistad` (prioridad 4)
- Condiciones: friendship granjera>=3, flag amistad_granjera=false
- Acciones: set_flag amistad_granjera=true

| ES | EN |
|---|---|
| Me alegra compartir contigo mis secretos del huerto. | I'm glad to share my garden secrets with you. |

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

### `amistad` (prioridad 4)
- Condiciones: friendship tendero>=3, flag amistad_tendero=false
- Acciones: set_flag amistad_tendero=true

| ES | EN |
|---|---|
| Con amigos como tú, el mercado siempre está animado. | With a friend like you, the market is always lively. |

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
- Acciones: complete_quest molino, gain_friendship herrera +1

| ES | EN |
|---|---|
| Ya tengo la pieza que necesita el molino. | I have the part the mill needs. |
| Volverá a funcionar en cuanto la coloque. | It will work again as soon as I install it. |

### `amistad` (prioridad 4)
- Condiciones: friendship herrera>=3, flag amistad_herrera=false
- Acciones: set_flag amistad_herrera=true

| ES | EN |
|---|---|
| Me alegra poder contar contigo cuando el pueblo necesita ayuda. | I'm glad I can count on you when the village needs help. |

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
| Pide ayuda a la herrera para repararlo. | Ask the blacksmith to repair it. |

### `mision_activa` (prioridad 5)
- Condiciones: quest molino=active
- Acciones: -

| ES | EN |
|---|---|
| La herrera puede arreglar el molino. | The blacksmith can repair the mill. |

### `mision_hecha` (prioridad 20)
- Condiciones: quest molino=done, flag recompensa_molino=false
- Acciones: give_coins 50, set_flag recompensa_molino=true

| ES | EN |
|---|---|
| ¡El molino vuelve a girar! | The mill turns again! |
| Toma 50 monedas. | Take 50 coins. |

### `amistad` (prioridad 4)
- Condiciones: friendship alcalde>=3, flag amistad_alcalde=false
- Acciones: set_flag amistad_alcalde=true

| ES | EN |
|---|---|
| El pueblo se siente más unido desde que estás aquí. | The village feels closer-knit since you arrived. |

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

### `amistad` (prioridad 4)
- Condiciones: friendship anciana>=3, flag amistad_anciana=false
- Acciones: set_flag amistad_anciana=true

| ES | EN |
|---|---|
| Te has ganado un lugar en mis historias y en mi corazón. | You've earned a place in my stories and my heart. |

### `saludo` (prioridad 0)
- Condiciones: sin condiciones
- Acciones: -

| ES | EN |
|---|---|
| En mis tiempos las berenjenas eran enormes. | In my day eggplants were huge. |

## Niña / Girl (`nina`)

- Sprite: `personajes/nina.bmp`
- Retrato: `personajes/retratos/nina.bmp`

### `amistad` (prioridad 4)
- Condiciones: friendship nina>=3, flag amistad_nina=false
- Acciones: set_flag amistad_nina=true

| ES | EN |
|---|---|
| ¡Ahora eres parte de mis amigos de aventuras! | You're one of my adventure friends now! |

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

### `amistad` (prioridad 4)
- Condiciones: friendship nino>=3, flag amistad_nino=false
- Acciones: set_flag amistad_nino=true

| ES | EN |
|---|---|
| ¡Ya eres de mi equipo para las aventuras! | You're on my adventure team now! |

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

### `amistad` (prioridad 4)
- Condiciones: friendship medica>=3, flag amistad_medica=false
- Acciones: set_flag amistad_medica=true

| ES | EN |
|---|---|
| Me alegra saber que puedo contar con alguien tan atento. | I'm glad to know I can count on someone so considerate. |

### `curar` (prioridad 0)
- Condiciones: sin condiciones
- Acciones: -

| ES | EN |
|---|---|
| Recuerda descansar después de una jornada larga. | Remember to rest after a long day. |
| Dormir bien también es cuidar de tu salud. | A good night's sleep is part of staying healthy. |

## Pescador / Fisher (`pescador`)

- Sprite: `personajes/pescador.bmp`
- Retrato: `personajes/retratos/pescador.bmp`

### `entrega_pescador` (prioridad 12)
- Condiciones: quest correo_pescador=active, item carta_pescador>=1
- Acciones: complete_quest correo_pescador, remove_item carta_pescador x1, give_coins 15, gain_friendship pescador +1

| ES | EN |
|---|---|
| ¡Justo a tiempo! Esta carta me recuerda que tengo visita junto al río. | Right on time! This letter reminds me I have a visitor by the river. |
| Gracias por encontrarme. Aquí tienes una propina por el viaje. | Thanks for finding me. Here's a tip for the trip. |

### `amistad` (prioridad 4)
- Condiciones: friendship pescador>=3, flag amistad_pescador=false
- Acciones: set_flag amistad_pescador=true

| ES | EN |
|---|---|
| Pronto te enseñaré mis mejores trucos junto al río. | Soon I'll teach you my best tricks by the river. |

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

### `amistad` (prioridad 4)
- Condiciones: friendship panadero>=3, flag amistad_panadero=false
- Acciones: set_flag amistad_panadero=true

| ES | EN |
|---|---|
| La próxima hogaza del horno llevará tu nombre. | The next loaf from the oven will have your name on it. |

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

### `amistad` (prioridad 4)
- Condiciones: friendship maestro>=3, flag amistad_maestro=false
- Acciones: set_flag amistad_maestro=true

| ES | EN |
|---|---|
| Tu constancia demuestra que también cultivas buenos vínculos. | Your consistency shows you're growing strong friendships too. |

### `saludo` (prioridad 0)
- Condiciones: sin condiciones
- Acciones: -

| ES | EN |
|---|---|
| El conocimiento también se cultiva. | Knowledge also grows. |

## Guardia / Guard (`guardia`)

- Sprite: `personajes/guardia.bmp`
- Retrato: `personajes/retratos/guardia.bmp`

### `entrega_guardia` (prioridad 12)
- Condiciones: quest correo_guardia=active, item carta_guardia>=1
- Acciones: complete_quest correo_guardia, remove_item carta_guardia x1, give_coins 15, gain_friendship guardia +1

| ES | EN |
|---|---|
| Es una nota de la posadera. Gracias por traerla; el camino está vigilado. | A note from the innkeeper. Thanks for bringing it; the road is safe. |
| Acepta estas monedas por tu ayuda. | Please accept these coins for your help. |

### `pista_molino` (prioridad 5)
- Condiciones: quest molino=active
- Acciones: -

| ES | EN |
|---|---|
| Vi a Bulbasaur al sur del campo. | I saw Bulbasaur south of the field. |

### `amistad` (prioridad 4)
- Condiciones: friendship guardia>=3, flag amistad_guardia=false
- Acciones: set_flag amistad_guardia=true

| ES | EN |
|---|---|
| Puedes contar conmigo si necesitas orientación por el valle. | You can count on me if you need directions around the valley. |

### `saludo` (prioridad 0)
- Condiciones: sin condiciones
- Acciones: -

| ES | EN |
|---|---|
| El camino al molino está al norte. | The path to the mill is north. |

## Posadera / Innkeeper (`posadera`)

- Sprite: `personajes/posadera.bmp`
- Retrato: `personajes/retratos/posadera.bmp`

### `correo_granjero` (prioridad 12)
- Condiciones: quest correo_granjero=none
- Acciones: start_quest correo_granjero, give_item carta_granjero x1

| ES | EN |
|---|---|
| ¿Podrías llevar esta carta al granjero de la granja? Te daré una recompensa cuando la entregue. | Could you take this letter to the farmer at the farm? I'll reward you when it's delivered. |

### `correo_guardia` (prioridad 12)
- Condiciones: quest correo_granjero=done, quest correo_guardia=none
- Acciones: start_quest correo_guardia, give_item carta_guardia x1

| ES | EN |
|---|---|
| La guardia necesita esta nota en Villa Semilla. Aquí la tienes; gracias por ayudarme. | The guard needs this note in Seedling Village. Here it is; thank you for helping me. |

### `correo_pescador` (prioridad 12)
- Condiciones: quest correo_guardia=done, quest correo_pescador=none
- Acciones: start_quest correo_pescador, give_item carta_pescador x1

| ES | EN |
|---|---|
| El pescador espera noticias junto al río o en Villa Semilla. ¿Le llevarías esta última carta? | The fisher is waiting for news by the river or in Seedling Village. Would you deliver this last letter? |

### `amistad` (prioridad 4)
- Condiciones: friendship posadera>=3, flag amistad_posadera=false
- Acciones: set_flag amistad_posadera=true

| ES | EN |
|---|---|
| Siempre tendrás un lugar cálido en esta posada. | You'll always have a warm place at this inn. |

### `descansar` (prioridad 0)
- Condiciones: sin condiciones
- Acciones: sleep

| ES | EN |
|---|---|
| ¿Quieres descansar? | Do you want to rest? |
| Te despertarás con energía. | You'll wake up full of energy. |
