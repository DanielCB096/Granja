# PF-057 — Marcadores personales en el mapa

- **Agente:** agente-32
- **Fecha:** 2026-12-12
- **Estado final:** Hecha
- **Commit:** `3007b715c430774975f588e4d2bc0fd8de8b36e9`
- **Carril:** 5 — Mundo y exploración

## Qué se hizo

El mapa de bolsillo permite guardar hasta tres señales con nombre y asociarlas a una de las zonas que muestra el mapa. Se pueden mover, renombrar o quitar desde el panel, y las señales se guardan en la ranura de partida activa.

## Decisiones y por qué

- Las señales se asocian a las cinco zonas de `MAP_EXITS` que aparecen en las tarjetas del mapa; se descartaron los interiores porque no tienen una tarjeta de zona en el mapa actual.
- Cada nombre admite hasta 40 caracteres y cada partida hasta tres señales, tal como delimita la propuesta.
- Al resolver el conflicto de integración se conservaron `weatherJournalOpen` y sus listeners, junto con el formulario y el estado de edición de marcadores; los pedidos iniciales usan `cropDefinitions`, como en `integration`.

## Archivos tocados

- `juego/game.js` — reglas de alta, edición, movimiento, borrado y normalización; integración del panel y persistencia.
- `juego/game.test.js` — altas, rechazos, límite, edición, movimiento, borrado y normalización de guardados antiguos.
- `juego/index.html` — formulario para nombrar y asignar señales.
- `juego/style.css` — estilos de formulario y marcadores por zona.
- `juego/README.md` — controles y persistencia del mapa.
- `graphify-out/graph.json` — grafo de código actualizado tras integrar los cambios.
- `propuestas/agente-32.md` — propuesta nueva solicitada.
- `PROPUESTAS_JUEGO.md` — reserva y cierre de PF-057.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 156/156 aprobadas
git diff --check — correcto
```

## Cómo verificarlo a mano

1. Inicia el juego, abre el mapa con `M` y crea una señal con nombre en una zona válida; debe aparecer en la tarjeta de esa zona.
2. Edita la señal y cambia su zona: debe aparecer en la tarjeta nueva y desaparecer de la anterior.
3. Recarga la partida y abre el mapa: la señal debe conservarse; quítala y confirma que desaparece.
4. Añade tres señales y confirma que el botón para añadir otra queda desactivado.

## Pendientes y riesgos

No se pudo hacer una comprobación interactiva en navegador: no hay un ejecutable `msedge`, `chrome` o `chromium` disponible en PATH. La consola, los recursos de red y la interacción visual deben comprobarse cuando haya un navegador disponible.