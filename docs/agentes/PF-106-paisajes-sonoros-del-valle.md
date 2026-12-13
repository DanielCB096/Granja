# PF-106 — Paisajes sonoros del valle

- **Agente:** agente-78
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** incluido en el commit final de la rama `agente/78`
- **Carril:** 6 — Sistemas y comodidad

## Qué se hizo

El valle cuenta con ambientes sintetizados que cambian entre ocho zonas, cuatro franjas del día y los climas despejado y lluvioso. Los cambios se suavizan sobre fuentes persistentes, sin crear pistas nuevas al viajar. Se añadió un volumen ambiental independiente que se conserva en las preferencias del navegador y respeta el silencio global.

## Decisiones y por qué

- Se generó el ambiente con Web Audio (tonos y ruido filtrado) en lugar de añadir grabaciones o dependencias, para mantener el juego sin recursos de audio externos ni build.
- Se usan cuatro franjas horarias con perfiles por zona y clima, manteniendo las transiciones sobre las mismas fuentes persistentes para evitar duplicados.
- El volumen ambiental predeterminado es 55 % para que el nuevo canal no opaque la música ni los efectos.

## Archivos tocados

- `juego/audio.js` — perfiles ambientales, fuentes persistentes, transiciones graduales y control de volumen.
- `juego/audio.test.js` — cobertura de perfiles, las 64 combinaciones, transición, volumen y silencio.
- `juego/game.js` — normalización y persistencia de preferencias, control UI y sincronización de escena.
- `juego/game.test.js` — normalización y persistencia del volumen ambiental.
- `juego/index.html` — deslizador y etiqueta accesible del volumen ambiental.
- `docs/agentes/PF-106-paisajes-sonoros-del-valle.md` — informe de cierre.
- `propuestas/agente-78.md` — propuesta futura.
- `TAREA.txt` — eliminado al cerrar el worktree asignado.

## Pruebas

```text
node --check .\juego\game.js
Correcto (código 0).

node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
Correcto: 309/309 tests, 0 fallos.

graphify update . --no-cluster
Correcto: grafo actualizado (2370 nodos, 4045 relaciones).
```

## Cómo verificarlo a mano

1. Abre `juego/` en un navegador y activa el sonido con una interacción.
2. Escucha el ambiente y viaja entre la granja, el prado y el bosque; deja avanzar el reloj o espera a que cambie el clima. Cada escena debe variar gradualmente sin acumular fuentes.
3. En el panel de controles cambia «Paisajes sonoros», prueba el silencio global y recarga la página; el ajuste ambiental debe persistir.

## Pendientes y riesgos

No se realizó una escucha manual en navegador; las pruebas cubren la lógica con un `AudioContext` de prueba. Conviene revisar en navegador el balance subjetivo de los tonos y el ruido ambiental.