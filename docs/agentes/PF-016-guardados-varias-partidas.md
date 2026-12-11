# PF-016 — Guardados con varias partidas

- **Agente:** Junie-PF016
- **Fecha:** 2026-12-11
- **Estado final:** Hecha
- **Commit:** —
- **Carril:** 6

## Qué se hizo

El menú «Partidas» permite crear hasta tres partidas independientes, cargar una concreta y borrar solo la elegida. Los guardados existentes se migran a la primera ranura; al borrar la partida activa se carga otra disponible, o queda una partida nueva sin guardar si no quedan ranuras.

## Decisiones y por qué

- Se limitó el gestor a tres ranuras fijas para mantener la interfaz sencilla; cada una conserva su progreso separado.
- Se migra el guardado antiguo a la primera ranura y se mantiene actualizada la clave anterior con la partida activa como respaldo de compatibilidad.
- Si se borra la ranura activa, se selecciona otra disponible para evitar que el guardado automático vuelva a crear la partida borrada.

## Archivos tocados

- `juego/game.js` — persistencia por ranura, migración, selección, creación y borrado.
- `juego/game.test.js` — pruebas de migración, límite, actualización aislada y borrado.
- `juego/index.html` — botón «Partidas» y panel de gestión.
- `juego/style.css` — estilos adaptables para el panel y sus ranuras.
- `juego/README.md` — instrucciones para gestionar las partidas.
- `PROPUESTAS_JUEGO.md` — estado, resultado, verificación y enlace al informe.
- `docs/agentes/PF-016-guardados-varias-partidas.md` — informe de cierre.

## Pruebas

- `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js` — 95/95 aprobadas.
- `node --check .\juego\game.js` — correcto.
- `git diff --check` — correcto.

## Cómo verificarlo a mano

1. Inicia el juego con un guardado antiguo y abre «Partidas»; debe aparecer en la primera ranura con su progreso.
2. Crea otra partida, avanza en ella y recarga la página; la segunda ranura debe conservar su estado.
3. Carga la primera ranura y comprueba que recupera su estado sin modificar la segunda.
4. Borra una ranura y confirma el diálogo; solo esa desaparece. Si era la activa, se carga otra existente; si era la última, el juego queda en una partida nueva sin ranura activa.

## Pendientes y riesgos

No se realizó una comprobación visual en navegador; los pasos anteriores describen la verificación manual pendiente.