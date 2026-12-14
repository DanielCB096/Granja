# Expansión del mapa de Granja

Objetivo: repartir las actividades para que la Granja Brisa y Villa Semilla dejen de estar saturadas. Las zonas nuevas conservan el estilo pixel art y no cambian las reglas de juego: solo mueven lugares, añaden conexiones y migran los estados construidos.

## Zonas nuevas

### Pastizal (`pasture`)
- Al norte de Granja Brisa; salida en el camino superior de la granja.
- Reúne la producción animal: establo de cabras, gallinero, colmenas, refugio de criaturas, aprisco de ovejas, conejera, charca de anfibios y hotel de insectos.
- Espacio libre para futuras especies y recintos. Sin parcelas de cultivo.

### Obrador (`workshop`)
- Interior de la granja, acceso por la puerta del cobertizo.
- Reúne la producción y transformación: prensa de semillas, conservas, tintes, estantería de semillas e historial de tandas.
- Sin animales ni eventos.

### Afueras de Villa Semilla (`village-outskirts`)
- Al este de Villa Semilla; salida en el camino lateral del pueblo.
- Reúne los eventos: teatro ambulante, mercader, feria de temporada y torneo de pesca.
- La plaza del pueblo se queda con los servicios fijos.

### Bosque Profundo (`deep-forest`)
- Al este del Bosque de los Susurros.
- Reúne exploración y fauna: rastros de criaturas, fauna nocturna, setas raras, recursos escasos y refugio de criaturas.
- Más oscuro y con menos caminos; sin edificios de servicios.

## Zonas existentes que se amplían

### Mirador de las constelaciones (`lookout`)
- Añade observatorio meteorológico, carta celeste, cuaderno de luciérnagas y un punto de descanso.
- Se llega desde el Prado, como ahora.

### Remanso del Prado (`meadow-riverbank`)
- Añade estanque, pesca de orilla, anfibios y el torneo de pesca como actividad puntual.
- Se llega tras reparar el Puente Viejo.

## Reparto de actividades

| Actividad | Zona actual | Zona nueva |
|---|---|---|
| Establo de cabras, gallinero, colmenas, refugio de criaturas | Granja | Pastizal |
| Aprisco de ovejas, conejera, charca de anfibios, hotel de insectos | Granja (ola 13) | Pastizal |
| Prensa de semillas, conservas, tintes, estantería de semillas | Granja / casa | Obrador |
| Teatro, mercader, feria, torneo de pesca | Villa / Prado | Afueras de Villa |
| Observatorio meteorológico, carta celeste, luciérnagas | Granja / Mirador | Mirador |
| Rastros, fauna nocturna, setas raras | Bosque | Bosque Profundo |
| Pesca, anfibios, estanque | Prado / Remanso | Remanso ampliado |

## Conexiones

- Granja Brisa ↔ Pastizal (norte).
- Granja Brisa ↔ Obrador (puerta del cobertizo).
- Villa Semilla ↔ Afueras (este).
- Bosque de los Susurros ↔ Bosque Profundo (este).
- Prado ↔ Mirador y Prado ↔ Remanso (ya existen).

## Migración y guardado

- Los estados construidos (`goatStable`, `chickenCoop`, `beehives`, `seedPressBuilt`, `fruitNurseryBuilt`, etc.) no guardan posiciones: al mover el sitio, la estructura construida aparece en la zona nueva sin perder progreso.
- Los objetos colocados por el jugador en la granja se quedan donde están; solo se mueven los sitios fijos.
- Las partidas antiguas deben seguir cargando y mostrar los sitios nuevos en su zona; `normalizeState` no debe romper si faltan campos de zona.
- El mapa de bolsillo, las salidas, los bloqueos y la cámara deben reconocer las zonas nuevas.

## Orden de trabajo

1. PF-188 Pastizal completo (zona + animales + migración).
2. PF-189 Obrador completo (zona + producción + migración).
3. PF-190 Afueras de Villa (zona + eventos + migración).
4. PF-191 Bosque Profundo (zona + exploración + migración).
5. PF-192 Mirador ampliado (observatorio, carta celeste, luciérnagas).
6. PF-193 Remanso ampliado (estanque, pesca, anfibios).

Cada tarea debe dejar la suite en verde, una prueba de viaje de ida y vuelta, otra de migración de guardado antiguo y una revisión en navegador.
