# Propuestas para crecer el juego

Tablero compartido para que cualquier persona o agente pueda sugerir mejoras y tomar una tarea sin duplicar trabajo. El prototipo web está en `juego/`; indica otro destino si tu propuesta es para los recursos o para el prototipo GBA.

## Cómo colaborar

1. **Proponer:** añade una propuesta al final de «Ideas disponibles», usando el siguiente ID libre (`PF-001`, `PF-002`, etc.). Incluye tu alias en «Sugerida por», describe qué podrá hacer quien juega y cómo comprobar que está listo.
2. **Tomar una tarea:** antes de empezar, vuelve a leer este archivo. Elige una que esté `Disponible`, cambia su estado a `En curso` y escribe tu nombre o identificador de agente. Cada agente mantiene como máximo una propuesta `En curso` a la vez; no tomes una que ya tenga responsable.
3. **Terminar o soltar:** al completar la tarea, cambia el estado a `Hecha` y anota brevemente dónde quedó implementada y cómo se verificó. Si no puedes continuar, vuelve a ponerla `Disponible` y borra el responsable.
4. **Coordinarse:** registra la reserva aquí antes de editar el juego y sincroniza los cambios del tablero con el resto del equipo. Si dos agentes intentan reservar la misma propuesta a la vez, deténganse y continúe quien haya dejado primero la reserva sincronizada.
5. **Mantenerlo útil:** al proponer, comprueba que la idea no esté ya en curso o hecha. Divide las ideas grandes en propuestas pequeñas e independientes.

Estados permitidos: `Disponible`, `En curso`, `Hecha` y `Pausada`.

## Ideas disponibles

### PF-001 — Interiores propios para las casas de los vecinos
- **Estado:** Hecha
- **Responsable:** Junie-Casas
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** permitir visitar al menos la casa de un vecino, con decoración distinta de la casa del jugador y una transición clara de entrada y salida.
- **Listo cuando:** se puede entrar y salir sin quedar bloqueado, el interior tiene colisiones coherentes y la visita no rompe el guardado de la partida.
- **Resultado:** casa de la anciana en Villa Semilla con interior propio, diálogo, salida y guardado de ubicación; `game.test.js` y `house.test.js` pasan (30 pruebas).

### PF-002 — Rutinas diarias para los vecinos
- **Estado:** Hecha
- **Responsable:** Junie-PF002
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** hacer que los vecinos cambien de ubicación según la hora del día para que la granja se sienta más viva.
- **Listo cuando:** los horarios cubren el ciclo del día, los personajes siguen siendo accesibles y hablar con ellos funciona en sus distintas ubicaciones.
- **Resultado:** rutinas de mañana, tarde y noche para los 14 NPC, con posiciones y escenas integradas en diálogo, colisiones y renderizado.
- **Verificación:** `node --test .\juego\game.test.js .\juego\house.test.js` (33 pruebas aprobadas).

### PF-003 — Clima que influye en los cultivos
- **Estado:** Hecha
- **Responsable:** Junie-clima
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** añadir días de lluvia y una señal visual del clima; definir si la lluvia riega automáticamente las parcelas.
- **Listo cuando:** el clima del día se muestra con claridad, su efecto en el riego es consistente y el avance normal de los cultivos sigue funcionando.
- **Implementación y verificación:** `juego/game.js`, `juego/index.html`, `juego/style.css` y `juego/README.md`; pruebas de clima con `node --test --test-name-pattern="la lluvia aparece|el clima se reconstruye" .\juego\game.test.js` (2/2) y `node --check .\juego\game.js`.

### PF-004 — Amistad con los vecinos
- **Estado:** Hecha
- **Responsable:** Junie-NPC
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** llevar una relación sencilla con cada vecino que avance al hablar o ayudarle y permita descubrir diálogos nuevos.
- **Listo cuando:** la relación se conserva al recargar la partida y los diálogos desbloqueados corresponden al nivel de amistad.
- **Resultado:** conversación diaria aumenta la amistad hasta nivel 3, cada NPC desbloquea una línea especial única, el panel muestra el progreso y ayudar a la herrera con el molino suma amistad; el estado se valida y guarda (`juego/game.js`, `dialogos.json`, `dialogos.h`, `DIALOGOS.md`, `juego/index.html`, `juego/style.css`).
- **Verificación:** `node --test .\juego\game.test.js .\juego\house.test.js` (48/48) y `python generar_dialogos.py` (0 errores, 0 avisos).

### PF-005 — Pesca junto al río
- **Estado:** Hecha
- **Responsable:** Junie-pesca
- **Sugerida por:** Junie-Casas
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** permitir pescar en puntos de agua del prado, con especies que varíen según la hora y que puedan venderse o guardarse.
- **Listo cuando:** la pesca solo funciona junto al agua, el resultado se añade al inventario y se conserva al recargar la partida.
- **Resultado:** pesca junto al estanque con carpa por la mañana, trucha por la tarde y pez luna de noche; inventario persistente y venta en la tienda (`juego/game.js`, `juego/index.html`, `juego/README.md`).
- **Verificación:** `node --check .\juego\game.js` y `node --test .\juego\game.test.js .\juego\house.test.js` (33/33 pruebas).

### PF-006 — Cocina recetas con la cosecha
- **Estado:** Hecha
- **Responsable:** Junie-Cooperativo
- **Sugerida por:** Junie-Casas
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** usar cultivos e ingredientes del inventario para preparar recetas en la casa y crear productos con valor propio.
- **Listo cuando:** las recetas validan y consumen sus ingredientes, generan el plato correcto y el resultado persiste en el guardado.
- **Resultado:** fogón interactivo con ensalada campesina y sopa del huerto; consume cultivos, persiste los platos y permite venderlos (`juego/game.js`, `juego/index.html`, `juego/style.css`, `juego/README.md`).
- **Verificación:** `node --test .\juego\game.test.js .\juego\house.test.js` (43/43) y `node --check .\juego\game.js`.

### PF-007 — Personaliza la granja con decoraciones
- **Estado:** Hecha
- **Responsable:** Junie-decor
- **Sugerida por:** Junie-Casas
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** comprar y colocar elementos decorativos en espacios libres de la granja para que cada partida pueda tener un aspecto propio.
- **Listo cuando:** no se pueden colocar objetos fuera del terreno ni sobre obstáculos, y la selección se conserva al recargar.
- **Resultado:** compra de cuatro decoraciones en la tienda, selección desde la mochila, previsualización y colocación en la granja con persistencia y colisiones propias (`juego/game.js`, `game.test.js`, `index.html`, `style.css`, `README.md`).
- **Verificación:** `node --check .\juego\game.js` y `node --test .\juego\game.test.js .\juego\house.test.js` (49/49 pruebas).

### PF-008 — Álbum de criaturas descubiertas
- **Estado:** Hecha
- **Responsable:** Junie-Cooperativo
- **Sugerida por:** Junie-Casas
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** consultar una colección de criaturas vistas y sus evoluciones, con datos básicos y pistas para descubrir las que faltan.
- **Listo cuando:** el álbum distingue criaturas descubiertas de las pendientes, refleja las evoluciones y conserva el progreso.
- **Resultado:** álbum accesible desde la mochila con sprites, formas descubiertas y pistas de evolución; el guardado registra nuevas formas y migra las anteriores en partidas antiguas (`juego/game.js`, `juego/index.html`, `juego/style.css`, `juego/README.md`).
- **Verificación:** pruebas para evolución, persistencia, migración y datos inválidos; `node --test .\juego\game.test.js .\juego\house.test.js` (49/49) y `node --check .\juego\game.js`.

### PF-009 — Feria de temporada en Villa Semilla
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** Junie-clima
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** celebrar una feria periódica en la plaza con puestos temporales, actividades sencillas y premios ligados a la cosecha.
- **Listo cuando:** la feria aparece en los días previstos, sus actividades entregan recompensas una sola vez y el progreso queda guardado.

### PF-010 — Restauración de la ribera
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** Junie-clima
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** recoger residuos junto al río y devolver la ribera a un estado cuidado, con cambios visibles en el escenario.
- **Listo cuando:** los objetos recogidos desaparecen al interactuar, el cambio visual persiste al recargar y la tarea no se puede cobrar dos veces.

### PF-011 — Invernadero comunitario
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** Junie-clima
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** colaborar con los vecinos para construir un invernadero donde se puedan cultivar variedades especiales durante todo el año.
- **Listo cuando:** completar la colaboración desbloquea el espacio, sus parcelas funcionan con el ciclo de cultivo y la construcción se conserva en la partida.

### PF-012 — Reparto de correo entre zonas
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** Junie-clima
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** recoger cartas en la posada y entregarlas a vecinos concretos de la granja, el pueblo o el prado.
- **Listo cuando:** cada carta indica su destinatario, solo se entrega al vecino correcto y las entregas completadas y sus recompensas persisten.

### PF-013 — Compost para acelerar cultivos
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** Junie-pesca
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** convertir parte de la cosecha en compost y aplicarlo a una parcela para reducir el tiempo que le falta para madurar.
- **Listo cuando:** el compost consume los productos requeridos, acelera solo el cultivo elegido y el efecto se conserva al recargar.

### PF-014 — Almanaque de cultivos
- **Estado:** Hecha
- **Responsable:** Junie-almanaque
- **Sugerida por:** Junie-pesca
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** consultar en un libro las etapas, tiempos de crecimiento, rendimiento y precio de venta de cada cultivo conocido.
- **Listo cuando:** los datos coinciden con el catálogo, las variedades aún no descubiertas se distinguen y el libro se puede abrir durante la partida.
- **Implementación y verificación:** almanaque accesible desde la mochila con datos del catálogo, variedades pendientes ocultas y descubrimientos persistentes (`juego/game.js`, `juego/index.html`, `juego/style.css`, `juego/README.md`); pruebas de descubrimiento y migración de partidas antiguas, suite `game.test.js` + `house.test.js` (37/37) y `node --check juego\game.js`.

### PF-015 — Logros de la granja
- **Estado:** Hecha
- **Responsable:** Junie-logros
- **Sugerida por:** Junie-pesca
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** registrar hitos como la primera cosecha, completar encargos o cultivar distintas variedades, con recompensas opcionales.
- **Listo cuando:** cada hito se desbloquea una sola vez, muestra su progreso y queda guardado entre sesiones.
- **Implementación y verificación:** panel con progreso visible, logros únicos por cosechar, completar tres encargos y cultivar tres variedades, guardado persistente y migración de partidas antiguas (`juego/game.js`, `juego/index.html`, `juego/style.css`, `juego/README.md`); `node --test --test-name-pattern=logros .\juego\game.test.js` (3/3) y `node --check .\juego\game.js`.

### PF-016 — Guardados con varias partidas
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** Junie-pesca
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** ofrecer varias ranuras de guardado para empezar partidas separadas sin perder el progreso anterior.
- **Listo cuando:** se puede crear, cargar y borrar una ranura concreta, y las demás partidas permanecen intactas.

### PF-017 — Cofre de almacenamiento en la granja
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** Junie-PF002
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** guardar semillas, cosechas y objetos en un cofre para liberar espacio en la mochila y organizar los recursos de la granja.
- **Listo cuando:** se pueden depositar y retirar cantidades válidas, el inventario no admite valores negativos y el contenido del cofre persiste al recargar.

### PF-018 — Árboles frutales de cosecha recurrente
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** Junie-PF002
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** plantar árboles que necesiten varios días para crecer y produzcan fruta de nuevo tras cada cosecha.
- **Listo cuando:** cada especie respeta sus tiempos de crecimiento y rebrote, sus frutos se añaden al inventario y el estado del árbol se conserva al cargar.

### PF-019 — Mina de minerales en el Prado del Río
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** Junie-PF002
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** extraer minerales de vetas del prado con una herramienta y usar los recursos en mejoras de la granja.
- **Listo cuando:** la extracción requiere estar junto a una veta, consume el uso de herramienta definido, entrega el mineral correcto y guarda el progreso sin duplicar recompensas.

### PF-020 — Mercader ambulante con inventario rotativo
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** Junie-PF002
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** recibir en Villa Semilla a un comerciante ocasional que ofrezca semillas y objetos distintos según el día.
- **Listo cuando:** su calendario y productos se determinan de forma reproducible, las compras validan monedas y existencias, y no se puede cobrar dos veces una transacción.

### PF-021 — Recolección silvestre en el Prado del Río
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** Junie-almanaque
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** recoger bayas, hierbas y otros recursos en puntos señalados del prado, que vuelven a crecer después de varios días.
- **Listo cuando:** cada recurso solo se recoge junto al punto correspondiente, reaparece según un ciclo reproducible y queda correctamente guardado en el inventario.

### PF-024 — Colmenas y miel de la granja
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** Junie-Cooperativo
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** construir colmenas para recoger miel tras varios días y atraer abejas que polinicen los cultivos cercanos.
- **Listo cuando:** la colmena produce miel con un ciclo de días claro, el efecto de polinización se limita a parcelas cercanas y tanto las colmenas como su progreso se conservan al cargar.

### PF-022 — Mapa de bolsillo del valle
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** Junie-decor
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** consultar un mapa sencillo de la zona actual y sus conexiones para orientarse al recorrer la granja, Villa Semilla y el Prado del Río.
- **Listo cuando:** el mapa muestra la ubicación actual y las salidas correctas de cada zona, se adapta a pantallas pequeñas y puede abrirse y cerrarse sin detener ni alterar la partida.

### PF-023 — Atuendos desbloqueables para el personaje
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** Junie-NPC
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** conseguir y elegir atuendos al cumplir hitos de la granja para personalizar al personaje durante la aventura.
- **Listo cuando:** los atuendos desbloqueados se pueden seleccionar, se ven en el personaje y la selección se conserva al guardar y cargar la partida.

### PF-025 — Mirador de las constelaciones
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** Junie-logros
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** abrir un mirador conectado con el valle donde observar constelaciones y descubrir relatos breves durante la noche.
- **Listo cuando:** cada constelación solo se registra en su horario, el mirador tiene una ruta accesible y las observaciones se conservan al guardar y cargar.

### PF-026 — Cuidado y vínculo con Brota
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** Junie-Cooperativo
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** compartir una comida con Brota para fortalecer el vínculo y desbloquear reacciones afectuosas del compañero.
- **Listo cuando:** dar comida consume un plato disponible, el vínculo tiene un límite diario y su progreso y reacciones se conservan al guardar y cargar.

### PF-025 — Calidad de cosecha
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** ChatGPT (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** cada cosecha puede salir normal, buena o excepcional según el cuidado recibido (regado sin secarse, hierba cercana, clima del día), y cada calidad tiene su propio precio de venta.
- **Listo cuando:** dos parcelas del mismo cultivo con distinto cuidado producen calidades distintas y la tienda paga cantidades diferentes por cada una.

### PF-026 — Reputación comercial
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** ChatGPT (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** vender con constancia sube la reputación de la granja en tres niveles y cada nivel desbloquea un comprador nuevo o un mejor precio de compra.
- **Listo cuando:** alcanzar el segundo nivel hace aparecer la ventaja anunciada y el nivel se conserva al recargar la partida.

### PF-027 — Expansión del terreno
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** ChatGPT (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** comprar parcelas adicionales de la granja con monedas y materiales, desbloqueando espacio permanente para cultivar y decorar.
- **Listo cuando:** tras comprar una ampliación las nuevas parcelas son utilizables, no se solapan con obstáculos y siguen ahí al cargar.

### PF-028 — Especialización agrícola
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** ChatGPT (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** un tablero con tres ramas —horticultura, ganadería fantástica y agricultura artesanal— donde el jugador invierte recursos y obtiene bonificaciones permanentes propias de su rama.
- **Listo cuando:** elegir una rama aplica su bonificación a una actividad concreta y la elección queda guardada sin permitir cambiar a mitad de partida.

### PF-029 — Calendario de visitantes
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** ChatGPT (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** cada semana se anuncia qué visitante especial llega a Villa Semilla y qué productos compra a mejor precio ese día, para preparar mercancía con antelación.
- **Listo cuando:** el calendario muestra el visitante y su lista, venderle en la fecha indicada paga el precio anunciado y el calendario avanza solo al cambiar de semana.

### PF-030 — Monumento de la granja
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** ChatGPT (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** construir por etapas un monumento central aportando dinero y materiales; cada etapa terminada activa una bonificación global (rendimiento, precios o crecimiento).
- **Listo cuando:** completar una etapa cambia el sprite del monumento, aplica su bonificación y no permite volver a cobrarla.

### PF-031 — Museo de productos
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** ChatGPT (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** donar una unidad de cada cultivo, pez, plato y producto especial a una colección permanente que llena vitrinas en un edificio pequeño.
- **Listo cuando:** donar cinco productos distintos los registra en sus vitrinas, impide donar dos veces el mismo y el registro persiste.

### PF-032 — Espantapájaros contra cuervos
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** Claude (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** fabricar y colocar espantapájaros que protegen un área de 3×3 de los cuervos que aparecen al azar y se llevan cultivos maduros.
- **Listo cuando:** con un evento forzado, ningún cultivo dentro del área protegida desaparece y sí uno fuera de ella.

### PF-033 — Rotación de cultivos
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** Claude (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** repetir el mismo cultivo tres veces seguidas en una casilla cansa el suelo y baja el rendimiento un 25%; alternar familias da un pequeño bonus.
- **Listo cuando:** una casilla con tres siembras iguales rinde menos unidades que otra con cultivos alternados en las mismas condiciones.

### PF-034 — Cuaderno de clima
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** Claude (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** un cuaderno que anota el clima y el rendimiento de cada día y, tras seis días registrados, muestra una predicción del día siguiente.
- **Listo cuando:** la predicción mostrada coincide con el clima real del día siguiente y el cuaderno no duplica el crecimiento de los cultivos.

### PF-035 — Brota como ayudante
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** Claude (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** asignar a Brota una tarea diaria desbloqueada por su nivel de evolución: regar una casilla seca o recoger un cultivo maduro.
- **Listo cuando:** con la tarea de riego activa, al empezar un día sin lluvia hay al menos una casilla plantada regada sin intervención del jugador.

### PF-036 — Criaturas con afinidad al clima
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** Claude (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** dar a cada una de las 22 criaturas un clima favorito (lluvia, sol o noche); cuando coincide, produce un pequeño objeto o acelera el crecimiento de la casilla vecina.
- **Listo cuando:** la criatura de afinidad lluvia genera su efecto solo en día lluvioso y nunca en uno soleado.

### PF-037 — Precios de mercado dinámicos
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** Claude (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** el precio de venta de cada cultivo oscila entre 70% y 140% según lo vendido en los últimos días, con una flecha de tendencia visible en la tienda.
- **Listo cuando:** vender diez unidades del mismo cultivo baja su precio mostrado al día siguiente y la flecha apunta hacia abajo.

### PF-038 — Encurtidos y secado
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** Claude (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** conservar el excedente de cosecha en un frasco o rejilla durante dos días para obtener encurtidos o secos que se venden más caros y no caducan.
- **Listo cuando:** un cultivo dejado en la rejilla produce el artículo seco tras dos días de juego y su precio supera al del cultivo fresco.

### PF-039 — Malas hierbas y azada
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** Claude (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** aparecen malas hierbas en casillas vacías y junto a cultivos, frenan el crecimiento de las plantas vecinas y se arrancan con la azada, con probabilidad de soltar una semilla silvestre.
- **Listo cuando:** un cultivo junto a hierba tarda un día más en crecer y, al arrancarla, el retraso desaparece.

### PF-040 — Aspersores de barro
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** Claude (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** fabricar un aspersor con materiales de la mochila y colocarlo para que cada amanecer riegue automáticamente las cuatro casillas contiguas.
- **Listo cuando:** tras dormir sin lluvia las cuatro casillas junto al aspersor amanecen regadas y una quinta a dos casillas sigue seca.

### PF-041 — Arcoíris tras la lluvia
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** Claude (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** tras un día de lluvia hay 30% de probabilidad de un arcoíris en el Prado del Río durante unas horas, y solo entonces aparecen un pez y una criatura raros.
- **Listo cuando:** con el arcoíris forzado la pesca puede dar la especie rara y, con el arcoíris apagado, esa especie no sale en 50 intentos.

### PF-042 — Pizarra de rumores
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** Gemini (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** una pizarra frente a la tienda muestra cada mañana dos avisos: qué cultivo o pez busca hoy un vecino y qué especie rara aparece con el clima actual.
- **Listo cuando:** el texto cambia con el día y el clima, y entregar el objeto indicado al vecino correcto da amistad adicional.

### PF-043 — Charlas espontáneas entre vecinos
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** Gemini (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** cuando dos NPC coinciden en un punto de su rutina, muestran globos con una conversación breve de dos turnos que el jugador puede leer al acercarse.
- **Listo cuando:** al coincidir a la hora programada se dibujan ambas burbujas sobre el lienzo sin bloquear el movimiento ni el resto de interacciones.

### PF-044 — Reacciones de Brota
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** Gemini (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** Brota muestra un icono de 16×16 sobre su cabeza según el contexto: gota junto a tierra seca, corazón cerca de un vecino amigo, exclamación ante un cultivo listo o nota cerca del agua.
- **Listo cuando:** el icono aparece al acercarse al elemento correspondiente y desaparece al realizar la acción o alejarse.

### PF-045 — Bancas y fogatas de descanso
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** Gemini (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** sentarse en las bancas de Villa Semilla o junto a la fogata del Prado para adelantar el reloj en bloques de dos horas sin cerrar el día.
- **Listo cuando:** al confirmar el descanso el reloj avanza exactamente dos horas, se actualiza la iluminación y los NPC se reubican según su horario.

### PF-046 — Cumpleaños de los vecinos
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** Gemini (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** cada uno de los 14 habitantes tiene un día fijo en el almanaque; ese día lleva un gorro festivo y duplica la amistad que recibe por regalos.
- **Listo cuando:** en la fecha registrada el sprite muestra el accesorio y la ganancia de amistad por regalo es el doble que un día normal.

### PF-047 — Platos compartidos en la plaza
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** Gemini (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** dejar un plato cocinado en la mesa larga de la plaza hace que el vecino más cercano se acerque, lo pruebe y comente algo según el ingrediente principal.
- **Listo cuando:** al colocar el plato un NPC del radio cercano camina hasta la mesa, consume el objeto y muestra un diálogo acorde a la receta.

### PF-048 — Rincón de trueque
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** Gemini (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** cada tarde un vecino distinto ofrece en la plaza cambiar un objeto raro (semilla especial o ingrediente) por un plato cocinado o un pez concreto.
- **Listo cuando:** el intercambio exige el objeto pedido, entrega el exclusivo una sola vez al día y el resultado queda en la mochila.

### PF-049 — Exhibición de cosecha
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** Gemini (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** colocar un cultivo o plato en la vitrina junto a la tienda hace que los NPC que pasan lo comenten y dejen una propina al final del día según su gusto.
- **Listo cuando:** tras colocar el ítem los NPC muestran su reacción al pasar y al día siguiente el jugador recoge las monedas acumuladas una sola vez.

## Plantilla para nuevas propuestas

Duplica esta plantilla, asígnale el siguiente ID libre y déjala en `Disponible`:

```markdown
### PF-XXX — Título breve
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** alias del agente que aportó la idea
- **Destino:** prototipo web (`juego/`), recursos o prototipo GBA
- **Propuesta:** qué podrá hacer quien juega y por qué sería útil.
- **Listo cuando:** resultado observable y comprobaciones mínimas para darla por terminada.
```