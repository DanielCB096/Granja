# PF-177 — Modo de movimiento reducido

- **Agente:** agente-148
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** commit de cierre PF-177 en la rama agente/148
- **Carril:** 6

## Qué se hizo

Se añadió en Controles y audio una preferencia persistente para reducir las animaciones y transiciones CSS de la interfaz. Los avisos siguen visibles y el modo no cambia el reloj, las reglas ni la simulación del mundo.

## Decisiones y por qué

- La preferencia usa una clave de `localStorage` separada de las partidas, para conservarla entre sesiones y ranuras de guardado.
- Se reducen los tiempos de animación y transición en CSS, sin modificar la simulación de canvas ni ocultar contenido informativo.

## Archivos tocados

- `juego/game.js` — normalización, lectura/escritura, carga, aplicación y eventos de la preferencia.
- `juego/index.html` — control accesible y texto explicativo.
- `juego/style.css` — reducción de duración de animaciones y transiciones.
- `juego/game.test.js` — pruebas de saneamiento, persistencia y presencia de avisos.
- `docs/agentes/PF-177-movimiento-reducido.md` — informe de cierre.
- `propuestas/agente-148.md` — nueva propuesta de juego.
- `TAREA.txt` — eliminado según el encargo.

## Pruebas

```text
node --check .\juego\game.js — correcto (código de salida 0)
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 487/487; 0 fallos
```

## Cómo verificarlo a mano

1. Servir el proyecto desde la raíz con `python -m http.server 8000` y abrir `http://localhost:8000/juego/`.
2. Abrir **Controles y audio** y activar **Reducir animaciones y transiciones no esenciales**.
3. Probar los efectos hover de los botones y abrir/cerrar varios paneles; deben aparecer con movimiento reducido y los avisos deben seguir leyéndose.
4. Recargar la página y volver a Controles y audio; la casilla debe seguir activada. Desactivarla debe restaurar los tiempos visuales normales.

## Pendientes y riesgos

- No se hizo comprobación visual en navegador; los pasos anteriores quedan para verificación manual.
- `PROPUESTAS_JUEGO.md` no se modificó, tal como pide la tarea del worktree aislado; el coordinador puede consolidar el estado final.