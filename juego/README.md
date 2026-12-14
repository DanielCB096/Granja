# Pequeña Granja — prototipo 2D

Juego web top-down creado con Canvas 2D y los recursos originales de este proyecto. La carpeta se mantiene independiente del prototipo GBA que no está incluido aquí.

## Jugar

Desde la carpeta `poke-farm-original`, inicia un servidor estático:

```powershell
python -m http.server 8000
```

Abre `http://localhost:8000/juego/` en el navegador. El servidor es necesario para que el navegador permita cargar los catálogos JSON y sprites locales.

## Controles

- `WASD` o flechas: moverse por la granja, Villa Semilla, el Prado del Río, el Bosque de los Susurros y el Mirador de las constelaciones; las flechas siguen disponibles como alternativa.
- `E` o espacio: hablar, plantar, regar, cosechar o dormir según lo que tengas cerca.
- Cada amanecer pueden brotar hierbas en parcelas vacías junto a cultivos: restan 18 horas de crecimiento a las plantas vecinas. Pulsa `E` o espacio junto a una hierba para arrancarla con la azada; a veces deja una semilla silvestre. No se puede sembrar ni colocar un aspersor en una parcela con hierbas.
- `K` o botón «Controles»: reasignar movimiento e interacción, ajustar la velocidad entre 70 y 180 px/s y regular por separado la música y los efectos entre 0 y 100 %; las preferencias se guardan en este navegador, independientemente de las partidas. Los atajos esenciales de menús no se pueden reasignar y «Restablecer» recupera los valores predeterminados de los controles.
- En la granja, acércate al cofre junto a la casa y pulsa `E` para guardar o retirar semillas, cosechas y objetos; las cantidades se validan y el contenido se conserva al recargar.
- `G` o botón «Regalar»: ofrecer un cultivo, pescado, recurso silvestre o plato al vecino cercano; cada vecino acepta un regalo al día. En ese panel prepara una cesta con una manzana, una pera y una cereza; entregarla revela la fruta favorita del vecino y solo recompensa una vez a cada uno.
- En «Objetos de la mochila», filtra por Todo, Semillas, Cosechas, Peces, Recursos o Platos; las cantidades se muestran sin consumir ni modificar objetos.
- En la mochila, abre «Historial de diálogos» para releer en orden las diez últimas líneas de conversaciones escuchadas durante la partida.
- En Villa Semilla, acércate a la pizarra frente a la tienda y pulsa `E` para leer la petición diaria de un vecino y la pista de Marea y el Pez arcoíris según el clima; regalar el producto pedido al vecino indicado suma una amistad adicional.
- Los días 5, 12, 19 y 26 de cada ciclo de 28 días, acércate al escenario del teatro ambulante en Villa Semilla y pulsa `E` para ver la función. Las escenas cambian según los hitos de la partida; la primera vez que ves cada función da 8 monedas y puedes volver a consultar su guion sin repetir la recompensa.
- `M` o botón «Mapa»: consultar tu ubicación y las salidas de la granja, Villa Semilla, Prado del Río, bosque y mirador; puedes guardar hasta tres señales con nombre, moverlas entre zonas, editarlas o quitarlas. Las señales se conservan en cada partida; el ciclo del juego continúa mientras el mapa está abierto.
- Botón `♪ Audio`: silenciar o activar la música y los efectos a la vez; en «Controles» también puedes silenciar cada canal poniéndolo al 0 %.
- Los vecinos siguen rutinas de mañana, tarde y noche; algunos cambian de zona y puedes hablar con ellos donde estén.
- En Villa Semilla, acércate a la plaza entre las 12:00 y las 18:00 para escuchar a la granjera y al alcalde; desde las 18:00, la herrera y el pescador comparten historias del río. Las burbujas no interrumpen tus acciones.
- Hablar con cada vecino aumenta su amistad una vez al día; al llegar a tres puntos desbloqueas una conversación especial. Ayudar a la herrera con el molino también mejora vuestra relación.
- El almanaque muestra los cumpleaños de los 14 vecinos en un calendario recurrente de 28 días; su gorro festivo aparece ese día y los regalos dan el doble de amistad.
- Brota muestra un icono pixelado al acercarte a un cultivo que necesita agua o está listo, a un vecino con quien tienes amistad o al punto de pesca.
- Acércate a los carteles en los caminos y pulsa `E` para viajar entre los mapas.
- Habla con la granjera del Prado, el alcalde y la herrera para que aporten una vez cada uno al invernadero comunitario; con los tres aportes se abre el edificio de la granja. Compra semillas de Fresa invernal y Uva cristalina en la tienda y plántalas en sus cuatro parcelas interiores.
- En el claro sur de la granja, construye el vivero por 80 monedas, 2 de barro y 2 hierbas aromáticas. Descubre un árbol frutal para reproducir su plantón con 2 frutas de esa variedad y 1 hierba aromática; solo puedes llevar un plantón de cada tipo a la vez.
- Desde el extremo sur del Prado sigue el sendero al Mirador y pulsa `E` junto al telescopio: la Semilla del Norte aparece de 19:00 a 20:00, el Río de Plata de 20:00 a 21:00 y el Zorro Celeste de 21:00 a medianoche. Cada observación se registra una sola vez y se conserva al guardar.
- En el Bosque de los Susurros sigue el sendero hasta el manantial y habla con Lira, la guía del bosque.
- `Q`: abrir el menú de semillas con el planificador de siembras; cada semilla muestra su tiempo de crecimiento, temporadas y margen para madurar con riego diario. Revisarlo no consume semillas ni cambia las parcelas; las variedades del invernadero se distinguen aunque todavía no esté construido.
- En la tienda compra decoraciones; fabrica una caja-nido con una hierba aromática, un barro y una flor silvestre. En la granja pulsa `P` para elegir una y `E` para colocarla delante de ti. `Escape` cancela; los edificios, parcelas, vecinos y objetos ocupados no se pueden tapar. En el mismo menú fabrica tintes con bayas, hierbas aromáticas o setas y aplícalos a las decoraciones colocadas.
- En la tienda fabrica etiquetas botánicas con 1 barro; planta una flor o hierba en una maceta de casa y pulsa `N` para ponerle un nombre de hasta 16 caracteres. La placa muestra también el día de siembra y cambiar el nombre no consume otra etiqueta.
- Pulsa `O` para abrir el armario y cambiar entre los atuendos desbloqueados al cosechar, completar encargos o cultivar variedades; la selección se guarda.
- `1`–`4`: seleccionar rápidamente una de las cuatro semillas comunes disponibles.
- Acércate al tablón junto al huerto y pulsa `E` para consultar los encargos; entrégalos desde tu mochila a cambio de monedas.
- Habla con la posadera para recoger cartas y entrégalas al vecino indicado; el recorrido conecta la granja, Villa Semilla y el Prado del Río.
- En la orilla del río del Prado, pulsa `E` o espacio para iniciar el desafío de pesca: sigue el patrón visible con tu tecla de interactuar para tensar y `Q` para aflojar; si fallas no recibes un pez y `Escape` cancela sin avanzar el reloj. El patrón cambia de forma reproducible según especie, hora, día y clima. Las especies dependen de la hora y puedes venderlas en la tienda. Si el día anterior llovió, hay un 30% de probabilidad de ver un arcoíris entre las 06:00 y las 10:00; durante ese rato puedes pescar el raro pez arcoíris.
- En noches despejadas del Prado, de 20:00 a 23:00, acércate a cada luciérnaga y pulsa `E` para atraparla con la red reutilizable; cada punto se captura una vez por noche. Lleva las luciérnagas a la granja y pulsa `E` junto a un farol decorativo para colocarlas: hasta tres luciérnagas guardadas iluminan el jardín y se conservan al guardar.
- En la granja, acércate al sitio de cría y pulsa `E` para construir un estanque por 80 monedas; después suelta peces de tu mochila. Cada especie produce una unidad cada tres días, con un máximo de tres peces en total, y puedes recoger la producción desde el estanque.
- En el gallinero y el establo, puedes acariciar y dar una ración diaria a cada gallina o cabra; ambas acciones aumentan su confianza y los objetos especiales de los hitos se conservan al guardar.
- En el puesto del huerto corre cada circuito una vez por semana: el primer lugar suma 3 puntos, el segundo 2 y el tercero 1. Al iniciar la semana siguiente, el líder recibe 60 monedas; la clasificación semanal y el historial de premios se conservan al guardar.
- Recoge con `E` tres residuos de la ribera del Prado; al completar la limpieza aparecen nuevas plantas, recibes 30 monedas y el progreso se guarda.
- En el Prado del Río y el Bosque de los Susurros recoge flores, bayas, hierbas, setas y cuatro hojas de formas y colores distintos con `E`; las hojas aparecen por estación y el herbario revela su procedencia y temporada al descubrirlas. Cada punto vuelve a estar disponible tras varios días. La flor silvestre es ingrediente de todos los tintes naturales y no se vende.
- Recoge barro en la orilla sur del Prado y extrae cobre en las vetas; desde la mochila fabrica un aspersor con 2 de barro y 1 mineral de cobre. Selecciona «Colocar aspersor» y acércate a una parcela vacía de la granja; las marcas azules muestran las parcelas cardinales que regará, `E` lo coloca y `Escape` cancela. Cada amanecer sin lluvia riega las parcelas contiguas desbloqueadas. La parcela ocupada por el aspersor no admite cultivos.
- Fabrica losetas de piedra desde la mochila con 1 mineral de cobre y 1 de hierro; activa «Colocar sendero» y pulsa `E` frente a una casilla libre de la granja. `Escape` cancela y caminar sobre una loseta aumenta la velocidad un 35 %; los senderos se conservan al guardar y cargar.
- El día después de cada lluvia, cinco baldosas de los caminos de tierra de la granja quedan embarradas y reducen la velocidad un 10 %; los senderos de piedra evitan el barro y el efecto se conserva al guardar.
- Los días 7, 14, 21 y 28 de cada ciclo de 28 días se celebra la feria en la plaza de Villa Semilla: presenta un cultivo en el concurso de cosecha o comparte un plato en la merienda (una vez por actividad y feria) y recibe monedas.
- En las vetas del Prado usa `E` para extraer cobre o hierro: requiere proximidad, el pico empieza con tres usos diarios y las vetas reaparecen tras dos o tres días. Los minerales se guardan y se usan en las mejoras de herramientas y las etapas avanzadas del monumento, pero no se venden.
- En la tienda, compra semillas, vende la cosecha y mejora la regadera por 90 monedas para regar parcelas contiguas.
- En la herrería de Villa Semilla pulsa `E` para mejorar cada herramienta una vez: el pico cuesta 2 cobres y suma dos usos diarios, la azada cuesta 1 cobre y amplía el alcance de plantado a 60 px, y la regadera de cobre cuesta 1 cobre y 1 hierro y riega un cuadro de 3 × 3. Las mejoras se conservan al guardar.
- Aporta monedas y recursos silvestres al monumento central de la granja en tres etapas; las dos últimas requieren además minerales extraídos en el Prado. Su descuento permanente reduce hasta un 15% el precio de las semillas.
- Las cosechas son normales, buenas o excepcionales según el riego seguido, el clima y la hierba silvestre cercana; la mochila separa las calidades y cada una tiene su precio de venta.
- Cada parcela recuerda las tres últimas siembras: repetir la misma variedad tres veces reduce su rendimiento esperado un 25%, mientras alternar familias (`verdura` y `fruta`) lo aumenta un 10%. Las fracciones se acumulan entre cosechas y el historial se conserva al guardar.
- En la tienda amplía la granja en dos etapas: cada bancal cuesta monedas y recursos silvestres, y añade cuatro parcelas que se conservan al cargar la partida.
- En la tienda construye hasta tres colmenas por 70 monedas, una baya silvestre y dos hierbas aromáticas cada una. Tras tres días producen miel: acércate y pulsa `E` para recogerla; se puede guardar en el cofre o vender, y las abejas aceleran un 50% los cultivos regados de parcelas cercanas de la granja.
- Compra semillas de Manzanilla del valle, Lavanda del prado o Caléndula serrana y plántalas cerca de una colmena; riégalas hasta que maduren. Cada variedad añade 1, 2 o 3 tarros por ciclo de miel, hasta un máximo de 3 tarros extra; el jardín debe seguir floreciendo al recoger la miel.
- En la tienda elige una especialización de la granja pagando monedas y materiales silvestres: horticultura mejora las cosechas, ganadería fantástica permite a Brotón recoger otra parcela madura cada mañana y agricultura artesanal produce una ración extra al cocinar. La elección es permanente y se conserva al cargar.
- Las ventas acumulan reputación comercial: tras vender 5, 15 y 30 productos obtienes hasta un 15% extra por venta; el nivel y el progreso se guardan.
- Los precios de venta de los cultivos bajan un 10% al vender diez o más unidades en los últimos tres días, y suben un 5% por día sin ventas; oscilan entre el 70% y el 140% y la tienda muestra la tendencia.
- Abre el almanaque desde la mochila para consultar etapas, tiempos de crecimiento, rendimiento y precio de los cultivos descubiertos, y las fechas de cumpleaños de los vecinos; planta variedades nuevas para revelar sus datos.
- El calendario del almanaque anuncia al visitante especial de la semana y sus productos preferidos; llega cada siete días y paga un 50% extra sobre el precio de mercado por ellos.
- Consulta los logros desde la mochila para seguir hitos de cosecha, encargos y variedades; el progreso y los desbloqueos se guardan en la partida.
- Abre el álbum de criaturas desde la mochila para consultar las formas de Brota que has descubierto y pistas de su evolución; Marea solo aparece en el Prado durante un arcoíris matutino posterior a la lluvia.
- Abre la guía de aves desde la mochila: el gorrión aparece en la granja durante mañanas soleadas, el martín pescador en el Prado durante mañanas lluviosas y el búho en el bosque por la noche. Las cajas-nido atraen aves distintas según estación y clima, de 06:00 a 12:00. También puedes comprar y colocar un comedero en la granja: elige semillas con `Q`, acércate y pulsa `E` para rellenarlo una vez al día; el jilguero visita las mañanas soleadas y el carbonero las tardes lluviosas. Acércate a las aves y pulsa `E` para registrar nombre y hábitat; el progreso se conserva al guardar.
- Abre la guía de mariposas desde la mochila: las cuatro especies aparecen de forma fija en el Prado según la estación, la franja horaria y una flor melífera madura cercana. Acércate y pulsa `E` para registrar cada una; la guía mantiene pistas para las especies pendientes y el progreso se conserva al guardar.
- Abre la guía de peces desde la mochila para consultar las especies capturadas, sus horarios, zonas de pesca y precios de venta; las especies pendientes aparecen como desconocidas y el progreso se conserva al guardar.
- Abre el álbum de postales desde la mochila para revisar las escenas descubiertas y las pistas pendientes; cada postal se encuentra al visitar su rincón, no se duplica y se conserva al guardar y cargar.
- En Villa Semilla encontrarás vecinos, la tienda, la herrería, el ayuntamiento y la posada; el Prado del Río tiene ocho parcelas y conecta con el Bosque de los Susurros y el Mirador.
- Consulta el clima en la barra superior: cada tercer día llueve y se riegan automáticamente los cultivos que todavía están creciendo y en temporada. Al día siguiente puede aparecer un arcoíris en el Prado del Río durante cuatro horas.
- Abre «Cuaderno del clima» desde la barra superior para consultar el clima y las unidades cosechadas de cada día completo; tras seis registros muestra el pronóstico del día siguiente. El historial y el rendimiento de hoy se guardan en la partida.
- En la granja, acércate a la obra del observatorio y pulsa `E` para construirlo con 1 mineral de cobre y 1 de hierro; vuelve a interactuar para consultar los próximos tres días. El pronóstico coincide con el ciclo real del clima y la estación se conserva al guardar.
- Abre «Álbum de paseos» desde la barra superior para consultar los lugares visitados, el día del primer descubrimiento y los que aún quedan pendientes; cada partida conserva sus propios recuerdos.
- El calendario recorre primavera, verano, otoño e invierno, siete días cada una, y vuelve a empezar cada 28 días. La estación aparece en la barra y cambia los colores del valle; cada cultivo solo crece en sus temporadas, mientras que las variedades del invernadero prosperan todo el año. Las plantas fuera de época quedan en reposo y reanudan su crecimiento cuando vuelve su temporada.
- En la cocina de casa, pulsa `E` frente al fogón para preparar platos con cultivos y recursos silvestres; el recetario muestra ingredientes y temporada. Aprende recetas hablando con el pescador, el maestro, la médica y la posadera; las recetas de primavera, verano, otoño e invierno solo se pueden cocinar en su estación. Habla con la Anciana para aprender el Té de la montaña y con Lira, la guía del bosque, para aprender la Infusión del bosque.
- Junto al fogón, pulsa `E` frente a los frascos para elegir una cosecha y encurtirla o secarla; cada tanda consume una unidad, ocupa uno de cuatro espacios y queda lista dos días después. Cierra el panel para que avance el tiempo; el producto conservado no caduca y se vende por más que la cosecha fresca.
- En el fogón también puedes combinar una lechuga y una zanahoria para preparar compost; selecciónalo desde la mochila y pulsa `E` junto a un cultivo para adelantar hasta cuatro horas de crecimiento.
- En la casa, duerme al anochecer para cerrar el día; las plantas regadas crecen con las horas.
- El compañero Brota sigue al jugador y evoluciona según `criaturas_originales/evoluciones.json`.
- En «Tarea diaria» asigna a Brota el riego de una parcela al amanecer; al evolucionar a Brotón también puede recoger un cultivo maduro. Las tareas se guardan y la lluvia conserva su efecto normal.
- Cocina una ensalada campesina o sopa del huerto y compártela con Brota desde su tarjeta; acepta una comida al día, hasta tres puntos de vínculo, y muestra corazones cuando el vínculo crece. El progreso y el límite diario se guardan.
- En Villa Semilla, acércate a la mesa común de la plaza y pulsa `E` para compartir un plato o una infusión. El vecino cercano caminará hasta la mesa; cada infusión se comparte una vez al día por vecino, revela su favorita y da amistad (más si aciertas). El producto se consume al dejarlo y la visita y las preferencias se conservan al guardar.
- Coloca un cultivo o un plato en la vitrina junto a la tienda de Villa Semilla con `E`; los visitantes comentarán según sus gustos y al día siguiente podrás recoger las propinas una sola vez.

El progreso se guarda en hasta tres ranuras independientes de `localStorage`. Abre «Partidas» para cargar una ranura, crear una partida nueva o borrar una concreta; los guardados anteriores se migran automáticamente a la primera ranura.

## Música y sonidos

La banda sonora chiptune y los efectos se sintetizan en el navegador con Web Audio: empiezan tras la primera interacción, no requieren archivos ni descargas y tienen controles de volumen independientes en «Controles». El botón de la cabecera silencia ambos canales y las preferencias de volumen y silencio se conservan en este navegador. La melodía y los sonidos son originales, con inspiración en la energía melódica de las aventuras portátiles clásicas.

Cada zona tiene su propio tema: **Granja** (`granja`), **Villa Semilla** (`ronda`), **Prado del Río** (`sendero`), **Bosque de los Susurros** (`orilla`), **Mirador de las constelaciones** (`cielo`), **Invernadero** (`invernadero`), **Casa de la abuela** (`abuela`) y **Casa** (`brisa`). Son ocho melodías distintas, con tempos de 60 a 84 bpm.

## Alcance del prototipo

- Bucle 2D con actualización y render separados, movimiento con delta de tiempo, colisiones y mapas conectados para la granja, el pueblo, el prado y el bosque.
- Pixel art nítido mediante `CanvasRenderingContext2D.imageSmoothingEnabled = false`; el magenta de los BMP se convierte en transparencia al cargar.
- Caminos y fachadas diferenciados por zona, un sendero forestal con manantial, interiores decorados y detalles de hora/clima dibujados en Canvas, sin alterar rutas ni añadir sprites externos.
- Crecimiento, etapas, rendimiento, precios y rebrote tomados de `catalogo.json`.
- Diálogos bilingües, amistad y rutinas horarias de NPC, condiciones y acciones leídos desde `dialogos.json`; la evolución del compañero procede de `criaturas_originales/evoluciones.json`.
- Tienda, venta, mejora de regadera, mochila y cofre con inventarios separados, ciclo día/noche, guardado local y controles táctiles básicos.
- Música chiptune original y efectos sintetizados para caminar, cultivar, cocinar, viajar, comprar y recibir recompensas.

Se eligió Canvas 2D sin framework para que el juego arranque sin instalar un motor, usando el formato pixel art ya existente. El ciclo de animación sigue las recomendaciones de MDN para limpiar y redibujar el lienzo con `requestAnimationFrame`; la propiedad `imageSmoothingEnabled` desactiva el suavizado al escalar sprites.

Referencias:
- [MDN: Basic animations (Canvas API)](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Basic_animations)
- [MDN: `imageSmoothingEnabled`](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/imageSmoothingEnabled)

## Verificar la lógica

Con Node.js 18 o posterior:

```powershell
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
```