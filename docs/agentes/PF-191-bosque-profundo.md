# PF-191 — Bosque Profundo

- **Agente:** agente-163
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** — (no realizado, según las pautas del proyecto)
- **Carril:** 5 — Mundo y exploración

## Qué se hizo

Se añadió el Bosque Profundo al este del Bosque de los Susurros, con salidas de ida y vuelta, un sendero despejado, árboles y un refugio visible. El rastro lluvioso del tejón permite desbloquear la zona una sola vez; allí se puede encontrar la seta lunar, y el refugio admite visitas de fauna existente.

## Decisiones y por qué

- Se reutilizó el tejón y su sistema de rastros nocturnos para abrir el acceso, incluso si ya estaba descubierto en una partida anterior; así no se añade una recompensa o un registro duplicado.
- La seta lunar reutiliza el dibujo procedural existente de hongos y aparece en invierno con lluvia local; no necesita un sprite externo ni modifica recursos del bosque actual.
- El refugio permite que Brisa visite el Bosque Profundo sin declarar una especie nueva ni añadir arte de criaturas.

## Archivos tocados

- `juego/game.js` — conexiones, desbloqueo persistido, restricciones de rutas, bloqueadores, dibujo, rastro, recurso y refugio.
- `juego/game.test.js` — viaje, llegadas, migración, mapa y marcador, acompañante y contenido único.
- `juego/assets.test.js` — cobertura del arte procedural de la seta lunar.
- `juego/index.html` — etiqueta accesible del canvas.
- `PROPUESTAS_JUEGO.md` — cierre de PF-191.
- `docs/agentes/PF-191-bosque-profundo.md` — este informe.

## Pruebas

- `node --check .\juego\game.js` — correcto (código de salida 0).
- `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js` — 570 aprobadas, 0 fallidas, omitidas o canceladas.
- `graphify update . --no-cluster` — grafo reconstruido correctamente.
- Navegador Edge headless en `http://localhost:8000/juego/` — canvas visible; entrada desde el bosque, vuelta y reingreso correctos; la seta lunar se recogió y registró una sola vez; sin errores de consola ni respuestas HTTP fallidas de la página.

## Cómo verificarlo a mano

1. Desde la raíz, ejecuta `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. En el Bosque de los Susurros, durante lluvia local entre las 21:00 y medianoche, examina el rastro del tejón. El mensaje indica que se abrió el sendero al Bosque Profundo.
3. Cruza el letrero este para entrar; vuelve por la salida oeste y comprueba que apareces de nuevo en el bosque. El mapa de bolsillo muestra la zona y ambas conexiones.
4. En invierno lluvioso, recoge la seta lunar del Bosque Profundo y comprueba su registro en el herbario; su reaparición respeta el intervalo de ocho días.
5. Si el refugio está construido, explora el Bosque Profundo y selecciónalo como zona de atracción; una criatura existente puede visitarlo.

## Pendientes y riesgos

Ninguno. No se movieron recursos ni estructuras del bosque existente y no se añadieron criaturas que requieran sprites nuevos.