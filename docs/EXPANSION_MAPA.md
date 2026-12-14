# Expansión del mapa de Granja — plan detallado

Objetivo: descongestionar Granja Brisa y Villa Semilla sin romper partidas antiguas. Plan contrastado con Claude, Gemini y ChatGPT.

## Principios (consenso de las tres IA)

1. **No mover a la fuerza lo ya construido.** Las estructuras existentes conservan su sitio y su estado. Lo nuevo nace en zonas nuevas.
2. **Primero contenido nuevo, después mudanzas opcionales.** Así una partida vieja nunca amanece con el establo en otro mapa.
3. **Cada zona se define en una frase.** Si una actividad no encaja en esa frase, no entra.
4. **Migración pequeña y no destructiva.** `saveVersion` y campos opcionales; las recompensas y desbloqueos ya completados no se repiten.
5. **Las zonas se desbloquean con una flag o una misión corta**, no aparecen todas de golpe.

## Identidad de cada zona

| Zona | Identidad en una frase |
|---|---|
| Granja Brisa | Hogar y agricultura |
| Casa | Vida doméstica y artesanía |
| Villa Semilla | Comercio, servicios y comunidad |
| Prado del Río | Recolección, pesca y minerales |
| Remanso del Prado | Ecosistemas acuáticos y observación |
| Bosque de los Susurros | Exploración y fauna |
| Mirador de las constelaciones | Astronomía, clima y luciérnagas |
| Invernadero comunitario | Cultivos experimentales |
| Casa de la anciana | Cocina tradicional y sabiduría |
| Colinas del Rebaño (nueva) | Ganadería tranquila |
| Humedal del Remanso (nueva) | Biodiversidad acuática |
| Barrio del Mercado (nueva) | Eventos, trueque y comercio ambulante |
| Bosque Profundo (nueva) | Fauna nocturna y recursos raros |

## Fase 1 — abrir espacio sin migrar nada

### Colinas del Rebaño
- Al oeste/norte de Granja Brisa, conectada por un camino de tierra.
- Contenido nuevo: aprisco de ovejas, conejera, pastos, flores silvestres, esquila, lana y encargos ganaderos.
- No se mueven el establo de cabras ni el gallinero existentes: las colinas son para las especies nuevas.
- Granja conserva casa, parcelas, cofre, buzón, gallinero, cabras, prensa, vivero, depósito, colmenas, refugio y carreras.

### Humedal del Remanso
- Ampliación del Remanso tras el Puente Viejo, con una pasarela de observación.
- Contenido nuevo: charca de anfibios, hotel de insectos, vegetación acuática, recursos de humedal y avistamientos.
- No se mueven carreras ni refugio; el humedal es para la fauna nueva.
- Da motivo para volver al Remanso después de reparar el puente.

## Fase 2 — descongestionar Villa Semilla

### Barrio del Mercado
- Al este/sur de Villa Semilla, conectado por una calle lateral.
- Contenido nuevo: puestos rotativos, mercader ambulante, feria, exhibición, trueque, teatro y mesa comunitaria en un recinto propio.
- Villa conserva tienda, herrería, ayuntamiento, museo, posada, panadería, plaza y tablón.
- Las actividades viejas se pueden **mudar opcionalmente** aquí en una fase posterior, con un PNJ y una misión corta.

## Fase 3 — zonas de exploración y mudanzas opcionales

### Bosque Profundo
- Al este del Bosque de los Susurros.
- Rastros de fauna nocturna, setas raras, recursos escasos y refugio de criaturas.
- Más oscuro y con menos caminos; sin servicios.

### Mirador ampliado
- Observatorio meteorológico, carta celeste, cuaderno de luciérnagas y un punto de descanso.
- El observatorio puede quedarse también en la granja como puesto pequeño; el Mirador gana la versión completa.

### Mudanzas opcionales (no automáticas)
- Prensa, conservas, tintes y estantería de semillas → Obrador.
- Establo de cabras, gallinero y colmenas → Pastizal, solo si el jugador acepta la mudanza.
- Teatro, feria y mercader → Barrio del Mercado.
- Cada mudanza conserva estado, nivel, animales e inventario, y muestra un aviso claro.

## Conexiones

```
                 [Mirador] cielo
                     |
[Colinas del Rebaño]—[GRANJA BRISA]—[Casa]
   ganado            |        |
                     |     [Casa anciana]
[Bosque Profundo]—[Bosque Susurros]—[Prado del Río]—[Remanso/Humedal]
                                         |
                                  [Invernadero]
                                         |
                              [VILLA SEMILLA]—[Barrio del Mercado]
```

## Migración y guardado
- Añadir `saveVersion` y campos opcionales de zona (`zoneUnlocks`).
- Las zonas nuevas nacen bloqueadas y se abren con una carta, una misión o una flag.
- Las estructuras existentes no cambian de `location` al cargar.
- Si se implementa una mudanza, debe ser una acción del jugador, no una migración silenciosa.
- Las recompensas de las misiones de desbloqueo se entregan una sola vez.

## Orden de implementación
1. PF-188 Colinas del Rebaño.
2. PF-189 Humedal del Remanso.
3. PF-190 Barrio del Mercado.
4. PF-191 Bosque Profundo.
5. PF-192 Mirador ampliado.
6. PF-193 Obrador y mudanzas opcionales.

Cada tarea deja: viaje de ida y vuelta, prueba de guardado antiguo, suite en verde y revisión en navegador.
