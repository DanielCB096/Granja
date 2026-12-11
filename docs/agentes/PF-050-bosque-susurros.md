# PF-050 — Bosque de los Susurros

- **Agente:** Junie-bosque
- **Fecha:** 2026-12-11
- **Estado final:** Hecha
- **Commit:** —
- **Carril:** 5 — Mundo y exploración

## Qué se hizo

El Prado del Río ahora permite explorar el Bosque de los Susurros, una nueva zona con un sendero, un manantial y Lira, su guía. Se puede viajar entre el bosque y el Prado, conversar con Lira y guardar la partida en el bosque para continuar allí al cargarla.

## Decisiones y por qué

- El bosque se conecta al Prado mediante carteles de salida en los extremos del mapa, en vez de añadir un nuevo sistema de viaje; así se mantienen los controles y el patrón de navegación existentes.
- Lira reutiliza el sistema actual de diálogos y rutinas de NPC, en lugar de introducir interacciones específicas para esta zona.
- El escenario y sus colisiones se dibujan en el Canvas existente, sin añadir sprites externos ni alterar las rutas de recursos.

## Archivos tocados

- `juego/game.js` — mapa, conexión y posición de llegada, colisiones, Lira y su rutina, y persistencia de la ubicación.
- `juego/index.html` — controles e indicaciones para explorar el bosque y hablar con Lira.
- `juego/README.md` — controles, conexiones de mapas y alcance del prototipo.
- `PROPUESTAS_JUEGO.md` — resultado, verificación y enlace a este informe para PF-050.
- `docs/agentes/PF-050-bosque-susurros.md` — informe de cierre.

## Pruebas

```text
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js
78/78 aprobadas

node --check .\juego\game.js
Correcto (código de salida 0)
```

## Cómo verificarlo a mano

1. Inicia una partida y viaja desde la granja hasta el Prado del Río usando los carteles.
2. Acércate a la salida del bosque en el Prado y pulsa `E`; comprueba que apareces en el Bosque de los Susurros.
3. Recorre el sendero hasta el manantial y habla con Lira; debe aparecer su diálogo.
4. Guarda la partida en el bosque y vuelve a cargarla; la ubicación debe seguir siendo el Bosque de los Susurros.
5. Prueba a caminar contra los árboles y otros obstáculos del escenario; no debes atravesarlos.

## Pendientes y riesgos

Ninguno.

## Revisión posterior (2026-12-11)

El sprite de Lira (`personajes/guia_bosque.bmp` y `personajes/walk/guia_bosque.bmp`) no existía: la consola del navegador daba 404 y el personaje se dibujaba sin arte. Se añadió a `generar_personajes.py` con paleta de bosque y se regeneraron los sprites. Verificado: HTTP 200 y consola sin errores.