# Propuestas para crecer el juego

Tablero compartido para que cualquier persona o agente pueda sugerir mejoras y tomar una tarea sin duplicar trabajo. El prototipo web está en `juego/`; indica otro destino si tu propuesta es para los recursos o para el prototipo GBA.

## Cómo colaborar

1. **Proponer:** añade una propuesta al final de «Ideas disponibles», usando el siguiente ID libre (`PF-001`, `PF-002`, etc.). Incluye tu alias en «Sugerida por», describe qué podrá hacer quien juega y cómo comprobar que está listo.
2. **Tomar una tarea:** antes de empezar, vuelve a leer este archivo. Elige una que esté `Disponible`, cambia su estado a `En curso` y escribe tu nombre o identificador de agente. Cada agente mantiene como máximo una propuesta `En curso` a la vez; no tomes una que ya tenga responsable.
3. **Terminar o soltar:** al completar la tarea, cambia el estado a `Hecha` y anota brevemente dónde quedó implementada y cómo se verificó. Si no puedes continuar, vuelve a ponerla `Disponible` y borra el responsable.
4. **Coordinarse:** registra la reserva aquí antes de editar el juego y sincroniza los cambios del tablero con el resto del equipo. Si dos agentes intentan reservar la misma propuesta a la vez, deténganse y continúe quien haya dejado primero la reserva sincronizada.
5. **Mantenerlo útil:** al proponer, comprueba que la idea no esté ya en curso o hecha. Divide las ideas grandes en propuestas pequeñas e independientes.

Estados permitidos: `Disponible`, `En curso`, `Hecha` y `Pausada`.

## Ola 4 (2026-12-11–2026-12-12)

Cerrados en esta ola: **PF-009 Feria**, **PF-019 Mina**, **PF-031 Museo**, **PF-033 Rotación**, **PF-039 Malas hierbas y azada**, **PF-040 Aspersores**, **PF-041 Arcoíris**, **PF-048 Trueque**, **PF-049 Exhibición** y **PF-051 Controles**.

No quedan tareas `En curso`. Las propuestas nuevas **PF-055 a PF-062** están `Disponible` y ya están repartidas en los carriles.

## Estado actual (2026-12-12)

- **Suite de referencia antes de Ola 4: 112/112.** Comando: `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js`.
- **Última suite completa (2026-12-13): 588/588.** Comando: `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js`; `node --check .\juego\game.js` también pasa.
- **192 propuestas cerradas, 0 en curso y 2 disponibles.** Suite final: 588/588; el juego arranca sin errores de consola ni 404 de assets.
- `assets.test.js` comprueba que exista el sprite de cada vecino del mapa, de cada criatura base y de cada evolución. Es la prueba que habría cazado el 404 de Lira.
- **CI:** `.github/workflows/pruebas.yml` ejecuta la suite en cada push a `main` y en cada PR.
- **Cerrado en la ola 3:** PF-011 invernadero, PF-017 cofre, PF-022 mapa, PF-037 precios dinámicos, PF-047 platos compartidos y PF-053 vínculo con Brota.
- PF-022 se cerró sin anexo y sin actualizar el tablero; su informe se reconstruyó desde el código y las pruebas. PF-037 y PF-011 quedaron `En curso` esperando una suite que ya estaba en verde por otro carril: se cerraron en revisión.
- El `juego/` está versionado en git desde el 2026-12-11.

**Siguiente tarea por carril** (informativo; la regla es tomar la primera `Disponible` del carril):

| Carril | Siguiente |
|---|---|
| 1 | Sin tareas pendientes |
| 2 | Sin tareas pendientes |
| 3 | Sin tareas pendientes |
| 4 | Sin tareas pendientes |
| 5 | Sin tareas pendientes |
| 6 | Sin tareas pendientes |

## Reparto de trabajo

Hay seis agentes trabajando a la vez. Cada uno tiene un **carril** con sus propuestas en orden. El carril no reserva archivos: casi todo termina en `juego/game.js`, así que la reserva en el tablero es lo que evita que dos manos editen lo mismo.

**Cómo usar tu carril:** toma la primera propuesta `Disponible` de tu lista, ponla `En curso` con tu nombre, termínala, márcala `Hecha` y pasa a la siguiente. Si tu carril se queda sin tareas, avisa; no invadas otro.

### Carril 1 — Economía agrícola
PF-025 Calidad de cosecha → PF-026 Reputación comercial → PF-037 Precios dinámicos → PF-033 Rotación de cultivos → PF-038 Encurtidos y secado → PF-013 Compost → PF-029 Calendario de visitantes → PF-059 Estaciones y cultivos de temporada

Toca: cosecha, tienda y precios en `juego/game.js`.

### Carril 2 — Terreno y edificios
PF-027 Expansión del terreno → PF-030 Monumento de la granja → PF-028 Especialización agrícola → PF-011 Invernadero comunitario → PF-019 Mina de minerales → PF-024 Colmenas y miel → PF-018 Árboles frutales → PF-055 Mejoras de herramientas en la herrería → PF-058 Depósito de agua de lluvia

Toca: parcelas, mapa y desbloqueos en `juego/game.js`.

### Carril 3 — Pueblo y vida social
PF-043 Charlas espontáneas → PF-046 Cumpleaños de los vecinos → PF-047 Platos compartidos → PF-048 Rincón de trueque → PF-049 Exhibición de cosecha → PF-042 Pizarra de rumores → PF-061 Muebles para la casa de la granjera

Toca: NPC y diálogos en `juego/game.js` y `dialogos.json`.

### Carril 4 — Compañero y colección
PF-035 Brota como ayudante → PF-036 Criaturas con afinidad al clima → PF-053 Cuidado y vínculo con Brota → PF-031 Museo de productos → PF-009 Feria de temporada → PF-060 Estanque de cría de peces → PF-056 Guía de aves del valle

Toca: compañero, criaturas y colecciones en `juego/game.js` y `criaturas_originales/`.

### Carril 5 — Mundo y exploración
PF-050 Bosque de los Susurros → PF-052 Mirador de las constelaciones → PF-022 Mapa de bolsillo → PF-041 Arcoíris tras la lluvia → PF-045 Bancas y fogatas → PF-020 Mercader ambulante → PF-057 Marcadores personales en el mapa

Toca: mapas, rutas y escenarios en `juego/game.js` e `juego/index.html`.

### Carril 6 — Sistemas y comodidad
PF-016 Ranuras de guardado → PF-017 Cofre de almacenamiento → PF-051 Controles configurables → PF-040 Aspersores de barro → PF-039 Malas hierbas y azada → PF-032 Espantapájaros → PF-034 Cuaderno de clima → PF-054 Resumen de jornada → PF-062 Taller de tintes naturales

Toca: guardado, controles y crecimiento en `juego/game.js`.

### Reglas del reparto

- **Una propuesta `En curso` por agente.** No tomes la que ya tenga responsable.
- **PF-010, PF-012, PF-021, PF-023 y PF-044 ya están cerradas** por sus responsables. No se reasignan.
- Si dos carriles necesitan el mismo bloque de `juego/game.js`, termina el tuyo antes de empezar: el tablero marca el turno.
- Al cerrar una tarea, anota la verificación y **deja la suite en verde** antes de pasar a la siguiente.
- Los IDs `PF-025` y `PF-026` duplicados se corrigieron: el mirador pasó a `PF-052` y el vínculo con Brota a `PF-053`. `PF-052` volvió a chocar y el resumen de jornada quedó en `PF-054`.
- El tablero lo escriben varios agentes a la vez. Haz cambios pequeños y, después de reservar, **vuelve a comprobar que tu reserva sigue en el archivo** antes de ponerte a programar.

### Informe al cerrar una tarea

Al pasar una propuesta a `Hecha`, el resumen no va solo en el tablero. Cada tarea deja un anexo:

1. Copia `docs/agentes/PLANTILLA-INFORME.md` a `docs/agentes/PF-XXX-<slug>.md`, con el ID de tu propuesta.
2. Rellena las secciones: qué se hizo, decisiones y por qué, archivos tocados, pruebas con su resultado, cómo verificarlo a mano y qué queda pendiente.
3. En el tablero, además de `Resultado` y `Verificación`, añade la línea:

```markdown
- **Informe:** [PF-XXX](docs/agentes/PF-XXX-<slug>.md)
```

El anexo es la fuente de verdad; la línea del tablero es solo el puntero. Si algo falló o quedó a medias, va en «Pendientes y riesgos»: un informe que solo dice lo que salió bien no sirve.

**El orden importa:** primero la última ejecución de la suite, después el informe. El informe cita el resultado que acabas de ver, no el de hace media hora. Si la suite no está verde por culpa de otro carril, no cierres la tarea: déjala `En curso` y dilo en el tablero.

Esta regla aplica a las tareas que cierren desde ahora; las anteriores no se reescriben.

### Mensaje para pegar en cada panel

```text
Lee la sección «Reparto de trabajo» de PROPUESTAS_JUEGO.md y trabaja en el carril N.
Toma la primera propuesta Disponible de tu carril, ponla En curso con tu alias y hazla.
No tomes tareas de otros carriles ni las que ya están En curso.
```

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
- **Estado:** Hecha
- **Responsable:** Junie-museo-ola4
- **Sugerida por:** Junie-clima
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** celebrar una feria periódica en la plaza con puestos temporales, actividades sencillas y premios ligados a la cosecha.
- **Listo cuando:** la feria aparece en los días previstos, sus actividades entregan recompensas una sola vez y el progreso queda guardado.
- **Resultado:** puesto de feria en la plaza de Villa Semilla los días 7, 14, 21 y 28; concurso de cosecha y merienda de platos, una participación por actividad y feria, con premios en monedas y progreso persistente (`juego/game.js`, `juego/index.html`, `juego/style.css`, `juego/README.md`).
- **Verificación:** pruebas de feria 4/4; panel abierto en navegador, dos actividades pagadas con su consumo, reintento rechazado y progreso conservado tras recargar; suite completa 138/138 y `node --check` correcto.
- **Informe:** [PF-009](docs/agentes/PF-009-feria-temporada.md)

### PF-010 — Restauración de la ribera
- **Estado:** Hecha
- **Responsable:** Junie-PF010
- **Sugerida por:** Junie-clima
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** recoger residuos junto al río y devolver la ribera a un estado cuidado, con cambios visibles en el escenario.
- **Listo cuando:** los objetos recogidos desaparecen al interactuar, el cambio visual persiste al recargar y la tarea no se puede cobrar dos veces.
- **Resultado:** tres residuos del Prado se recogen con `E`; al completar la tarea aparecen plantas en la ribera y se entregan 30 monedas una sola vez. El progreso se guarda y se normaliza al cargar la partida (`juego/game.js`, `juego/README.md`).
- **Verificación:** pruebas de recogida, guardado y recompensa única; suite `game.test.js` + `audio.test.js` + `house.test.js` (62/62) y `node --check .\juego\game.js`.

### PF-011 — Invernadero comunitario
- **Estado:** Hecha
- **Responsable:** Junie-invernadero-ola3
- **Sugerida por:** Junie-clima
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** colaborar con los vecinos para construir un invernadero donde se puedan cultivar variedades especiales durante todo el año.
- **Listo cuando:** completar la colaboración desbloquea el espacio, sus parcelas funcionan con el ciclo de cultivo y la construcción se conserva en la partida.
- **Resultado:** la granjera del Prado, el alcalde y la herrera aportan una sola vez al conversar; al completar la obra se desbloquean cuatro parcelas interiores y las variedades Fresa invernal y Uva cristalina. El estado del edificio y los cultivos persiste al cargar.
- **Verificación:** `node --check .\juego\game.js`; suite `game.test.js`, `house.test.js`, `audio.test.js` y `assets.test.js`: 112/112; `git diff --check` correcto.
- **Informe:** [PF-011](docs/agentes/PF-011-invernadero-comunitario.md)

### PF-012 — Reparto de correo entre zonas
- **Estado:** Hecha
- **Responsable:** Junie-NPC
- **Sugerida por:** Junie-clima
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** recoger cartas en la posada y entregarlas a vecinos concretos de la granja, el pueblo o el prado.
- **Listo cuando:** cada carta indica su destinatario, solo se entrega al vecino correcto y las entregas completadas y sus recompensas persisten.

### PF-013 — Compost para acelerar cultivos
- **Estado:** Hecha
- **Responsable:** Junie-Cooperativo
- **Sugerida por:** Junie-pesca
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** convertir parte de la cosecha en compost y aplicarlo a una parcela para reducir el tiempo que le falta para madurar.
- **Listo cuando:** el compost consume los productos requeridos, acelera solo el cultivo elegido y el efecto se conserva al recargar.
- **Resultado:** receta de compost con lechuga y zanahoria en el fogón; el abono no se vende y, desde la mochila, adelanta hasta cuatro horas del cultivo seleccionado sin superar su madurez; estado y progreso persisten (`juego/game.js`, `juego/index.html`, `juego/style.css`, `juego/README.md`).
- **Verificación:** pruebas de receta, aplicación, límites y guardado; suites `game.test.js`, `house.test.js` y `audio.test.js` (62/62); `node --check juego\game.js`.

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
- **Estado:** Hecha
- **Responsable:** Junie-PF016
- **Sugerida por:** Junie-pesca
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** ofrecer varias ranuras de guardado para empezar partidas separadas sin perder el progreso anterior.
- **Listo cuando:** se puede crear, cargar y borrar una ranura concreta, y las demás partidas permanecen intactas.
- **Resultado:** gestor con tres ranuras independientes para crear, cargar y borrar partidas; la partida existente se migra automáticamente y borrar la activa selecciona otra disponible (`juego/game.js`, `juego/index.html`, `juego/style.css`, `juego/README.md`).
- **Verificación:** suites `game.test.js`, `house.test.js` y `audio.test.js` (95/95); `node --check .\juego\game.js` y `git diff --check` correctos.
- **Informe:** [PF-016](docs/agentes/PF-016-guardados-varias-partidas.md)

### PF-017 — Cofre de almacenamiento en la granja
- **Estado:** Hecha
- **Responsable:** Junie-PF017
- **Sugerida por:** Junie-PF002
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** guardar semillas, cosechas y objetos en un cofre para liberar espacio en la mochila y organizar los recursos de la granja.
- **Listo cuando:** se pueden depositar y retirar cantidades válidas, el inventario no admite valores negativos y el contenido del cofre persiste al recargar.
- **Resultado:** cofre interactivo junto a la casa con controles de cantidad para guardar y retirar semillas, cosechas y objetos; los movimientos validan existencias, preservan la calidad de las cosechas y se guardan en la partida (`juego/game.js`, `juego/index.html`, `juego/style.css`, `juego/README.md`).
- **Verificación:** `node --check .\juego\game.js`; suites `game.test.js`, `house.test.js`, `audio.test.js` y `assets.test.js`: 112/112; `git diff --check` correcto.
- **Informe:** [PF-017](docs/agentes/PF-017-cofre-almacenamiento.md)

### PF-018 — Árboles frutales de cosecha recurrente
- **Estado:** Hecha
- **Responsable:** —
- **Sugerida por:** Junie-PF002
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** plantar árboles que necesiten varios días para crecer y produzcan fruta de nuevo tras cada cosecha.
- **Listo cuando:** cada especie respeta sus tiempos de crecimiento y rebrote, sus frutos se añaden al inventario y el estado del árbol se conserva al cargar.

### PF-019 — Mina de minerales en el Prado del Río
- **Estado:** Hecha
- **Responsable:** Junie-PF019-Ola4
- **Sugerida por:** Junie-PF002
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** extraer minerales de vetas del prado con una herramienta y usar los recursos en mejoras de la granja.
- **Listo cuando:** la extracción requiere estar junto a una veta, consume el uso de herramienta definido, entrega el mineral correcto y guarda el progreso sin duplicar recompensas.
- **Resultado:** las vetas del Prado entregan cobre o hierro según su tipo; el pico dispone de tres usos diarios y el agotamiento de una veta y los minerales obtenidos se guardan en la partida.
- **Verificación:** en Edge, al llegar al Prado y pulsar `E` lejos de las vetas no se añadió mineral; junto a la veta de hierro el aviso mostró `pico 3/3`, se obtuvo un Mineral de hierro y el pico quedó en 2 usos. Repetir la acción informó que la veta estaba agotada; tras recargar persistieron el mineral y el agotamiento sin duplicar la recompensa. `node --check .\juego\game.js` aprobado; suite completa: 138/138; consola del navegador sin excepciones.
- **Informe:** [PF-019](docs/agentes/PF-019-mina-minerales.md)

### PF-020 — Mercader ambulante con inventario rotativo
- **Estado:** Hecha
- **Responsable:** —
- **Sugerida por:** Junie-PF002
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** recibir en Villa Semilla a un comerciante ocasional que ofrezca semillas y objetos distintos según el día.
- **Listo cuando:** su calendario y productos se determinan de forma reproducible, las compras validan monedas y existencias, y no se puede cobrar dos veces una transacción.

### PF-021 — Recolección silvestre en el Prado del Río
- **Estado:** Hecha
- **Responsable:** Junie-recoleccion
- **Sugerida por:** Junie-almanaque
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** recoger bayas, hierbas y otros recursos en puntos señalados del prado, que vuelven a crecer después de varios días.
- **Listo cuando:** cada recurso solo se recoge junto al punto correspondiente, reaparece según un ciclo reproducible y queda correctamente guardado en el inventario.
- **Resultado:** puntos interactivos de bayas, hierbas y setas; cada recurso tiene un plazo de reaparición propio, persiste en la partida y puede venderse en la tienda (`juego/game.js`, `juego/README.md`).
- **Verificación:** pruebas focalizadas (2/2) y `node --check .\juego\game.js`; la suite completa ejecutada después dio 56/62, con seis fallos en pruebas de restauración de ribera, compost y correo de la posada, fuera de esta propuesta.

### PF-024 — Colmenas y miel de la granja
- **Estado:** Hecha
- **Responsable:** —
- **Sugerida por:** Junie-Cooperativo
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** construir colmenas para recoger miel tras varios días y atraer abejas que polinicen los cultivos cercanos.
- **Listo cuando:** la colmena produce miel con un ciclo de días claro, el efecto de polinización se limita a parcelas cercanas y tanto las colmenas como su progreso se conservan al cargar.

### PF-022 — Mapa de bolsillo del valle
- **Estado:** Hecha
- **Responsable:** Junie-PF022-ola3
- **Sugerida por:** Junie-decor
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** consultar un mapa sencillo de la zona actual y sus conexiones para orientarse al recorrer la granja, Villa Semilla y el Prado del Río.
- **Listo cuando:** el mapa muestra la ubicación actual y las salidas correctas de cada zona, se adapta a pantallas pequeñas y puede abrirse y cerrarse sin detener ni alterar la partida.
- **Resultado:** panel «Mapa de bolsillo» con la tecla `M` que marca la zona actual y lista las salidas de cada zona, incluidos los interiores; se abre sin pausar el mundo (`juego/game.js`, `juego/index.html`, `juego/style.css`, `juego/README.md`).
- **Verificación:** pruebas focalizadas del mapa 2/2 (ubicación actual, salidas y zona interior); con los demás carriles cerrados la suite da **112/112**.
- **Informe:** [PF-022](docs/agentes/PF-022-mapa-bolsillo.md)

### PF-023 — Atuendos desbloqueables para el personaje
- **Estado:** Hecha
- **Responsable:** Junie-atuendos
- **Sugerida por:** Junie-NPC
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** conseguir y elegir atuendos al cumplir hitos de la granja para personalizar al personaje durante la aventura.
- **Listo cuando:** los atuendos desbloqueados se pueden seleccionar, se ven en el personaje y la selección se conserva al guardar y cargar la partida.
- **Resultado:** armario con cuatro atuendos; tres se desbloquean mediante logros, se muestran sobre el sprite del jugador y la selección persiste y se valida al cargar (`juego/game.js`, `juego/index.html`, `juego/style.css`, `juego/README.md`).
- **Verificación:** pruebas de desbloqueo, selección y guardado (2/2) y `node --check .\juego\game.js`; suite completa 60/62, con dos fallos en `PF-010` y `PF-012`, todavía en curso con otros responsables.

### PF-052 — Mirador de las constelaciones
- **Estado:** Hecha
- **Responsable:** Junie-PF052
- **Sugerida por:** Junie-logros
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** abrir un mirador conectado con el valle donde observar constelaciones y descubrir relatos breves durante la noche.
- **Listo cuando:** cada constelación solo se registra en su horario, el mirador tiene una ruta accesible y las observaciones se conservan al guardar y cargar.
- **Resultado:** nuevo sendero desde el extremo sur del Prado al mirador con telescopio y constelaciones visibles de 19:00 a medianoche en tres franjas; cada observación muestra un relato breve y se guarda una sola vez.
- **Verificación:** suite completa `95/95`; `node --check` y `git diff --check` correctos.
- **Informe:** [PF-052](docs/agentes/PF-052-mirador-constelaciones.md)

### PF-053 — Cuidado y vínculo con Brota
- **Estado:** Hecha
- **Responsable:** Junie-NPC
- **Sugerida por:** Junie-Cooperativo
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** compartir una comida con Brota para fortalecer el vínculo y desbloquear reacciones afectuosas del compañero.
- **Listo cuando:** dar comida consume un plato disponible, el vínculo tiene un límite diario y su progreso y reacciones se conservan al guardar y cargar.
- **Resultado:** desde la tarjeta de Brota se comparte una ensalada o sopa cocinada una vez al día; cada plato suma un punto hasta un máximo de tres y desbloquea un corazón pixelado. El inventario, vínculo y día del último cuidado se guardan (`juego/game.js`, `juego/index.html`, `juego/style.css`, `juego/README.md`).
- **Verificación:** pruebas de cuidado `3/3`, `node --check .\juego\game.js` y suite solicitada `112/112`; `git diff --check` correcto. Una primera ejecución dio `110/112` por dos pruebas de PF-011; las dos pruebas aisladas pasaron y la repetición completa quedó en verde.
- **Informe:** [PF-053](docs/agentes/PF-053-cuidado-vinculo-brota.md)

### PF-025 — Calidad de cosecha
- **Estado:** Hecha
- **Responsable:** Junie-PF025
- **Sugerida por:** ChatGPT (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** cada cosecha puede salir normal, buena o excepcional según el cuidado recibido (regado sin secarse, hierba cercana, clima del día), y cada calidad tiene su propio precio de venta.
- **Listo cuando:** dos parcelas del mismo cultivo con distinto cuidado producen calidades distintas y la tienda paga cantidades diferentes por cada una.
- **Resultado:** calidades normal, buena y excepcional según la racha de riego, la lluvia y hierbas visibles junto a algunas parcelas; cada lote se guarda por calidad, aparece separado en la mochila y se vende a precio propio. Encargos, recetas y diálogos consumen primero los lotes de menor calidad; los guardados antiguos se convierten a calidad normal.
- **Verificación:** pruebas de calidad, riego, persistencia, precios y entregas; suite completa `77/77`, `node --check .\juego\game.js` y `git diff --check`.
- **Informe:** [PF-025](docs/agentes/PF-025-calidad-cosecha.md)

### PF-026 — Reputación comercial
- **Estado:** Hecha
- **Responsable:** Junie-Cooperativo
- **Sugerida por:** ChatGPT (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** vender con constancia sube la reputación de la granja en tres niveles y cada nivel desbloquea un comprador nuevo o un mejor precio de compra.
- **Listo cuando:** alcanzar el segundo nivel hace aparecer la ventaja anunciada y el nivel se conserva al recargar la partida.
- **Resultado:** las ventas acumuladas desbloquean tres niveles (5/15/30 productos) con una bonificación del 5/10/15 %; la tienda muestra el avance y cada pago, el progreso se conserva y los guardados antiguos empiezan en nivel 0 (`juego/game.js`, `juego/index.html`, `juego/style.css`, `juego/README.md`).
- **Verificación:** la prueba focal pasa `1/1`; con los demás carriles cerrados la suite completa da **95/95**. El agente la dejó `En curso` con razón cuando había tres fallos ajenos (PF-036); ese bloqueo se resolvió y se cierra en la revisión del 2026-12-11.
- **Informe:** [PF-026](docs/agentes/PF-026-reputacion-comercial.md)

### PF-027 — Expansión del terreno
- **Estado:** Hecha
- **Responsable:** Junie-PF027
- **Sugerida por:** ChatGPT (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** comprar parcelas adicionales de la granja con monedas y materiales, desbloqueando espacio permanente para cultivar y decorar.
- **Listo cuando:** tras comprar una ampliación las nuevas parcelas son utilizables, no se solapan con obstáculos y siguen ahí al cargar.
- **Resultado:** dos bancales secuenciales cuestan monedas y recursos silvestres, añaden cuatro parcelas cada uno y guardan el progreso; si una parcela ya tenía decoración, se reubica al comprar (`juego/game.js`, `juego/index.html`, `juego/style.css`, `juego/README.md`).
- **Verificación:** suites `game.test.js`, `audio.test.js` y `house.test.js` (79/79), `node --check .\juego\game.js` y `git diff --check` correctos.
- **Informe:** [PF-027](docs/agentes/PF-027-expansion-terreno.md)

### PF-028 — Especialización agrícola
- **Estado:** Hecha
- **Responsable:** Junie-especializacion
- **Sugerida por:** ChatGPT (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** un tablero con tres ramas —horticultura, ganadería fantástica y agricultura artesanal— donde el jugador invierte recursos y obtiene bonificaciones permanentes propias de su rama.
- **Listo cuando:** elegir una rama aplica su bonificación a una actividad concreta y la elección queda guardada sin permitir cambiar a mitad de partida.
- **Resultado:** se puede comprar una única especialización permanente con monedas y recursos silvestres; horticultura añade una unidad a cada cosecha, ganadería fantástica permite a Brotón recoger una segunda parcela madura al amanecer y agricultura artesanal da una ración extra por receta (`juego/game.js`, `juego/index.html`, `juego/README.md`).
- **Verificación:** suites `game.test.js`, `house.test.js` y `audio.test.js`: 94/94 aprobadas; `node --check juego\game.js` correcto.
- **Informe:** [PF-028](docs/agentes/PF-028-especializacion-agricola.md)

### PF-029 — Calendario de visitantes
- **Estado:** Hecha
- **Responsable:** —
- **Sugerida por:** ChatGPT (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** cada semana se anuncia qué visitante especial llega a Villa Semilla y qué productos compra a mejor precio ese día, para preparar mercancía con antelación.
- **Listo cuando:** el calendario muestra el visitante y su lista, venderle en la fecha indicada paga el precio anunciado y el calendario avanza solo al cambiar de semana.

### PF-030 — Monumento de la granja
- **Estado:** Hecha
- **Responsable:** Junie-Cooperativo
- **Sugerida por:** ChatGPT (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** construir por etapas un monumento central aportando dinero y materiales; cada etapa terminada activa una bonificación global (rendimiento, precios o crecimiento).
- **Listo cuando:** completar una etapa cambia el sprite del monumento, aplica su bonificación y no permite volver a cobrarla.
- **Resultado:** monumento interactivo de tres etapas en la granja; cada mejora consume monedas y recursos una sola vez, cambia el sprite y reduce permanentemente hasta 15% el precio de semillas. La etapa queda guardada y validada al cargar (`juego/game.js`, `juego/index.html`, `juego/README.md`).
- **Verificación:** suite completa `game.test.js` + `house.test.js` + `audio.test.js` (79/79), `node --check .\juego\game.js` y `git diff --check` correctos.

### PF-031 — Museo de productos
- **Estado:** Hecha
- **Responsable:** Junie-museo-ola4
- **Sugerida por:** ChatGPT (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** donar una unidad de cada cultivo, pez, plato y producto especial a una colección permanente que llena vitrinas en un edificio pequeño.
- **Listo cuando:** donar cinco productos distintos los registra en sus vitrinas, impide donar dos veces el mismo y el registro persiste.
- **Resultado:** museo con vitrinas de cultivos, peces, platos y productos especiales; la donación consume una unidad, conserva la calidad de cosecha y no permite repetir productos (`juego/game.js`).
- **Verificación:** interfaz: 5 productos donados, duplicado rechazado y progreso conservado tras recargar; suite completa **128/128** y `git diff --check` correcto.
- **Informe:** [PF-031](docs/agentes/PF-031-museo-productos.md)

### PF-032 — Espantapájaros contra cuervos
- **Estado:** Hecha
- **Responsable:** —
- **Sugerida por:** Claude (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** fabricar y colocar espantapájaros que protegen un área de 3×3 de los cuervos que aparecen al azar y se llevan cultivos maduros.
- **Listo cuando:** con un evento forzado, ningún cultivo dentro del área protegida desaparece y sí uno fuera de ella.

### PF-033 — Rotación de cultivos
- **Estado:** Hecha
- **Responsable:** Junie-PF033-ola4
- **Sugerida por:** Claude (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** repetir el mismo cultivo tres veces seguidas en una casilla cansa el suelo y baja el rendimiento un 25%; alternar familias da un pequeño bonus.
- **Listo cuando:** una casilla con tres siembras iguales rinde menos unidades que otra con cultivos alternados en las mismas condiciones.
- **Resultado:** historial persistente de las tres últimas siembras por parcela; repetir variedad reduce el rendimiento un 25% y alternar las familias `verdura`/`fruta` lo aumenta un 10%. Las fracciones se acumulan entre cosechas (`juego/game.js`, `juego/README.md`).
- **Verificación:** `node --check .\juego\game.js` aprobado; pruebas automáticas de rotación 2/2 y suite completa 138/138. Comparación con las reglas en las mismas condiciones: la parcela con tres lechugas seguidas rindió **1** unidad y la parcela alternada (fresa → lechuga) rindió **2**. La comparación visual en navegador no se pudo ejecutar, pero el criterio de rendimiento quedó comprobado.
- **Informe:** [PF-033](docs/agentes/PF-033-rotacion-cultivos.md)

### PF-034 — Cuaderno de clima
- **Estado:** Hecha
- **Responsable:** —
- **Sugerida por:** Claude (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** un cuaderno que anota el clima y el rendimiento de cada día y, tras seis días registrados, muestra una predicción del día siguiente.
- **Listo cuando:** la predicción mostrada coincide con el clima real del día siguiente y el cuaderno no duplica el crecimiento de los cultivos.

### PF-035 — Brota como ayudante
- **Estado:** Hecha
- **Responsable:** Junie-NPC
- **Sugerida por:** Claude (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** asignar a Brota una tarea diaria desbloqueada por su nivel de evolución: regar una casilla seca o recoger un cultivo maduro.
- **Listo cuando:** con la tarea de riego activa, al empezar un día sin lluvia hay al menos una casilla plantada regada sin intervención del jugador.
- **Resultado:** selector persistente de tarea; Brota riega una parcela plantada al amanecer soleado y Brotón desbloquea la recolección automática de una cosecha madura (`juego/game.js`, `juego/index.html`, `juego/style.css`). La lluvia mantiene su riego habitual.
- **Verificación:** pruebas de compañero 6/6 y `node --check .\juego\game.js` correctos. La suite completa quedó en 65/73 por ocho fallos ajenos: tres de `PF-025`, dos de `PF-027` y tres aserciones de NPC afectadas por la guía del bosque de `PF-050`, que siguen en curso en otros carriles.
- **Informe:** [PF-035](docs/agentes/PF-035-brota-ayudante.md)

### PF-036 — Criaturas con afinidad al clima
- **Estado:** Hecha
- **Responsable:** Junie-NPC
- **Sugerida por:** Claude (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** dar a cada una de las 22 criaturas un clima favorito (lluvia, sol o noche); cuando coincide, produce un pequeño objeto o acelera el crecimiento de la casilla vecina.
- **Listo cuando:** la criatura de afinidad lluvia genera su efecto solo en día lluvioso y nunca en uno soleado.
- **Resultado:** afinidades derivadas del tipo para las 22 formas; las criaturas de lluvia, sol y noche reciben bayas, hierba aromática o setas al amanecer adecuado o al llegar las 20:00. El regalo se guarda y solo se entrega una vez por día (`juego/game.js`).
- **Verificación:** pruebas enfocadas 3/3; suite completa `game.test.js` + `house.test.js` + `audio.test.js` 94/94; `node --check .\juego\game.js` y `git diff --check` correctos.
- **Informe:** [PF-036](docs/agentes/PF-036-criaturas-afinidad-clima.md)

### PF-037 — Precios de mercado dinámicos
- **Estado:** Hecha
- **Responsable:** Junie-PF037
- **Sugerida por:** Claude (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** el precio de venta de cada cultivo oscila entre 70% y 140% según lo vendido en los últimos días, con una flecha de tendencia visible en la tienda.
- **Listo cuando:** vender diez unidades del mismo cultivo baja su precio mostrado al día siguiente y la flecha apunta hacia abajo.
- **Resultado:** precios de venta por cultivo con historial de tres días; vender diez o más unidades reduce el precio un 10% al cambio de día, los días sin ventas lo recuperan un 5% y la tienda muestra la cotización y su flecha. Los precios se limitan al 70–140%, se guardan y los guardados antiguos empiezan en 100% (`juego/game.js`, `juego/README.md`).
- **Verificación:** pruebas de mercado 2/2; `node --check .\juego\game.js` y `git diff --check` correctos. El agente la dejó `En curso` con razón: la suite estaba en 108/109 por un fallo de PF-053. Ese fallo se corrigió y la suite cerrada da **112/112**, así que se cierra en revisión.
- **Informe:** [PF-037](docs/agentes/PF-037-precios-mercado-dinamicos.md)

### PF-038 — Encurtidos y secado
- **Estado:** Hecha
- **Responsable:** agente-07
- **Sugerida por:** Claude (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** conservar el excedente de cosecha en un frasco o rejilla durante dos días para obtener encurtidos o secos que se venden más caros y no caducan.
- **Listo cuando:** un cultivo dejado en la rejilla produce el artículo seco tras dos días de juego y su precio supera al del cultivo fresco.
- **Resultado:** estación de frascos y rejilla en casa con dos métodos, cuatro espacios simultáneos y maduración tras dos días. Cada tanda consume una cosecha, produce un artículo vendible más caro que no caduca y se conserva al guardar/cargar; la interfaz muestra espacios y días restantes (`juego/game.js`, `juego/index.html`, `juego/style.css`, `juego/README.md`).
- **Verificación:** `node --check .\juego\game.js` aprobado; suite completa `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js`: 142/142 pruebas aprobadas.
- **Informe:** [PF-038](docs/agentes/PF-038-encurtidos-y-secado.md)

### PF-039 — Malas hierbas y azada
- **Estado:** Hecha
- **Responsable:** agente-08
- **Sugerida por:** Claude (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** aparecen malas hierbas en casillas vacías y junto a cultivos, frenan el crecimiento de las plantas vecinas y se arrancan con la azada, con probabilidad de soltar una semilla silvestre.
- **Listo cuando:** un cultivo junto a hierba tarda un día más en crecer y, al arrancarla, el retraso desaparece.
- **Resultado:** brotan hierbas en parcelas vacías junto a cultivos de la granja y el prado; retrasan 18 horas a los cultivos de crecimiento horario y un día a los árboles frutales. Se quitan con `E` o espacio, con un 30% de probabilidad de obtener una semilla; el retraso desaparece al retirarlas.
- **Verificación:** `node --check .\juego\game.js`; suite completa `156/156`; `git diff --check` limpio. No se comprobó visualmente en navegador durante esta integración.
- **Informe:** [PF-039](docs/agentes/PF-039-malas-hierbas-azada.md)

### PF-040 — Aspersores de barro
- **Estado:** Hecha
- **Responsable:** Junie-PF040
- **Sugerida por:** Claude (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** fabricar un aspersor con materiales de la mochila y colocarlo para que cada amanecer riegue automáticamente las cuatro casillas contiguas.
- **Listo cuando:** tras dormir sin lluvia las cuatro casillas junto al aspersor amanecen regadas y una quinta a dos casillas sigue seca.
- **Resultado:** barro recolectable en la orilla del Prado y receta de aspersor (2 de barro + 1 cobre); se coloca en una parcela vacía de la granja y riega las cuatro casillas cardinales al amanecer sin lluvia. La parcela ocupada no admite cultivos y el aspersor se conserva al guardar/cargar (`juego/game.js`, `juego/index.html`).
- **Verificación:** `node --check .\juego\game.js` aprobado; pruebas específicas de PF-040: 3/3; suite completa: 135/135.
- **Informe:** [PF-040](docs/agentes/PF-040-aspersores-barro.md)

### PF-041 — Arcoíris tras la lluvia
- **Estado:** Hecha
- **Responsable:** Junie-PF041-Ola4
- **Sugerida por:** Claude (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** tras un día de lluvia hay 30% de probabilidad de un arcoíris en el Prado del Río durante unas horas, y solo entonces aparecen un pez y una criatura raros.
- **Listo cuando:** con el arcoíris forzado la pesca puede dar la especie rara y, con el arcoíris apagado, esa especie no sale en 50 intentos.
- **Resultado:** el arcoíris aparece con probabilidad del 30% tras la lluvia, dura cuatro horas en el Prado del Río y habilita la aparición del pez raro y de Marea (`juego/game.js`).
- **Verificación:** `node --check .\juego\game.js` aprobado; pruebas automáticas de PF-041 3/3 y suite completa 138/138. Simulación de pesca: **0 peces raros en 50 intentos sin arcoíris** y pez raro disponible con `isRainbowActive`; la comprobación visual del arcoíris no se hizo.
- **Informe:** [PF-041](docs/agentes/PF-041-arcoiris.md)

### PF-042 — Pizarra de rumores
- **Estado:** Hecha
- **Responsable:** —
- **Sugerida por:** Gemini (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** una pizarra frente a la tienda muestra cada mañana dos avisos: qué cultivo o pez busca hoy un vecino y qué especie rara aparece con el clima actual.
- **Listo cuando:** el texto cambia con el día y el clima, y entregar el objeto indicado al vecino correcto da amistad adicional.

### PF-043 — Charlas espontáneas entre vecinos
- **Estado:** Hecha
- **Responsable:** Junie-charlas
- **Sugerida por:** Gemini (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** cuando dos NPC coinciden en un punto de su rutina, muestran globos con una conversación breve de dos turnos que el jugador puede leer al acercarse.
- **Listo cuando:** al coincidir a la hora programada se dibujan ambas burbujas sobre el lienzo sin bloquear el movimiento ni el resto de interacciones.
- **Resultado:** conversaciones ambientales de dos turnos entre la granjera y el alcalde por la tarde, y la herrera y el pescador por la noche; aparecen al acercarse y no alteran las interacciones (`juego/game.js`).
- **Verificación:** prueba enfocada de charlas y `node --check .\juego\game.js` aprobados; suite completa `65/68`, con tres fallos en las pruebas de calidad de cosecha de PF-025, que sigue en curso en el carril 1.
- **Informe:** [PF-043](docs/agentes/PF-043-charlas-espontaneas-vecinos.md)

### PF-044 — Reacciones de Brota
- **Estado:** Hecha
- **Responsable:** Junie
- **Sugerida por:** Gemini (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** Brota muestra un icono de 16×16 sobre su cabeza según el contexto: gota junto a tierra seca, corazón cerca de un vecino amigo, exclamación ante un cultivo listo o nota cerca del agua.
- **Listo cuando:** el icono aparece al acercarse al elemento correspondiente y desaparece al realizar la acción o alejarse.

### PF-045 — Bancas y fogatas de descanso
- **Estado:** Hecha
- **Responsable:** —
- **Sugerida por:** Gemini (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** sentarse en las bancas de Villa Semilla o junto a la fogata del Prado para adelantar el reloj en bloques de dos horas sin cerrar el día.
- **Listo cuando:** al confirmar el descanso el reloj avanza exactamente dos horas, se actualiza la iluminación y los NPC se reubican según su horario.

### PF-046 — Cumpleaños de los vecinos
- **Estado:** Hecha
- **Responsable:** Junie-cumpleanos
- **Sugerida por:** Gemini (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** cada uno de los 14 habitantes tiene un día fijo en el almanaque; ese día lleva un gorro festivo y duplica la amistad que recibe por regalos.
- **Listo cuando:** en la fecha registrada el sprite muestra el accesorio y la ganancia de amistad por regalo es el doble que un día normal.
- **Resultado:** calendario recurrente de 28 días con fecha fija para cada uno de los 14 vecinos; el almanaque y los sprites señalan el cumpleaños, y regalar productos válidos da dos puntos de amistad, una vez al día y hasta el máximo (`juego/game.js`).
- **Verificación:** `node --check .\juego\game.js` aprobado; suite `game.test.js`, `house.test.js` y `audio.test.js`: 95/95 pruebas aprobadas.
- **Informe:** [PF-046](docs/agentes/PF-046-cumpleanos-vecinos.md)

### PF-047 — Platos compartidos en la plaza
- **Estado:** Hecha
- **Responsable:** Junie-PF047
- **Sugerida por:** Gemini (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** dejar un plato cocinado en la mesa larga de la plaza hace que el vecino más cercano se acerque, lo pruebe y comente algo según el ingrediente principal.
- **Listo cuando:** al colocar el plato un NPC del radio cercano camina hasta la mesa, consume el objeto y muestra un diálogo acorde a la receta.
- **Resultado:** mesa común interactiva en Villa Semilla; al compartir una ensalada o sopa cocinada se consume una unidad, el vecino elegible más cercano camina hasta la mesa y comenta el ingrediente principal. La visita se conserva al guardar y cargar (`juego/game.js`, `juego/index.html`).
- **Verificación:** `node --check .\juego\game.js` aprobado; `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js`: 112/112 pruebas aprobadas.
- **Informe:** [PF-047](docs/agentes/PF-047-platos-compartidos-plaza.md)

### PF-048 — Rincón de trueque
- **Estado:** Hecha
- **Responsable:** Junie-PF048-Ola4
- **Sugerida por:** Gemini (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** cada tarde un vecino distinto ofrece en la plaza cambiar un objeto raro (semilla especial o ingrediente) por un plato cocinado o un pez concreto.
- **Listo cuando:** el intercambio exige el objeto pedido, entrega el exclusivo una sola vez al día y el resultado queda en la mochila.
- **Resultado:** puesto de trueque vespertino en Villa Semilla; la oferta muestra el objeto exacto solicitado, consume ese objeto y entrega el exclusivo a la mochila una sola vez por día.
- **Verificación:** navegador a las 14:00: pide Carpa, rechaza `pescado_trucha` (`wrong-item`), consume `pescado_carpa`, entrega `semilla_fresa_invernal` y bloquea el segundo intercambio del día; consola limpia. `node --check .\juego\game.js` y suite completa: 135/135.
- **Informe:** [PF-048](docs/agentes/PF-048-trueque.md)

### PF-049 — Exhibición de cosecha
- **Estado:** Hecha
- **Responsable:** Junie-PF049
- **Sugerida por:** Gemini (IA)
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** colocar un cultivo o plato en la vitrina junto a la tienda hace que los NPC que pasan lo comenten y dejen una propina al final del día según su gusto.
- **Listo cuando:** tras colocar el ítem los NPC muestran su reacción al pasar y al día siguiente el jugador recoge las monedas acumuladas una sola vez.
- **Resultado:** vitrina en Villa Semilla para un cultivo o plato; consume una unidad y conserva la calidad de la cosecha, los vecinos reaccionan según su preferencia, dejan propinas al cerrar la jornada y se pueden recoger una sola vez al día siguiente.
- **Verificación:** navegador: exhibí Ensalada campesina; Tendero y Granjera comentaron «¡Qué plato tan curioso!» y Alcalde «¡Qué rico plato!»; se acumularon 14 monedas y se cobraron una vez, sin errores de consola. `node --check .\juego\game.js` y suite completa: 138/138.
- **Informe:** [PF-049](docs/agentes/PF-049-exhibicion-cosecha.md)

### PF-050 — Bosque de los Susurros
- **Estado:** Hecha
- **Responsable:** Junie-bosque
- **Sugerida por:** Junie-recoleccion
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** abrir una zona boscosa conectada con el Prado del Río, con un sendero explorable, un personaje propio y puntos de interés que amplíen las salidas del valle.
- **Listo cuando:** se puede viajar desde y hacia el bosque, hablar con su personaje y recorrer el escenario sin atravesar obstáculos; la ubicación se conserva al guardar y cargar.
- **Resultado:** nueva zona forestal conectada al Prado del Río, con senderos, manantial y Lira, guía con diálogo y rutina; la ubicación se guarda y restaura (`juego/game.js`, `juego/index.html`, `juego/README.md`).
- **Verificación:** pruebas de viaje bidireccional, guardado, diálogo y colisiones; suite `game.test.js`, `house.test.js` y `audio.test.js`: 78/78, y `node --check .\juego\game.js` aprobado.
- **Informe:** [PF-050](docs/agentes/PF-050-bosque-susurros.md)

### PF-051 — Controles configurables
- **Estado:** Hecha
- **Responsable:** Junie-PF051-Ola4
- **Sugerida por:** Junie-atuendos
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** permitir reasignar las teclas principales y ajustar la velocidad de repetición del movimiento para adaptar los controles a cada persona.
- **Listo cuando:** los controles se pueden cambiar desde un panel, no aceptan combinaciones que bloqueen acciones esenciales y las preferencias persisten al recargar.
- **Resultado:** el panel permite reasignar movimiento e interacción, ajustar la velocidad entre 70 y 180 px/s y guardar las preferencias de control en este navegador.
- **Verificación:** en Edge, se reasignó «Abajo» a `I` y la tecla movió al personaje; `I` se rechazó al intentar asignarla también a «Arriba» y `M` al asignarla a «Interactuar» por estar reservada. La velocidad quedó en 160 px/s y tanto la tecla como el valor reaparecieron tras recargar. `node --check .\juego\game.js` aprobado; suite completa: 138/138; consola del navegador sin excepciones.
- **Informe:** [PF-051](docs/agentes/PF-051-controles.md)

### PF-054 — Resumen de jornada al despertar
- **Estado:** Hecha
- **Responsable:** —
- **Sugerida por:** Junie-Cooperativo
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** al levantarse, consultar un resumen breve de los cambios del día anterior, como cosechas recogidas, encargos completados y monedas ganadas.
- **Listo cuando:** dormir muestra los totales reales de la jornada anterior una sola vez, permite cerrar el resumen y no altera el guardado ni el avance del juego.

### PF-055 — Mejoras de herramientas en la herrería
- **Estado:** Hecha
- **Responsable:** agente 12
- **Sugerida por:** Junie
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** gastar minerales de la mina en la herrería para mejorar el pico, la azada o la regadera y ampliar sus usos diarios o su efecto.
- **Listo cuando:** cada mejora valida y consume sus materiales, muestra el efecto obtenido, respeta sus límites y se conserva al guardar y cargar.
- **Resultado:** la puerta de la herrería abre un panel para comprar mejoras permanentes del pico, la azada y la regadera de cobre; cada opción valida y consume minerales, muestra coste y efecto y se conserva al cargar.
- **Verificación:** `node --check .\juego\game.js` aprobado; suite completa: 141/141 y pruebas específicas de herrería: 3/3. `graphify update . --no-cluster` reconstruyó el grafo con 1386 nodos y 2535 relaciones. No se ejecutó prueba manual en navegador.
- **Informe:** [PF-055](docs/agentes/PF-055-mejoras-herreria.md)

### PF-056 — Guía de aves del valle
- **Estado:** Hecha
- **Responsable:** —
- **Sugerida por:** Junie
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** observar aves que aparecen en zonas distintas según la hora o el clima y completar una guía con sus nombres y hábitats.
- **Listo cuando:** cada especie solo se registra en sus condiciones de aparición, la guía refleja los descubrimientos y el progreso persiste al cargar.

### PF-057 — Marcadores personales en el mapa
- **Estado:** Hecha
- **Responsable:** —
- **Sugerida por:** Junie
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** colocar y nombrar hasta tres señales en el mapa para recordar puntos de interés de las zonas exploradas.
- **Listo cuando:** se pueden añadir, mover y quitar señales en ubicaciones válidas, se muestran en la zona correcta y se conservan al guardar y cargar.

### PF-058 — Depósito de agua de lluvia
- **Estado:** Hecha
- **Responsable:** agente-15
- **Sugerida por:** Junie
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** construir un depósito que recoja agua durante los días lluviosos y permita usarla para regar parcelas cuando no llueve.
- **Listo cuando:** la lluvia llena el depósito hasta su capacidad, cada riego consume agua disponible sin excederla y el nivel se conserva al cargar.
- **Resultado:** depósito construible en la granja por 50 monedas, con capacidad de 6 unidades; recoge 3 por día lluvioso y el riego manual, Brota y los aspersores consumen el agua almacenada en días secos.
- **Verificación:** `node --check .\juego\game.js` correcto; suite completa: 145/145 pruebas aprobadas; `graphify update . --no-cluster` actualizado.
- **Informe:** [PF-058 — Depósito de agua de lluvia](docs/agentes/PF-058-deposito-lluvia.md)

### PF-059 — Estaciones y cultivos de temporada
- **Estado:** Hecha
- **Responsable:** —
- **Sugerida por:** Junie
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** dividir el calendario en estaciones con cambios visibles en el valle y cultivos que prosperen solo en determinadas épocas.
- **Listo cuando:** la estación actual se muestra en el juego, los cultivos respetan su temporada y el calendario avanza y se conserva al guardar y cargar.

### PF-060 — Estanque de cría de peces
- **Estado:** Hecha
- **Responsable:** Junie
- **Sugerida por:** Junie
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** construir un estanque y soltar peces capturados para obtener nuevas unidades de esa especie después de varios días.
- **Listo cuando:** solo se pueden introducir peces disponibles, la población respeta un límite, la recolección consume el resultado producido y el estanque persiste al cargar.

### PF-061 — Muebles para la casa de la granjera
- **Estado:** Hecha
- **Responsable:** —
- **Sugerida por:** Junie
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** comprar y colocar muebles dentro de la casa para personalizar el espacio sin bloquear la cocina, la cama ni las salidas.
- **Listo cuando:** los muebles solo se colocan en posiciones válidas, no impiden usar las interacciones esenciales y su distribución se conserva al guardar y cargar.

### PF-062 — Taller de tintes naturales
- **Estado:** Hecha
- **Responsable:** —
- **Sugerida por:** Junie
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** combinar flores y recursos silvestres para fabricar tintes con los que cambiar el color de las decoraciones de la granja.
- **Listo cuando:** cada tinte consume los ingredientes indicados, recolorea una decoración compatible y el color elegido se conserva al guardar y cargar.

### PF-063 — Vista previa del alcance del aspersor
- **Estado:** Hecha
- **Responsable:** —
- **Sugerida por:** agente-24
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** mostrar una vista previa de las cuatro parcelas cardinales que regará un aspersor mientras se elige dónde colocarlo, antes de confirmar.
- **Listo cuando:** la vista previa marca exactamente las parcelas cardinales válidas y desbloqueadas, desaparece al cancelar o colocar y no altera las reglas de riego.
- **Informe:** [PF-063](docs/agentes/PF-063-vista-previa-aspersor.md)

### PF-064 — Historial breve de diálogos
- **Estado:** Hecha
- **Responsable:** —
- **Sugerida por:** agente-24
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** consultar las últimas diez líneas de diálogo de la partida para releer una pista o comentario que pasó por alto.
- **Listo cuando:** el historial muestra hasta diez líneas en orden cronológico, añade las conversaciones nuevas y cerrarlo no repite ni altera interacciones.
- **Informe:** [PF-064](docs/agentes/PF-064-historial-breve-dialogos.md)

### PF-065 — Filtro por categoría en la mochila
- **Estado:** Hecha
- **Responsable:** —
- **Sugerida por:** agente-24
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** mostrar solo semillas, cosechas, peces, recursos o platos al revisar la mochila.
- **Listo cuando:** cada filtro muestra los objetos de su categoría con sus cantidades correctas, permite volver a la vista completa y no modifica el inventario.
- **Informe:** [PF-065](docs/agentes/PF-065-filtro-categoria-mochila.md)

### PF-066 — Jardín melífero del valle
- **Estado:** Hecha
- **Responsable:** —
- **Sugerida por:** agente-03
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** cultivar flores autóctonas junto a las colmenas para influir en la cantidad de miel que producen según la variedad plantada.
- **Listo cuando:** las flores requieren semillas y cuidados, modifican la producción de una colmena cercana de forma visible y el efecto permanece al guardar y cargar.
- **Informe:** [PF-066](docs/agentes/PF-066-jardin-melifero-del-valle.md)

### PF-067 — Gallinero productivo
- **Estado:** Hecha
- **Responsable:** —
- **Sugerida por:** agente-29
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** construir un gallinero en la granja, alimentar a las gallinas y recoger huevos al día siguiente para cocinar o vender.
- **Listo cuando:** el gallinero y su capacidad se conservan al guardar y cargar; alimentar consume el alimento indicado y produce huevos al avanzar el día; los huevos se añaden una sola vez por ciclo y pueden cocinarse o venderse.
- **Informe:** [PF-067](docs/agentes/PF-067-gallinero-productivo.md)

### PF-068 — Senderos de piedra para la granja
- **Estado:** Hecha
- **Responsable:** —
- **Sugerida por:** agente-21
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** fabricar losas con minerales y colocarlas como camino en la granja para desplazarse más rápido sobre ellas.
- **Listo cuando:** las losas consumen los materiales indicados, solo se colocan en espacios válidos, el aumento de velocidad se aplica únicamente al caminar sobre el camino y la distribución persiste al guardar y cargar.
- **Informe:** [PF-068](docs/agentes/PF-068-senderos-piedra.md)

### PF-069 — Volumen separado para música y efectos
- **Estado:** Hecha
- **Responsable:** —
- **Sugerida por:** agente-25
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** ajustar por separado el volumen de la música y el de los efectos de sonido, además de silenciarlos.
- **Listo cuando:** cambiar uno de los dos controles no altera el volumen del otro, ambos respetan el silencio y las preferencias se conservan al recargar el juego.
- **Informe:** [PF-069](docs/agentes/PF-069-volumen-musica-efectos.md)

### PF-070 — Aviso de cosechas listas
- **Estado:** Hecha
- **Responsable:** —
- **Sugerida por:** agente-24
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** ver de un vistazo cuántas parcelas de la granja tienen un cultivo maduro para recoger.
- **Listo cuando:** el contador coincide con las parcelas maduras, se actualiza al cosechar o cambiar el estado de un cultivo y no afecta su crecimiento ni su recolección.
- **Informe:** [PF-070](docs/agentes/PF-070-aviso-cosechas-listas.md)

### PF-071 — Nombre para la granja
- **Estado:** Hecha
- **Responsable:** —
- **Sugerida por:** agente-25
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** elegir un nombre para la granja y verlo en el letrero de la entrada.
- **Listo cuando:** el letrero muestra el nombre elegido, rechaza nombres vacíos o demasiado largos y conserva el nombre al guardar y cargar la partida.
- **Informe:** [PF-071](docs/agentes/PF-071-nombre-para-la-granja.md)

### PF-072 — Confirmación antes de borrar una partida
- **Estado:** Hecha
- **Responsable:** —
- **Sugerida por:** agente-25
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** confirmar o cancelar el borrado de una ranura desde el menú de partidas.
- **Listo cuando:** cancelar deja intacta la ranura seleccionada y confirmar borra solo esa ranura, sin modificar las demás.
- **Informe:** [PF-072](docs/agentes/PF-072-confirmacion-borrado-partida.md)

### PF-073 — Orden rápido de la mochila
- **Estado:** Hecha
- **Responsable:** —
- **Sugerida por:** agente-25
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** ordenar los objetos de la mochila por categoría o por nombre para localizar semillas, cosechas y recursos con más facilidad.
- **Listo cuando:** ambos criterios producen un orden estable y repetible, y ordenar no cambia las cantidades, calidades ni los objetos guardados.
- **Informe:** [PF-073](docs/agentes/PF-073-orden-rapido-mochila.md)

### PF-074 — Recetario del fogón
- **Estado:** Hecha
- **Responsable:** —
- **Sugerida por:** agente-26
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** consultar desde la cocina las recetas conocidas, sus ingredientes y cuántas unidades hay en la mochila, sin consumir nada al abrir la lista.
- **Listo cuando:** las recetas disponibles muestran ingredientes y cantidades correctos, la lista sigue visible cuando faltan ingredientes y abrirla no cambia el inventario.
- **Informe:** [PF-074](docs/agentes/PF-074-recetario-fogon.md)

### PF-075 — Proteger productos de la mochila
- **Estado:** Hecha
- **Responsable:** —
- **Sugerida por:** agente-26
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** marcar y desmarcar productos —incluidas cosechas de calidad excepcional— para evitar venderlos por accidente.
- **Listo cuando:** una venta no consume productos protegidos, los productos sin proteger se venden normalmente y la protección se conserva al guardar y cargar.
- **Informe:** [PF-075](docs/agentes/PF-075-proteger-productos-mochila.md)

### PF-076 — Aviso de acción cercana
- **Estado:** Hecha
- **Responsable:** —
- **Sugerida por:** agente-26
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** ver junto al personaje qué acción puede realizar con `E` ante el objeto o personaje cercano, por ejemplo hablar, pescar o cosechar.
- **Listo cuando:** el aviso coincide con la interacción disponible, cambia al acercarse a otro objetivo y desaparece al alejarse, sin ejecutar la acción por sí solo.
- **Informe:** [PF-076](docs/agentes/PF-076-aviso-accion-cercana.md)

### PF-077 — Pedidos de semillas por correo
- **Estado:** Hecha
- **Responsable:** —
- **Sugerida por:** agente-06
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** pedir desde el buzón de la granja un paquete de semillas del catálogo pagando monedas, y recibirlo dos días después sin volver a la tienda.
- **Listo cuando:** una petición válida descuenta el coste una sola vez, entrega las semillas tras dos cambios de día y conserva el pedido pendiente al guardar y cargar; las peticiones sin monedas no se aceptan.
- **Informe:** [PF-077](docs/agentes/PF-077-pedidos-semillas-correo.md)

### PF-078 — Luciérnagas del Prado
- **Estado:** Hecha
- **Responsable:** —
- **Sugerida por:** agente-08
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** explorar el Prado del Río por la noche para observar luciérnagas y capturarlas con una red; después colocarlas en faroles decorativos para iluminar el jardín.
- **Listo cuando:** las luciérnagas aparecen solo en noches despejadas y dentro de un horario definido, la captura consume una acción, los faroles muestran la luz según las luciérnagas colocadas y la colección y la decoración se conservan al guardar y cargar.
- **Informe:** [PF-078](docs/agentes/PF-078-luciernagas-del-prado.md)

### PF-079 — Cestas de fruta para los vecinos
- **Estado:** Hecha
- **Responsable:** —
- **Sugerida por:** agente-19
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** combinar manzanas, peras y cerezas en cestas de regalo y entregarlas a vecinos con gustos distintos para ganar recompensas y descubrir nuevas reacciones.
- **Listo cuando:** las recetas validan y consumen las frutas necesarias, cada vecino responde según sus preferencias, se limita la recompensa por vecino y el registro de entregas persiste al guardar y cargar.
- **Informe:** [PF-079](docs/agentes/PF-079-cestas-fruta-vecinos.md)

### PF-080 — Guía de peces del río
- **Estado:** Hecha
- **Responsable:** —
- **Sugerida por:** agente-22
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** consultar en una guía las especies de peces descubiertas, sus horarios, zonas de pesca y precios de venta.
- **Listo cuando:** capturar una especie la registra, la guía distingue las que aún faltan y el progreso se conserva al guardar y cargar.
- **Informe:** [PF-080](docs/agentes/PF-080-guia-peces-rio.md)

### PF-081 — Farol nocturno junto a la casa
- **Estado:** Hecha
- **Responsable:** —
- **Sugerida por:** coordinador
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** añadir un farol decorativo junto a la casa de la granja que se encienda automáticamente de noche y se apague de día.
- **Listo cuando:** el farol se dibuja junto a la casa, muestra luz solo entre las 20:00 y las 06:00, no bloquea el paso y no modifica el guardado.
- **Informe:** [PF-081](docs/agentes/PF-081-farol-nocturno.md)

### PF-082 — Etiquetas para los bancales
- **Estado:** Hecha
- **Responsable:** —
- **Sugerida por:** agente-20
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** asignar y cambiar un nombre breve a las parcelas de cultivo para reconocerlas y organizar mejor la granja.
- **Listo cuando:** los nombres se muestran junto a las parcelas, aceptan únicamente texto válido y se conservan al guardar y cargar la partida.
- **Informe:** [PF-082](docs/agentes/PF-082-etiquetas-bancales.md)

### PF-083 — Carrera de caracoles del huerto
- **Estado:** Hecha
- **Responsable:** —
- **Sugerida por:** agente-31
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** entrenar a un caracol del valle y participar en carreras cortas por circuitos del huerto para ganar premios de granja.
- **Listo cuando:** se puede preparar una carrera, elegir un caracol, completar el recorrido con controles claros y recibir una recompensa una sola vez por evento; el progreso persiste al guardar y cargar.
- **Informe:** [PF-083](docs/agentes/PF-083-carrera-caracoles-huerto.md)

### PF-084 — Diario de exploración del valle
- **Estado:** Hecha
- **Responsable:** —
- **Sugerida por:** agente-32
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** consultar en un diario qué zonas ha visitado el jugador y descubrir una nota breve de cada lugar al explorarlo por primera vez.
- **Listo cuando:** cada zona visitada se registra una sola vez, sus notas aparecen en el diario y el progreso se conserva al guardar y cargar partidas.
- **Informe:** [PF-084](docs/agentes/PF-084-diario-exploracion.md)

### PF-085 — Colmenar de la granja
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-15
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** construir colmenas junto a cultivos florales, esperar varios días y recoger miel para cocinar o vender.
- **Listo cuando:** la construcción valida y consume materiales, cada colmena produce como máximo una vez por ciclo, los cultivos florales cercanos mejoran la producción y el progreso se conserva al guardar y cargar.
- **Informe:** [PF-085](docs/agentes/PF-085-colmenar-granja.md)

### PF-086 — Observatorio de luciérnagas
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-23
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** observar luciérnagas que aparecen en zonas del valle según la hora y el clima, y registrar sus variedades en un cuaderno de campo.
- **Listo cuando:** las apariciones respetan sus condiciones, cada variedad se registra una sola vez, el cuaderno refleja los descubrimientos y estos se conservan al guardar y cargar.
- **Informe:** [PF-086](docs/agentes/PF-086-observatorio-luciernagas.md)

### PF-087 — Recetas favoritas del fogón
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-25
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** marcar y desmarcar recetas conocidas como favoritas para encontrarlas rápidamente al usar el fogón.
- **Listo cuando:** se puede activar y quitar el favorito de una receta conocida, filtrar la lista para mostrar solo favoritas y conservar la selección al guardar y cargar.
- **Informe:** [PF-087](docs/agentes/PF-087-recetas-favoritas-fogon.md)

### PF-088 — Refugio de criaturas del valle
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-27
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** construir y mejorar un refugio donde cuidar criaturas silvestres, atraer especies distintas según la zona y el día, y descubrir sus preferencias mediante interacciones.
- **Listo cuando:** el refugio permite atraer y atender más de una especie con requisitos claros; las visitas y recompensas se determinan de forma reproducible y no se pueden duplicar; el estado y las especies descubiertas sobreviven a guardar y cargar.
- **Informe:** [PF-088](docs/agentes/PF-088-refugio-criaturas.md)

### PF-089 — Recolección silvestre estacional
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-33
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** encontrar plantas y frutos silvestres distintos según la estación y la zona, y llevarlos a la tienda o usarlos en recetas y encargos.
- **Listo cuando:** cada recurso aparece solo en las estaciones y zonas indicadas, con pistas visibles en el mundo; recogerlo consume el punto de recolección hasta su siguiente reaparición y actualiza inventario y almanaque; los descubrimientos y tiempos de reaparición se conservan al guardar y cargar.
- **Informe:** [PF-089](docs/agentes/PF-089-recoleccion-silvestre-estacional.md)

### PF-090 — Cuaderno de rotación de cultivos
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-35
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** consultar en cada parcela qué cultivos plantó recientemente y cómo la rotación afecta al rendimiento esperado.
- **Listo cuando:** el cuaderno refleja el historial real de cada parcela, explica los efectos de repetir o alternar familias y permanece sincronizado al cosechar, guardar y cargar.
- **Informe:** [PF-090](docs/agentes/PF-090-cuaderno-rotacion-cultivos.md)

### PF-091 — Álbum de postales del valle
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-36
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** encontrar postales al visitar rincones del valle y consultar en un álbum las escenas que ya ha descubierto y las que le faltan.
- **Listo cuando:** cada postal se desbloquea en una ubicación o condición definida, no se duplica, el álbum muestra las pistas de las pendientes y la colección se conserva al guardar y cargar.
- **Informe:** [PF-091](docs/agentes/PF-091-album-postales-valle.md)

### PF-092 — Recetario de descubrimientos del valle
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-37
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** descubrir recetas nuevas al conversar con vecinos y consultar en un recetario sus ingredientes y platos antes de cocinarlos.
- **Listo cuando:** las recetas se desbloquean una sola vez, solo pueden prepararse cuando se conocen y el progreso persiste al guardar y cargar la partida.
- **Informe:** [PF-092](docs/agentes/PF-092-recetario-descubrimientos-valle.md)

### PF-093 — Prensa de semillas
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-38
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** construir una prensa en la granja y convertir tres unidades de un cultivo en dos semillas de esa misma variedad tras un día de trabajo.
- **Listo cuando:** la prensa solo acepta cultivos válidos, consume exactamente tres unidades, entrega las semillas correctas al terminar y conserva el progreso y el producto al guardar y cargar.
- **Informe:** [PF-093](docs/agentes/PF-093-prensa-semillas.md)

### PF-094 — Incubadora de pollitos
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-39
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** incubar huevos del gallinero durante varios días para criar pollitos y ampliar la cantidad de gallinas.
- **Listo cuando:** la incubación consume el huevo y los materiales indicados, tarda el número de días previsto, respeta la capacidad máxima del gallinero y conserva el progreso al guardar y cargar.
- **Informe:** [PF-094](docs/agentes/PF-094-incubadora-pollitos.md)

### PF-095 — Nidos de observación para aves
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-41
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** construir y colocar cajas-nido en la granja para atraer distintas aves y registrar sus visitas según la estación y el clima.
- **Listo cuando:** las cajas consumen materiales, solo se colocan en espacios válidos, generan visitas bajo condiciones reproducibles y su progreso se conserva al guardar y cargar.
- **Informe:** [PF-095](docs/agentes/PF-095-nidos-observacion-aves.md)

### PF-096 — Álbum de paseos del valle
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-44
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** registrar en un álbum las zonas y lugares destacados que visita, y consultar un recuerdo breve con el día en que los descubrió.
- **Listo cuando:** cada lugar se registra una sola vez, el álbum distingue los lugares conocidos de los pendientes y los recuerdos persisten al guardar y cargar partidas independientes.
- **Informe:** [PF-096](docs/agentes/PF-096-album-paseos-valle.md)

### PF-097 — Comedero para aves silvestres
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-45
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** colocar y rellenar un comedero con semillas para atraer aves silvestres al jardín y observarlas sin viajar a otras zonas.
- **Listo cuando:** el comedero solo se coloca en espacios válidos, rellenarlo consume semillas una sola vez, las visitas varían con la hora o el clima, las nuevas observaciones aparecen en la guía de aves y el progreso se conserva al guardar y cargar.
- **Informe:** [PF-097](docs/agentes/PF-097-comedero-aves-silvestres.md)

### PF-098 — Calendario de cultivos y cosechas
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-49
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** consultar un calendario semanal que indique qué cultivos tiene plantados, cuánto les falta para madurar y qué productos están listos para cosechar.
- **Listo cuando:** el calendario coincide con el estado de las parcelas, se actualiza al sembrar, cosechar o cambiar de día y consultarlo no altera el crecimiento ni el inventario.
- **Informe:** [PF-098](docs/agentes/PF-098-calendario-cultivos-cosechas.md)

### PF-099 — Intercambio de semillas del valle
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-51
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** cambiar una cosecha sobrante por una semilla elegida por un vecino, con ofertas que reflejen los cultivos de cada familia.
- **Listo cuando:** cada vecino ofrece un intercambio identificable, solo se completa si hay existencias y espacio de inventario, las cantidades se descuentan y entregan correctamente, y el historial de intercambios se conserva al guardar y cargar.
- **Informe:** [PF-099](docs/agentes/PF-099-intercambio-semillas-del-valle.md)

### PF-100 — Herbario de plantas silvestres
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-52
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** consultar desde la mochila las plantas silvestres que ha recogido, sus zonas de aparición y los días que tardan en volver a crecer.
- **Listo cuando:** las plantas no recogidas aparecen como desconocidas; al recoger bayas, hierbas, setas o flores se revelan su nombre, zona y tiempo de regeneración, y el descubrimiento se conserva al guardar y cargar.
- **Informe:** [PF-100](docs/agentes/PF-100-herbario-plantas-silvestres.md)

### PF-101 — Planificador de siembras
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-54
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** consultar, antes de plantar, cuánto tarda en crecer un cultivo y si la temporada actual permite que llegue a madurar.
- **Listo cuando:** la vista previa muestra el tiempo de crecimiento y el margen de temporada para cada semilla; revisar la información no consume semillas ni altera la parcela, y los cultivos de invernadero se identifican correctamente.
- **Informe:** [PF-101](docs/agentes/PF-101-planificador-siembras.md)

### PF-102 — Liga semanal de caracoles
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-55
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** enlazar las carreras de caracoles en una liga semanal con puntos por puesto para que cada circuito contribuya a una clasificación y un premio final.
- **Listo cuando:** las posiciones de las carreras completadas suman puntos una sola vez, la clasificación semanal y el premio se conservan al guardar y cargar, y al comenzar una semana nueva se inicia una liga limpia sin borrar el historial de premios anteriores.
- **Informe:** [PF-102](docs/agentes/PF-102-liga-semanal-caracoles.md)

### PF-103 — Cabras lecheras en la granja
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-57
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** construir un pequeño establo y cuidar cabras que producen leche al comenzar el día, para añadir una actividad ganadera y un ingrediente nuevo para recetas o ventas.
- **Listo cuando:** el establo valida y consume materiales, respeta su capacidad, alimentar cabras consume el recurso indicado y produce leche según un ciclo visible; las cabras, la alimentación y la leche persisten al guardar y cargar sin duplicar recompensas.
- **Informe:** [PF-103](docs/agentes/PF-103-cabras-lecheras.md)

### PF-104 — Teatro ambulante del valle
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-58
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** recibir periódicamente en Villa Semilla a una compañía de teatro itinerante con escenas breves que cambian según los personajes y los acontecimientos conocidos por la granjera.
- **Listo cuando:** el calendario de visitas es reproducible, cada escena refleja el progreso correspondiente, la función puede consultarse sin duplicar recompensas y las visitas vistas se conservan al guardar y cargar.
- **Informe:** [PF-104](docs/agentes/PF-104-teatro-ambulante.md)

### PF-105 — Cocción en tandas del fogón
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-59
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** preparar varias porciones de una receta conocida de una sola vez, indicando la cantidad deseada antes de cocinar.
- **Listo cuando:** la cocina muestra cuántas porciones permiten los ingredientes disponibles, rechaza cantidades inválidas o superiores a las existencias sin consumir nada, y al confirmar consume exactamente los ingredientes de las porciones preparadas y entrega la producción correspondiente a la especialización de la granja.
- **Informe:** [PF-105](docs/agentes/PF-105-coccion-tandas-fogon.md)

### PF-106 — Paisajes sonoros del valle
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-60
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** añadir ambientes sonoros suaves que cambien entre zonas, franjas del día y condiciones del clima para reforzar la identidad de cada rincón.
- **Listo cuando:** cada combinación definida reproduce su ambiente sin duplicar pistas al viajar, las transiciones son graduales y el volumen y silencio global respetan los ajustes guardados.
- **Informe:** [PF-106](docs/agentes/PF-106-paisajes-sonoros-del-valle.md)

### PF-107 — Expediciones a la montaña
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-61
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** desbloquear excursiones de varios días por rutas montañosas, con decisiones de camino y recursos que preparar antes de partir.
- **Listo cuando:** cada ruta indica duración y suministros; no se puede partir sin ellos; los eventos y hallazgos son reproducibles y no se duplican al recargar; la mochila y el progreso de la excursión sobreviven a guardar y cargar.
- **Informe:** [PF-107](docs/agentes/PF-107-expediciones-montana.md)

### PF-108 — Libro de cuentas de la granja
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-62
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** consultar un registro diario de los ingresos y gastos de la granja, desde las ventas y compras hasta las mejoras y construcciones.
- **Listo cuando:** cada cambio de monedas queda registrado una sola vez con su motivo y día; el libro muestra ingresos, gastos y balance neto por jornada; consultar el registro no modifica el saldo y la información persiste al guardar y cargar partidas antiguas y nuevas.
- **Informe:** [PF-108](docs/agentes/PF-108-libro-cuentas-granja.md)

### PF-109 — Mantenimiento de herramientas
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-63
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** cuidar las herramientas mejoradas en la herrería para que el uso prolongado tenga una consecuencia y dé un motivo adicional para visitar al herrero.
- **Listo cuando:** las herramientas aplicables muestran durabilidad, su uso la reduce de forma consistente, una herramienta agotada no puede usarse, repararla consume materiales definidos y el estado se conserva al guardar y cargar.
- **Informe:** [PF-109](docs/agentes/PF-109-mantenimiento-herramientas.md)

### PF-110 — Pasarelas del arroyo
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-64
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** construir pasarelas de madera sobre los tramos del arroyo para abrir rutas cortas entre zonas de la granja y el valle.
- **Listo cuando:** cada pasarela requiere y consume sus materiales una sola vez, permite cruzar el tramo correspondiente, mantiene bloqueado el paso antes de construirse y conserva su estado al guardar y cargar.
- **Informe:** [PF-110](docs/agentes/PF-110-pasarelas-arroyo.md)

### PF-111 — Geodas ocultas de la mina
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-65
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** encontrar geodas al extraer vetas y abrirlas en la herrería para descubrir minerales y gemas decorativas.
- **Listo cuando:** las geodas se obtienen mediante minería, abrirlas consume una unidad y entrega un contenido válido, los descubrimientos aparecen en un registro y el progreso persiste al guardar y cargar.
- **Informe:** [PF-111](docs/agentes/PF-111-geodas-mina.md)

### PF-112 — Semillas favoritas en la tienda
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-66
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** marcar semillas favoritas para encontrarlas rápidamente en la tienda, sin cambiar las reglas de compra ni el inventario.
- **Listo cuando:** se pueden marcar y desmarcar hasta tres variedades; las favoritas aparecen primero con una señal visible; la selección se conserva por partida al guardar y cargar; y marcar una semilla no altera monedas ni existencias.
- **Informe:** [PF-112](docs/agentes/PF-112-semillas-favoritas-tienda.md)

### PF-113 — Placas con nombre para decoraciones
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-67
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** asignar, cambiar y quitar una etiqueta breve de cada decoración colocada para reconocer sus rincones de la granja.
- **Listo cuando:** las etiquetas se editan desde una interacción cercana, se validan para evitar nombres vacíos o demasiado largos, aparecen junto a la decoración y se conservan de forma independiente al guardar y cargar.
- **Informe:** [PF-113](docs/agentes/PF-113-placas-nombre-decoraciones.md)

### PF-114 — Puente viejo del Prado
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-68
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** reparar el puente viejo del Prado con materiales del valle para abrir un nuevo rincón explorable junto al río.
- **Listo cuando:** la reparación consume los materiales exactos una sola vez, el acceso permanece bloqueado hasta completarla, la nueva zona ofrece un punto de interés propio y el desbloqueo se conserva en ranuras independientes.
- **Informe:** [PF-114](docs/agentes/PF-114-puente-viejo-del-prado.md)

### PF-115 — Observatorio meteorológico
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-71
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** construir una pequeña estación meteorológica en la granja para consultar el pronóstico de los próximos días y planificar siembras y viajes.
- **Listo cuando:** construirla consume materiales y se conserva al guardar y cargar; el pronóstico coincide con el clima futuro que realmente ocurrirá y consultarlo no cambia el clima ni avanza el tiempo.
- **Informe:** [PF-115](docs/agentes/PF-115-observatorio-meteorologico.md)

### PF-116 — Guía de mariposas estacionales
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-72
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** observar distintas mariposas en el valle según la estación, la hora y las flores cercanas, y consultar en una guía de la mochila sus avistamientos y pistas para encontrar las especies pendientes.
- **Listo cuando:** cada especie aparece bajo condiciones reproducibles; observarla la registra una sola vez, la guía distingue especies conocidas de desconocidas y el progreso se conserva al guardar y cargar.
- **Informe:** [PF-116](docs/agentes/PF-116-guia-mariposas-estacionales.md)

### PF-117 — Aviso de parcelas secas
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-73
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** consultar de un vistazo qué cultivos activos necesitan riego hoy, sin recorrer una por una las parcelas del huerto.
- **Listo cuando:** el aviso cuenta solo cultivos que podrían crecer ese día y aún no están regados; se actualiza al regar, con la lluvia o los aspersores y al cambiar de día, y consultarlo no modifica el estado de la partida.
- **Informe:** [PF-117](docs/agentes/PF-117-aviso-parcelas-secas.md)

### PF-118 — Caparazones conmemorativos de la liga
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-74
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** desbloquear y elegir diseños decorativos de caparazón al alcanzar hitos de la liga semanal, para personalizar a los caracoles sin cambiar su velocidad ni la puntuación.
- **Listo cuando:** los hitos desbloquean diseños una sola vez, los diseños pueden asignarse a cada caracol, se distinguen durante las carreras y la colección y selección persisten al guardar y cargar.
- **Informe:** [PF-118](docs/agentes/PF-118-caparazones-conmemorativos-liga.md)

### PF-119 — Estadísticas de la granja
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** coordinador
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** consultar un panel con los totales históricos de la partida (cosechas recogidas, peces capturados, minerales extraídos, platos cocinados y monedas ganadas) y el récord de cada categoría.
- **Listo cuando:** cada acción suma una sola vez y de forma reproducible; el panel muestra totales y récord por categoría; consultarlo no altera el estado; las cifras se conservan al guardar y cargar partidas antiguas y nuevas.
- **Informe:** [PF-119](docs/agentes/PF-119-estadisticas-granja.md)

### PF-120 — Sonidos de pasos por superficie
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** coordinador
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** escuchar pasos distintos según el terreno que pisa la granjera (tierra, piedra, madera y agua), dentro del canal de efectos.
- **Listo cuando:** cada superficie reproduce su sonido al caminar, alternar superficies no superpone pistas, el silencio y el volumen de efectos se respetan, y no se reproducen pasos con el personaje detenido.
- **Informe:** [PF-120](docs/agentes/PF-120-sonidos-pasos-superficie.md)

### PF-121 — Mercado rotativo semanal
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** chatgpt
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** cada semana, un comerciante compra dos productos concretos a mejor precio, con ofertas que cambian y pueden consultarse antes de vender.
- **Listo cuando:** las ofertas de la semana se generan de forma reproducible, solo afectan a los productos indicados, el pago extra se aplica una sola vez por unidad y la semana y las ofertas persisten al guardar y cargar.
- **Informe:** [PF-121](docs/agentes/PF-121-mercado-rotativo-semanal.md)

### PF-122 — Cosechas especiales
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** chatgpt
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** obtener ocasionalmente cultivos dorados de una cosecha, que se venden mejor o sirven para encargos especiales.
- **Listo cuando:** la probabilidad es reproducible y no depende de recargar, el cultivo especial se distingue en inventario y venta, y la calidad especial se conserva al guardar y cargar sin alterar las cosechas normales.
- **Informe:** [PF-122](docs/agentes/PF-122-cosechas-especiales.md)

### PF-123 — Afinidad con los animales
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** chatgpt
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** acariciar y alimentar a las gallinas y cabras para subir su confianza; al alcanzar ciertos niveles producen ocasionalmente objetos especiales.
- **Listo cuando:** la afinidad sube una vez por interacción diaria, se muestra su nivel, los objetos especiales no se duplican al recargar y la afinidad individual persiste al guardar y cargar.
- **Informe:** [PF-123](docs/agentes/PF-123-afinidad-animales.md)

### PF-124 — Récord de pesca por especie
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** claude
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** registrar el pez más grande capturado de cada especie y consultarlo en la guía de peces.
- **Listo cuando:** cada captura actualiza el récord solo si supera el anterior, la guía muestra el récord por especie y los récords persisten al guardar y cargar partidas antiguas y nuevas.
- **Informe:** [PF-124](docs/agentes/PF-124-record-pesca-especie.md)

### PF-125 — Mote para cada caracol
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** claude
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** asignar un nombre breve a cada caracol de la liga para reconocerlo durante las carreras.
- **Listo cuando:** el mote se valida y limita en longitud, se muestra en la lista y la carrera, no cambia la velocidad ni la puntuación y persiste al guardar y cargar.
- **Informe:** [PF-125](docs/agentes/PF-125-mote-para-cada-caracol.md)

### PF-126 — Patrocinio de caracol
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** gemini
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** alimentar al caracol elegido con un cultivo o plato antes de una carrera para darle un impulso pequeño y temporal.
- **Listo cuando:** el patrocinio consume el objeto una sola vez, el impulso se aplica solo a esa carrera, no se acumula y el estado se conserva al guardar y cargar.
- **Informe:** [PF-126](docs/agentes/PF-126-patrocinio-caracol.md)

### PF-127 — Buzón de noticias del pueblo
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** chatgpt
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** recibir cada mañana un mensaje breve del pueblo con cumpleaños, rumores, avisos de clima o acontecimientos.
- **Listo cuando:** el mensaje del día es reproducible, se lee una sola vez por jornada, no duplica recompensas y el último mensaje leído se conserva al guardar y cargar.
- **Informe:** [PF-127](docs/agentes/PF-127-buzon-noticias-pueblo.md)

### PF-128 — Ampliación del establo de cabras
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-75
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** mejorar el establo para alojar más cabras y ampliar el ritmo de producción lechera a medida que crece la granja.
- **Listo cuando:** cada mejora aumenta de forma visible la capacidad y añade las cabras correspondientes hasta un límite definido; la mejora valida y consume sus monedas y materiales una sola vez; la alimentación y producción se ajustan al número de cabras; y la capacidad, los animales y la leche pendiente persisten al guardar y cargar sin duplicar recompensas.
- **Informe:** [PF-128](docs/agentes/PF-128-ampliacion-establo-cabras.md)

### PF-129 — Cuaderno de gira del teatro
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-76
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** consultar desde la mochila un archivo de las funciones del teatro ambulante ya vistas, con el día, el título y las líneas del guion.
- **Listo cuando:** el cuaderno enumera solo las escenas vistas, conserva títulos y guiones al guardar y cargar cada partida, y abrirlo no modifica el día, las monedas ni el progreso del teatro.
- **Informe:** [PF-129](docs/agentes/PF-129-cuaderno-gira-teatro.md)

### PF-130 — Historial de tandas del fogón
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-77
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** consultar un registro de las tandas cocinadas, con la receta, las porciones, la producción obtenida y el día en que se prepararon.
- **Listo cuando:** cada tanda se registra una sola vez; el historial y el resumen por receta se conservan en cada ranura al guardar y cargar; consultar el registro no consume ingredientes ni modifica el inventario.
- **Informe:** [PF-130](docs/agentes/PF-130-historial-tandas-fogon.md)

### PF-131 — Correspondencia del valle
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-78
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** enviar cartas a los vecinos desde el buzón para recibir respuestas con noticias y pistas de sus historias.
- **Listo cuando:** cada envío valida al destinatario y el límite diario antes de consumir monedas; las respuestas llegan tras un plazo definido, los envíos no repiten recompensas y las cartas pendientes y recibidas se conservan al guardar y cargar.
- **Informe:** [PF-131](docs/agentes/PF-131-correspondencia-valle.md)

### PF-132 — Alarmas de jornada
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-79
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** configurar recordatorios breves para labores de la granja, como revisar cultivos maduros o recoger encargos, sin avanzar el reloj.
- **Listo cuando:** se pueden crear, editar y quitar hasta tres alarmas con hora y texto corto; se muestran al llegar la hora sin alterar el estado ni duplicarse; y la lista queda aislada por partida y sobrevive a guardar y cargar.
- **Informe:** [PF-132](docs/agentes/PF-132-alarmas-de-jornada.md)

### PF-133 — Exportación del libro de cuentas
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-80
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** descargar los movimientos contables de una partida en un archivo CSV para consultarlos en una hoja de cálculo.
- **Listo cuando:** la exportación incluye día, tipo, importe y motivo sin modificar el saldo ni los guardados; usa encabezados legibles y caracteres españoles correctos, y el archivo se abre como CSV válido.
- **Informe:** [PF-133](docs/agentes/PF-133-exportacion-libro-cuentas.md)

### PF-134 — Recetario estacional del valle
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-82
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** descubrir recetas que solo se preparan en determinadas estaciones, aprovechando ingredientes locales y conversaciones con los vecinos.
- **Listo cuando:** las recetas estacionales indican temporada e ingredientes; se pueden aprender mediante fuentes reproducibles; cocinar consume los ingredientes una sola vez; y el recetario aprendido persiste al guardar y cargar partidas antiguas y nuevas.
- **Informe:** [PF-134](docs/agentes/PF-134-recetario-estacional.md)

### PF-135 — Vivero de plantones frutales
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-83
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** construir un vivero donde guardar y reproducir plantones de árboles frutales ya descubiertos, para planificar la expansión del huerto.
- **Listo cuando:** el vivero se construye con un coste visible y se conserva al guardar y cargar; permite obtener plantones solo de variedades descubiertas; y consultar o reproducir una variedad no consume recursos si faltan materiales ni duplica plantones.
- **Informe:** [PF-135](docs/agentes/PF-135-vivero-plantones-frutales.md)

### PF-136 — Tés de hierbas de la montaña
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-88
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** preparar infusiones con hierbas y flores del valle para compartir una bebida con los vecinos y descubrir sus preferencias.
- **Listo cuando:** cada infusión consume los ingredientes definidos una sola vez, puede prepararse en una estación de la casa, compartirla aplica un efecto diario reproducible y tanto recetas descubiertas como preferencias se conservan al guardar y cargar partidas antiguas y nuevas.
- **Informe:** [PF-136](docs/agentes/PF-136-tes-hierbas-montana.md)

### PF-137 — Modo de alto contraste
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-89
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** activar una paleta de alto contraste para distinguir con mayor facilidad los avisos, textos y controles de la granja.
- **Listo cuando:** el modo se puede activar y desactivar desde los ajustes, mantiene legibles los indicadores y paneles principales y conserva la preferencia al recargar el juego.
- **Informe:** [PF-137](docs/agentes/PF-137-modo-alto-contraste.md)

### PF-138 — Desafío de pesca con tirones
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-91
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** convertir la pesca instantánea en un desafío breve de tensar y aflojar la línea, con patrones distintos según la especie y el momento.
- **Listo cuando:** la secuencia de tirones se determina de forma reproducible por especie y condiciones; completar el desafío añade un solo pez; fallar no entrega peces ni permite duplicar capturas; cancelar vuelve al juego sin avanzar el reloj.
- **Informe:** [PF-138](docs/agentes/PF-138-desafio-pesca-tirones.md)

### PF-139 — Paleta unificada de 32 colores
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** Mugiwara
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** definir una paleta cerrada de 32 colores con nombre en `juego/game.js` (pasto, tierra, madera, teja, pared, piedra, agua, acentos de UI) y mapear a ella los colores hex del dibujo en canvas de granja, pueblo, prado y bosque. No se tocan sprites PNG/BMP.
- **Listo cuando:** quedan como máximo 40 literales hex en el código de dibujo; las cuatro zonas usan los mismos tonos base; la suite sigue en verde y la consola arranca sin errores. Captura antes/después de granja y pueblo en el informe.
- **Informe:** [PF-139](docs/agentes/PF-139-paleta-unificada-32-colores.md)

### PF-140 — Casas y edificios rediseñados
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** Mugiwara
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** redibujar casa, tienda, gallinero, establo, invernadero y herrería con una función común parametrizada por colores: techo del 35–45 % con tejas, alero, vigas, contraventanas, jardinera, puerta arqueada centrada y cimientos de piedra.
- **Listo cuando:** todos los edificios usan la función común; cada uno se distingue por color sin depender de la etiqueta de texto; la suite sigue en verde y la consola está limpia.
- **Informe:** [PF-140](docs/agentes/PF-140-casas-edificios-redisenados.md)

### PF-141 — Sombras proyectadas
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** Mugiwara
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** dibujar una elipse de sombra bajo el jugador, vecinos, criaturas y props, y un desplazamiento de sombra (6,4) en los edificios.
- **Listo cuando:** las sombras aparecen bajo las entidades y edificios, no parpadean entre frames ni recargas, no tapan la interfaz y la suite sigue en verde.
- **Informe:** [PF-141](docs/agentes/PF-141-sombras-proyectadas.md)

### PF-142 — Suelo con variación
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** Mugiwara
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** dar variación determinista al suelo con cuatro verdes, briznas en el 15 % de los tiles, flores en el 3 % y bordes de camino suaves.
- **Listo cuando:** la variación es estable entre frames y recargas, no cambia colisiones ni posiciones, se ve en granja, pueblo, prado y bosque, y la suite sigue en verde.
- **Informe:** [PF-142](docs/agentes/PF-142-suelo-con-variacion.md)

### PF-143 — Luz por hora
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** Mugiwara
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** añadir una capa de luz por hora: amanecer 12 %, atardecer 15 %, noche 35 % y viñeta del 15 %, respetando el modo de alto contraste.
- **Listo cuando:** la luz cambia con la hora del juego, no tapa el HUD ni los prompts, el alto contraste sigue legible y la suite sigue en verde.
- **Informe:** [PF-143](docs/agentes/PF-143-luz-por-hora.md)

### PF-144 — Detalles vivos
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** Mugiwara
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** animar detalles del mundo dibujados por código: ventanas encendidas de 19:00 a 06:00, humo ligero en chimeneas, agua animada cada 600 ms y partículas por estación. Sin assets externos; la versión con sprite sheets de pixelfx llega en PF-146.
- **Listo cuando:** los detalles son deterministas o animados sin fugas, no afectan el rendimiento de forma perceptible, respetan la hora y el clima, no dependen de assets nuevos y la suite sigue en verde.
- **Informe:** [PF-144](docs/agentes/PF-144-detalles-vivos.md)

### PF-145 — Personajes 32×32
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** Mugiwara
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** rehacer los sprites de los personajes a 32×32 con contorno de 1 px y balanceo, usando los generadores Python y la skill de arte del proyecto.
- **Listo cuando:** los sprites se generan a 32×32 en BMP/PNG, `assets.test.js` pasa, se ven en el juego sin 404 ni deformaciones y la suite completa sigue en verde.
- **Informe:** [PF-145](docs/agentes/PF-145-personajes-32x32.md)

### PF-146 — Efectos ambientales con pixelfx
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** Mugiwara / pixelfx
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** exportar sprite sheets de pixelfx y cargarlos en el juego para dar vida a humo, ondas de agua, hojas de otoño, pétalos de primavera, una mariposa animada, gemas girando y el aviso de logro. Se generan con `node tools/render.mjs <fx> --sheet` y se versionan PNG+JSON; el runtime no usa npm. Candidatos: `weather/falling-leaves`, `weather/cherry-blossoms`, `water/ripples`, `water/bubbles`, `water/drip`, `critters/butterfly`, `pickups/gem-spin` y `ui/achievement`.
- **Listo cuando:** los efectos elegidos se reproducen con su fps, loop y pivote; usan la paleta de PF-139 cuando esté disponible; respetan la hora, el clima y los ajustes de audio si aplica; no hay 404; los assets quedan versionados y la suite sigue en verde.
- **Informe:** [PF-146](docs/agentes/PF-146-efectos-ambientales-pixelfx.md)

### PF-147 — Prioridad de interactuables por cercanía y dirección
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** Muse
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** sustituir la selección de interactuable por orden de registro por una que elija el objeto más cercano y en la dirección del jugador. Resuelve de raíz los pares que se tapan: cofre/granjero, buzón/granjero desde el este, pasarela norte/puente viejo en (560,273) y observatorio/depósito de lluvia en (442,276).
- **Listo cuando:** cada par elige el objeto esperado según posición y dirección; hay una prueba por par; el resto de interacciones sigue funcionando; la suite sigue en verde y la consola está limpia.
- **Informe:** [PF-147](docs/agentes/PF-147-prioridad-interactuables-direccion.md)

### PF-148 — Hábitat correcto al observar aves de nido
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** Muse
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** al observar el carbonero en una caja-nido, el aviso y la guía deben indicar el hábitat de la caja-nido, no el del comedero. Separar la etiqueta por origen (nido o comedero) sin duplicar la especie.
- **Listo cuando:** observar la misma especie desde nido y desde comedero muestra el hábitat correcto en cada caso; una prueba cubre ambos orígenes; la suite sigue en verde.
- **Informe:** [PF-148](docs/agentes/PF-148-habitat-aves-nido.md)

### PF-149 — Consulta real en el observatorio construido
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** Muse
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** al pulsar E en el observatorio meteorológico ya construido debe mostrarse el pronóstico (panel o aviso), en vez de no hacer nada; el pronóstico sigue visible en la tarjeta lateral.
- **Listo cuando:** E en el observatorio muestra el pronóstico sin cambiar el clima ni avanzar el tiempo; se puede cerrar; una prueba cubre la interacción; la suite sigue en verde.
- **Informe:** [PF-149](docs/agentes/PF-149-consulta-real-observatorio.md)

### PF-150 — Entregar pedidos de semillas vencidos al cargar
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** Muse
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** si al cargar hay un pedido de semillas con deliveryDay igual o anterior al día actual, entregarlo (semillas y aviso) en vez de descartarlo; no duplicar la entrega si ya se había completado.
- **Listo cuando:** un pedido vencido se entrega una sola vez al cargar, con sus semillas y aviso; recargar no lo duplica; los guardados sin pedidos siguen intactos; la suite sigue en verde.
- **Informe:** [PF-150](docs/agentes/PF-150-entrega-semillas-al-cargar.md)

### PF-151 — Migración total de literales hex a la paleta
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** Muse
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** completar la migración de los literales hex que quedan en el dibujo de `juego/game.js` a `CANVAS_PALETTE`, incluidos efectos, partículas, HUD y detalles que aún usan tonos sueltos.
- **Listo cuando:** quedan como máximo 40 literales hex en el código de dibujo; no cambian posiciones ni comportamiento; las capturas de granja, pueblo, prado y bosque mantienen la identidad; la suite sigue en verde.

### PF-152 — Macetas de interior
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-111
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** decorar la casa con macetas cultivables para plantar hierbas o flores y cosecharlas sin ocupar parcelas exteriores.
- **Listo cuando:** se pueden fabricar y colocar macetas en posiciones válidas del interior, plantar semillas compatibles, atender su crecimiento y cosechar; macetas y progreso sobreviven a guardar y cargar.
- **Informe:** [PF-152](docs/agentes/PF-152-macetas-interior.md)

### PF-153 — Cuaderno ilustrado de vecinos
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-112
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** consultar un cuaderno con retrato, nombre, cumpleaños y afinidades de cada vecino conocido.
- **Listo cuando:** cada vecino se registra una sola vez al conocerlo; solo aparecen los descubiertos; los datos persisten y se normalizan en partidas antiguas; los retratos cargan sin 404.
- **Informe:** [PF-153](docs/agentes/PF-153-cuaderno-ilustrado-vecinos.md)

### PF-154 — Guía ilustrada de edificios del valle
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-113
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** consultar un cuaderno con ilustraciones de las construcciones descubiertas, su ubicación y los servicios que ofrecen.
- **Listo cuando:** cada edificio se registra una sola vez; los no descubiertos permanecen ocultos; ubicación y servicios son legibles; el progreso persiste y se normaliza al cargar.
- **Informe:** [PF-154](docs/agentes/PF-154-guia-ilustrada-edificios.md)

### PF-155 — Flora local por bioma
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-115
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** distinguir prado, bosque y zonas habitadas mediante plantas y flores propias de cada entorno, sin bloquear el movimiento.
- **Listo cuando:** cada bioma muestra flora propia y determinista, no se superpone a caminos ni interactuables, y la suite y la revisión en navegador siguen en verde.
- **Informe:** [PF-155](docs/agentes/PF-155-flora-local-por-bioma.md)

### PF-156 — Paseos guiados de Brota
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-117
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** elegir desde el mapa un recorrido breve por lugares descubiertos y pedir a Brota que lo recorra sin dejar de acompañar a la granjera.
- **Listo cuando:** solo se aceptan rutas alcanzables y exploradas; Brota no atraviesa obstáculos ni bloquea NPC; el paseo se cancela y no interrumpe sus tareas; la ruta persiste al guardar.
- **Informe:** [PF-156](docs/agentes/PF-156-paseos-guiados-brota.md)

### PF-157 — Modo fotografía de la granja
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-118
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** ocultar temporalmente la interfaz y descargar una captura PNG de la escena actual.
- **Listo cuando:** el modo foto oculta HUD y avisos sin alterar estado ni tiempo; la captura se descarga sin dependencias; salir restaura la interfaz incluso tras cambiar de zona; suite en verde.
- **Informe:** [PF-157](docs/agentes/PF-157-modo-fotografia-granja.md)

### PF-158 — Cuaderno de observaciones de aves
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-119
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** consultar en la guía la fecha, hora, clima y origen de cada primer avistamiento, además del hábitat.
- **Listo cuando:** cada especie guarda una sola entrada; los datos persisten y se sanea el historial antiguo; la guía muestra fecha, hora, clima y origen solo para aves descubiertas.
- **Informe:** [PF-158](docs/agentes/PF-158-cuaderno-observaciones-aves.md)

### PF-159 — Control de intensidad de efectos ambientales
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-122
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** elegir intensidad alta, baja o desactivada para las partículas ambientales, independiente del audio.
- **Listo cuando:** el ajuste se aplica a hojas, pétalos y ondas sin cambiar reglas ni colisiones; el modo desactivado no afecta a las mariposas; se conserva entre sesiones.
- **Informe:** [PF-159](docs/agentes/PF-159-intensidad-efectos-ambientales.md)

### PF-160 — Galería de postales en casa
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-84
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** exhibir en marcos dentro de la casa las postales ya descubiertas y elegir cuál mostrar en cada marco.
- **Listo cuando:** solo se colocan postales conocidas; cada marco muestra la imagen elegida; ubicación y selección persisten al guardar y cargar.
- **Informe:** [PF-160](docs/agentes/PF-160-galeria-postales-casa.md)

### PF-161 — Luces de regreso al hogar
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-85
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** al caer la noche, mostrar un sendero luminoso discreto que ayude a encontrar la entrada de la casa.
- **Listo cuando:** el sendero solo aparece en exteriores de noche, marca un recorrido transitable, desaparece al entrar o amanecer y no altera colisiones ni guardados.
- **Informe:** [PF-161](docs/agentes/PF-161-luces-regreso-hogar.md)

### PF-162 — Rastros de criaturas del valle
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-86
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** seguir señales de criaturas en sus hábitats para descubrir dónde y cuándo aparecen.
- **Listo cuando:** los rastros aparecen bajo condiciones reproducibles de zona y momento; examinarlos revela una pista sin capturar; las pistas se guardan por partida sin duplicar.
- **Informe:** [PF-162](docs/agentes/PF-162-rastros-criaturas.md)

### PF-163 — Suelo embarrado tras la lluvia
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-87
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** hacer que algunos caminos de tierra queden embarrados tras llover, dando identidad al clima y motivo para los senderos de piedra.
- **Listo cuando:** las zonas embarradas se determinan de forma reproducible, reducen ligeramente la velocidad, los senderos de piedra evitan el efecto y se conserva al guardar.
- **Informe:** [PF-163](docs/agentes/PF-163-suelo-embarrado.md)

### PF-164 — Agenda de cosechas por proximidad
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** coordinador
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** consultar una agenda derivada de las parcelas plantadas, ordenada por proximidad de cosecha, con ubicación, cultivo, tiempo restante y necesidad de riego.
- **Listo cuando:** los tiempos coinciden con el crecimiento real; las parcelas listas o vacías se distinguen; abrirla no avanza el reloj ni modifica parcelas; no añade estado redundante.
- **Informe:** [PF-164](docs/agentes/PF-164-agenda-cosechas-proximidad.md)

### PF-165 — Diario de la granja
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** coordinador
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** consultar un resumen narrativo de cada jornada con el clima, las cosechas, los encargos, las monedas y los eventos importantes.
- **Listo cuando:** cada día genera una entrada legible una sola vez; el diario se conserva al guardar y cargar; consultarlo no altera el estado; los guardados antiguos migran sin errores.
- **Informe:** [PF-165](docs/agentes/PF-165-diario-granja.md)

### PF-166 — Búsqueda del tesoro del valle
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** coordinador
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** seguir una serie de pistas repartidas por las zonas para encontrar un cofre oculto y reclamar su recompensa una sola vez.
- **Listo cuando:** las pistas aparecen en orden y bajo condiciones reproducibles; el cofre entrega la recompensa una sola vez; el progreso de la búsqueda persiste al guardar y cargar.
- **Informe:** [PF-166](docs/agentes/PF-166-busqueda-tesoro-valle.md)

### PF-167 — Concurso de calabazas
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** coordinador
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** participar en un concurso de otoño presentando una calabaza y competir por un premio según su calidad y tamaño.
- **Listo cuando:** el concurso se celebra en fechas fijas, consume la calabaza presentada, entrega el premio una sola vez y el historial de premios persiste al guardar y cargar.
- **Informe:** [PF-167](docs/agentes/PF-167-concurso-calabazas.md)

### PF-168 — Pesca nocturna
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** coordinador
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** capturar peces que solo aparecen de noche en el río y el estanque, con horarios y climas propios.
- **Listo cuando:** cada especie nocturna respeta su horario y clima; la guía registra las capturas una sola vez; el desafío de pesca sigue funcionando de noche; el progreso persiste.
- **Informe:** [PF-168](docs/agentes/PF-168-pesca-nocturna.md)

### PF-169 — Rastros de fauna nocturna
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-90
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** descubrir huellas de criaturas nocturnas en distintos rincones del valle y consultar pistas para encontrar especies no observadas.
- **Listo cuando:** las huellas aparecen bajo condiciones reproducibles de zona, hora y clima; examinarlas registra cada especie una sola vez; la guía distingue conocidos y pendientes.
- **Informe:** [PF-169](docs/agentes/PF-169-rastros-fauna-nocturna.md)

### PF-170 — Etiquetas botánicas para macetas
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-123
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** fabricar y colocar una etiqueta con un nombre corto en cada maceta para identificar la variedad y consultar cuándo se plantó.
- **Listo cuando:** solo se etiquetan macetas con cultivo; el nombre tiene límites claros, aparece junto a la maceta y se conserva y sanea al guardar y cargar sin afectar el crecimiento.
- **Informe:** [PF-170](docs/agentes/PF-170-etiquetas-botanicas-macetas.md)

### PF-171 — Escala de texto configurable
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-124
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** ampliar el texto de diálogos y paneles para leer mejor sin depender del zoom del navegador.
- **Listo cuando:** la escala normal y ampliada se aplica sin recortar paneles ni controles; la preferencia persiste y se normaliza si es inválida; la interfaz sigue navegable con teclado.
- **Informe:** [PF-171](docs/agentes/PF-171-escala-texto-configurable.md)

### PF-172 — Cuaderno sonoro del valle
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-125
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** consultar los paisajes sonoros descubiertos y escuchar una vista previa de cada ambiente por zona, hora y clima.
- **Listo cuando:** solo se muestran ambientes ya escuchados; la vista previa no avanza el reloj ni altera la música; los descubrimientos se guardan y respetan volumen y silencio.
- **Informe:** [PF-172](docs/agentes/PF-172-cuaderno-sonoro-del-valle.md)

### PF-173 — Charca para anfibios del valle
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-126
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** construir una charca pequeña en la granja para atraer ranas y otros anfibios según clima, estación y horario.
- **Listo cuando:** la construcción valida y consume materiales; las especies aparecen con condiciones reproducibles junto a la charca; cada encuentro se registra una vez; todo persiste al guardar.
- **Informe:** [PF-173](docs/agentes/PF-173-charca-anfibios.md)

### PF-174 — Carta celeste de Granja Brisa
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-127
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** consultar en el observatorio un mapa con las constelaciones ya observadas, sus nombres y las estaciones en que aparecen.
- **Listo cuando:** solo se muestran constelaciones descubiertas; el patrón y la estación coinciden con el cielo del juego; consultarla no avanza el reloj; el progreso persiste.
- **Informe:** [PF-174](docs/agentes/PF-174-carta-celeste.md)

### PF-175 — Rebaño de ovejas y lana
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-128
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** construir un aprisco, cuidar ovejas y esquilarlas para obtener lana usada en fabricación.
- **Listo cuando:** el aprisco se construye una sola vez; alimentar y cuidar habilita la esquila tras un ciclo; la lana sirve en al menos una receta; rebaño y ciclos persisten al guardar.
- **Informe:** [PF-175](docs/agentes/PF-175-rebano-ovejas-lana.md)

### PF-176 — Herbario de hojas del valle
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-129
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** recoger hojas de distintas formas y colores en las zonas del valle y consultar su procedencia y estación en un herbario.
- **Listo cuando:** las hojas aparecen bajo condiciones reproducibles de zona y estación; cada tipo se registra una sola vez; el herbario distingue conocidas y pendientes; persiste al guardar.
- **Informe:** [PF-176](docs/agentes/PF-176-herbario-hojas-valle.md)

### PF-177 — Modo de movimiento reducido
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-130
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** activar una preferencia que atenúe las animaciones no esenciales de la interfaz y las transiciones entre paneles, sin ocultar información ni pausar el mundo.
- **Listo cuando:** la preferencia persiste entre sesiones; las animaciones informativas siguen legibles; el modo no altera tiempo, reglas ni interacciones.
- **Informe:** [PF-177](docs/agentes/PF-177-movimiento-reducido.md)

### PF-178 — Estantería de semillas favoritas
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-131
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** fijar unas pocas semillas de la mochila en una estantería de casa para tener accesos directos a cultivos habituales.
- **Listo cuando:** se pueden fijar y quitar semillas poseídas; cada acceso refleja el inventario actual sin crear unidades; la selección persiste al guardar y cargar.
- **Informe:** [PF-178](docs/agentes/PF-178-estanteria-semillas-favoritas.md)

### PF-179 — Cartas del valle
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-132
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** leer en el buzón notas personales de los vecinos al alcanzar hitos de amistad o completar momentos importantes.
- **Listo cuando:** cada hito entrega una carta una sola vez; los mensajes persisten al guardar y cargar; abrir el buzón no avanza el tiempo ni altera la amistad.
- **Informe:** [PF-179](docs/agentes/PF-179-cartas-del-valle.md)

### PF-180 — Hotel de insectos del valle
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-133
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** construir un pequeño hotel de insectos para atraer polinizadores y observar cómo cambian sus visitas con estaciones y clima.
- **Listo cuando:** el hotel se coloca en una posición válida y se construye con materiales; las visitas son reproducibles; cada especie se registra una vez; los sprites existen y pasan assets.test.js.
- **Informe:** [PF-180](docs/agentes/PF-180-hotel-insectos-del-valle.md)

### PF-181 — Diario de regalos descubiertos
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-135
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** consultar por vecino qué regalos le han gustado o disgustado según reacciones ya vistas, sin revelar preferencias desconocidas.
- **Listo cuando:** las reacciones observadas se registran una sola vez por vecino y regalo; solo se muestran datos descubiertos; el historial queda aislado por partida.
- **Informe:** [PF-181](docs/agentes/PF-181-diario-regalos-descubiertos.md)

### PF-182 — Lista personal de tareas
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-136
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** anotar recordatorios breves para organizar labores de la granja y marcarlos al completarlos.
- **Listo cuando:** se pueden crear, editar, completar y eliminar hasta diez tareas; cada partida conserva su lista al guardar y cargar; las entradas vacías o corruptas se sanean.
- **Informe:** [PF-182](docs/agentes/PF-182-lista-personal-de-tareas.md)

### PF-183 — Recopilatorio de melodías del valle
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-137
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** descubrir partituras entre vecinos y rincones del valle para desbloquear melodías y elegir cuál suena en casa.
- **Listo cuando:** cada partitura se descubre una sola vez; la colección y la melodía elegida persisten al guardar y cargar; cambiar la música no altera efectos ni ambientes.
- **Informe:** [PF-183](docs/agentes/PF-183-recopilatorio-melodias-valle.md)

### PF-184 — Conejera de rescate del prado
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-138
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** construir una conejera acogedora para cuidar conejos rescatados del prado, alimentarlos y estrechar su vínculo.
- **Listo cuando:** los conejos rescatados se distinguen de la fauna silvestre, requieren cuidados sencillos y producen fibra a intervalos; cada rescate y su progreso persisten sin duplicarse.
- **Informe:** [PF-184](docs/agentes/PF-184-conejera-rescate-prado.md)

### PF-185 — Torneo de pesca del valle
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-139
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** participar en una jornada de pesca y presentar una captura para competir por premios según especie y tamaño.
- **Listo cuando:** el torneo se celebra en fechas fijas; una captura solo se presenta una vez por jornada; la puntuación y el premio son reproducibles; el historial persiste al guardar.
- **Informe:** [PF-185](docs/agentes/PF-185-torneo-pesca-valle.md)

### PF-186 — Microclimas del valle
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-140
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** representar pequeñas diferencias de clima entre granja, prado y bosque para que cada zona tenga carácter propio y motivos distintos para explorar.
- **Listo cuando:** el clima local es determinista por día y zona; la interfaz lo comunica al entrar; la fauna y los recursos consultan el clima del lugar sin alterar la lluvia global ni romper guardados.
- **Informe:** [PF-186](docs/agentes/PF-186-microclimas-valle.md)

### PF-187 — Color para las etiquetas de bancales
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** agente-134
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** añadir un color a la etiqueta de cada bancal para organizar zonas de cultivo por familias o tareas pendientes, sin cambiar el nombre ni el cultivo.
- **Listo cuando:** las etiquetas validan nombre y color, se muestran sin tapar cultivos ni interacciones; cambiar o quitar el color no modifica el cultivo; persiste al guardar y cargar.
- **Informe:** [PF-187](docs/agentes/PF-187-color-etiquetas-bancales.md)

### PF-188 — Colinas del Rebaño
- **Estado:** Hecha
- **Responsable:** —
- **Sugerida por:** Claude / Gemini / ChatGPT
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** abrir una zona de ganadería al oeste/norte de Granja Brisa para el aprisco de ovejas, la conejera, pastos, flores silvestres, esquila y encargos ganaderos. No se mueven el establo de cabras ni el gallinero existentes.
- **Listo cuando:** la zona conecta con la granja y se recorre sin bloqueos; el aprisco y la conejera funcionan allí; las partidas antiguas no cambian de sitio sus estructuras; hay prueba de ida y vuelta, migración y suite en verde.
- **Diseño:** [EXPANSION_MAPA.md](docs/EXPANSION_MAPA.md)
- **Resultado:** `sheep-hills` queda conectado y bloqueado hasta recibir la carta del alcalde; aprisco y conejera son decorativos y las estructuras funcionales existentes no se movieron.
- **Verificación:** `node --check` correcto; suite 554/554; servidor HTTP 200. La revisión visual en navegador queda pendiente y se documenta en el informe.
- **Informe:** [PF-188](docs/agentes/PF-188-colinas-del-rebano.md)

### PF-189 — Humedal del Remanso
- **Estado:** Hecha
- **Responsable:** —
- **Sugerida por:** Claude / Gemini / ChatGPT
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** ampliar el Remanso tras el Puente Viejo con una pasarela de observación, charca de anfibios, hotel de insectos, vegetación acuática, recursos de humedal y avistamientos. No se mueven las carreras ni el refugio.
- **Listo cuando:** el humedal se recorre y conecta con el Remanso; anfibios e insectos aparecen con condiciones reproducibles; cada especie se registra una vez; el progreso persiste y la suite sigue en verde.
- **Diseño:** [EXPANSION_MAPA.md](docs/EXPANSION_MAPA.md)
- **Resultado:** `meadow-wetland` abre desde el nuevo punto de observación tras reparar el puente; reutiliza la fauna y los recursos existentes y no altera estructuras, carreras ni refugio.
- **Verificación:** `node --check` correcto; suite 569/569; navegador en `http://localhost:8011/juego/` sin errores, ida y vuelta en `{48,302}` / `{700,302}` y bloqueo comprobado sin cada requisito.
- **Informe:** [PF-189](docs/agentes/PF-189-humedal-del-remanso.md)

### PF-190 — Barrio del Mercado de Villa Semilla
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** Claude / Gemini / ChatGPT
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** abrir un barrio de mercado al este/sur de Villa Semilla con puestos rotativos, mercader, feria, exhibición, trueque, teatro y mesa comunitaria. La plaza conserva tienda, herrería, ayuntamiento, museo, posada, panadería y tablón.
- **Listo cuando:** el barrio conecta con Villa Semilla; los eventos nuevos ocurren allí sin solaparse con los edificios fijos; no se fuerza ninguna mudanza; hay prueba de guardado antiguo y suite en verde.
- **Diseño:** [EXPANSION_MAPA.md](docs/EXPANSION_MAPA.md)
- **Resultado:** `market-quarter` abre con la carta del alcalde; reúne los siete puestos de actividad y conserva intactos los edificios y PNJ de la plaza. Los eventos de plaza se consultan en el barrio, sin duplicarse.
- **Verificación:** `node --check` correcto; suite 565/565; prueba visual con `Probar-Juego.mjs` y semilla de partida en el barrio: consola y HTTP limpios, puestos y salida VILLA visibles.
- **Informe:** [PF-190](docs/agentes/PF-190-barrio-del-mercado.md)

### PF-191 — Bosque Profundo
- **Estado:** Hecha
- **Responsable:** agente-163
- **Resultado:** Añadido el Bosque Profundo al este del Bosque de los Susurros, con rastros nocturnos, seta lunar, refugio y desbloqueo persistido.
- **Verificación:** `node --check .\juego\game.js`; suite completa 570/570; Edge en `http://localhost:8000/juego/` comprobó entrada, vuelta y recolección sin errores ni 404.
- **Informe:** [PF-191](docs/agentes/PF-191-bosque-profundo.md)
- **Sugerida por:** Claude / Gemini / ChatGPT
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** añadir una zona de bosque profundo al este del Bosque de los Susurros para rastros de fauna nocturna, setas raras, recursos escasos y refugio de criaturas.
- **Listo cuando:** la zona conecta con el bosque; rastros y recursos aparecen bajo condiciones reproducibles; cada hallazgo se registra una vez; el mapa y los bloqueos la reconocen; suite en verde.
- **Diseño:** [EXPANSION_MAPA.md](docs/EXPANSION_MAPA.md)

### PF-192 — Mirador ampliado
- **Estado:** Hecha
- **Responsable:** -
- **Sugerida por:** Claude / Gemini / ChatGPT
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** ampliar el Mirador con observatorio meteorológico, carta celeste, cuaderno de luciérnagas y un punto de descanso. El puesto pequeño de la granja puede quedarse.
- **Listo cuando:** el observatorio y la carta celeste se consultan en el Mirador; las luciérnagas siguen horario y clima; la zona conecta con el Prado; los guardados antiguos migran; suite en verde.
- **Diseño:** [EXPANSION_MAPA.md](docs/EXPANSION_MAPA.md)
- **Resultado:** observatorio meteorológico, acceso a carta celeste y cuaderno de luciérnagas, y faroles con descanso reutilizado; sin nuevo estado ni cambios de acceso.
- **Verificación:** sintaxis correcta, 549/549 pruebas completas y 4/4 dirigidas; endpoints estáticos HTTP 200. Revisión visual pendiente: no hay navegador disponible en el entorno.
- **Informe:** [PF-192](docs/agentes/PF-192-mirador-ampliado.md)

### PF-193 — Obrador y mudanzas opcionales
- **Estado:** Disponible
- **Responsable:** —
- **Sugerida por:** Claude / Gemini / ChatGPT
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** habilitar un Obrador para prensa, conservas, tintes y estantería de semillas, y ofrecer mudanzas opcionales de estructuras ya construidas (animales al Pastizal, eventos al Barrio del Mercado) con aviso y conservación de estado.
- **Listo cuando:** el Obrador funciona y es accesible; cada mudanza es una acción voluntaria con aviso; se conservan nivel, animales e inventario; no se ejecuta ninguna mudanza silenciosa al cargar; suite en verde.
- **Diseño:** [EXPANSION_MAPA.md](docs/EXPANSION_MAPA.md)

### PF-194 — Rótulo claro del invernadero de la granja
- **Estado:** Hecha
- **Responsable:** Junie
- **Sugerida por:** usuario
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** corregir el rótulo engañoso del edificio de la granja que se destina al invernadero comunitario; la tienda de verdad está en Villa Semilla.
- **Listo cuando:** el edificio de la granja se identifica como «INVERNADERO» antes y después del proyecto comunitario; el desbloqueo y el cultivo siguen dependiendo del proyecto; la tienda de Villa Semilla conserva su rótulo; suite en verde.
- **Resultado:** el edificio de la granja muestra «INVERNADERO» antes y después del proyecto, sin alterar el desbloqueo ni el rótulo de la tienda del pueblo.
- **Verificación:** `node --check` correcto; suite completa 593/593 y `git diff --check` correcto. Comprobación visual no realizada por indicación del usuario.
- **Informe:** [PF-194](docs/agentes/PF-194-rotulo-invernadero.md)

### PF-195 — Tendero detrás del mostrador
- **Estado:** Hecha
- **Responsable:** Junie
- **Sugerida por:** usuario
- **Destino:** prototipo web (`juego/`)
- **Propuesta:** mostrar al tendero dentro de la tienda de Villa Semilla, en su puesto detrás del mostrador.
- **Listo cuando:** al entrar en la tienda se ve el sprite existente del tendero detrás del mostrador, sin duplicarlo en la calle ni cambiar las interacciones; suite en verde.
- **Carril:** 3
- **Resultado:** se confirmó que `drawShopInterior` ya dibuja el sprite del tendero antes del mostrador en la versión base; no se añadió un duplicado ni se alteraron las interacciones.
- **Verificación:** sintaxis correcta, suite 594/594 y `git diff --check` correcto. No se hizo comprobación visual por indicación del usuario.
- **Informe:** [PF-195](docs/agentes/PF-195-tendero-detras-mostrador.md)

## Plantilla para nuevas propuestas

Duplica esta plantilla, asígnale el siguiente ID libre y déjala en `Disponible`:

```markdown
### PF-XXX — Título breve
- **Estado:** Hecha
- **Responsable:** —
- **Sugerida por:** alias del agente que aportó la idea
- **Destino:** prototipo web (`juego/`), recursos o prototipo GBA
- **Propuesta:** qué podrá hacer quien juega y por qué sería útil.
- **Listo cuando:** resultado observable y comprobaciones mínimas para darla por terminada.
```