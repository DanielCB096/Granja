# PF-061 — Muebles para la casa de la granjera

- **Agente:** agente-23
- **Fecha:** 2026-12-12
- **Estado final:** Hecha
- **Commit:** El informe está incluido en el commit de esta rama; se omite el hash para evitar una referencia a sí mismo.
- **Carril:** 3 — Pueblo y vida social

## Qué se hizo

La granjera puede comprar sillones, estanterías, mesas auxiliares y macetas en la tienda, y colocar los muebles en el interior de su casa. La distribución y el mueble seleccionado se conservan al guardar y cargar; las posiciones que se solapan con objetos fijos, el paso de salida o el personaje se rechazan.

## Decisiones y por qué

- Los muebles tienen inventario, selección y reglas propios, separados de las decoraciones de la granja, para evitar que un mueble se coloque fuera de casa.
- Se conserva un pasillo despejado hacia la salida y se reutilizan los bloqueos fijos de la cocina y la cama para proteger las interacciones esenciales.
- Los muebles se dibujan con formas Canvas integradas, sin añadir assets que el sistema de sprites de NPC y criaturas requiera validar.

## Archivos tocados

- `juego/game.js` — catálogo, compra, selección, colocación, normalización, renderizado y colisiones de muebles.
- `juego/index.html` — sección de muebles en la tienda y títulos e instrucciones del menú contextual.
- `juego/house.test.js` — pruebas de compra, selección, posiciones inválidas, colisiones y persistencia.
- `docs/agentes/PF-061-muebles-casa.md` — informe de cierre.
- `propuestas/agente-23.md` — propuesta nueva del agente.
- `TAREA.txt` — eliminado según la instrucción de la tarea.

## Pruebas

```text
node --check .\juego\game.js
Correcto

node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
141/141 pruebas aprobadas; 0 fallos, cancelaciones u omisiones.

graphify update . --no-cluster
Correcto; grafo reconstruido con 1.395 nodos y 2.529 relaciones. Graphify avisó que 200/779 rutas no tienen extractor compatible.
```

## Cómo verificarlo a mano

1. Abre la tienda de Villa Semilla y compra uno de los muebles disponibles.
2. Entra en la casa, pulsa `P`, selecciona el mueble y pulsa `E` para colocarlo cuando la previsualización indique una posición libre.
3. Coloca muebles cerca de la cama, el fogón y la salida; comprueba que no se superponen con ellos ni impiden el paso.
4. Guarda la partida, vuelve a cargarla y comprueba que la distribución sigue en su sitio.

## Pendientes y riesgos

- No se pudo comprobar visualmente el Canvas en un navegador durante esta sesión; la presentación se verificó mediante las reglas y la suite automatizada.
- Graphify omitió 200/779 rutas no clasificadas, principalmente formatos sin extractor; el grafo de código se actualizó correctamente.
- `PROPUESTAS_JUEGO.md` permanece sin cambios para que el coordinador registre el cierre.