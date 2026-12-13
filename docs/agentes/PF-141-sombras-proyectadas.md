# PF-141 — Sombras proyectadas

- **Agente:** agente-114
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** incluido en el commit de cierre de PF-141 en `agente/114`
- **Carril:** PF-141

## Qué se hizo

Se añadieron sombras elípticas pixeladas al jugador, vecinos, criaturas, cultivos, decoraciones, mobiliario, recursos y elementos fijos del mundo. Los edificios proyectan la sombra con desplazamiento `(6, 4)`; las coordenadas se redondean para mantener un dibujo determinista y estable.

## Decisiones y por qué

- La elipse se compone con filas de `fillRect` y la paleta `CANVAS_PALETTE`, en vez de `ctx.ellipse`, para evitar antialiasing y mantener el estilo pixel art.
- Las sombras usan una opacidad fija y no se animan, evitando parpadeos y cambios de estado.

## Archivos tocados

- `juego/game.js` — geometría de sombra y renderizado de actores, edificios y props.
- `juego/game.test.js` — cobertura de simetría y determinismo de las filas de la elipse.
- `docs/agentes/PF-141-sombras-proyectadas.md` — informe de cierre.
- `propuestas/agente-114.md` — nota técnica de la propuesta.
- `TAREA.txt` — eliminado según las instrucciones de cierre.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 419 pruebas aprobadas
git diff --check — correcto
```

Verificación en navegador con `python -m http.server 8000` desde la raíz y `http://127.0.0.1:8000/juego/`: Edge headless mostró el Canvas de `768×448`; consola y red sin errores/404. Pulsar `D` movió al jugador a la derecha y cambió el contenido del Canvas; el HUD permaneció visible.

## Cómo verificarlo a mano

1. Ejecuta `python -m http.server 8000` desde la raíz y abre `http://localhost:8000/juego/`.
2. Comprueba las sombras bajo el jugador, vecinos, criatura acompañante, cultivos y props, así como el desplazamiento de las sombras de edificios.
3. Pulsa `D` o la flecha derecha y verifica que el jugador y su sombra se muevan juntos sin parpadeo ni interferir con la interfaz.

## Pendientes y riesgos

Ninguno. `PROPUESTAS_JUEGO.md` permanece intacto según la instrucción específica de esta tarea.