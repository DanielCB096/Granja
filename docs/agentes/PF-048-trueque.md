# PF-048 — Rincón de trueque

- **Agente:** Junie-PF048-Ola4
- **Fecha:** 2026-12-11
- **Estado final:** Hecha
- **Commit:** — (no realizado; no solicitado)
- **Carril:** 3

## Qué se hizo

Se verificó en navegador el rincón de trueque de Villa Semilla, disponible por la tarde. La oferta pide una Carpa exacta y entrega una Semilla de fresa invernal en la mochila; después de completarla, el botón queda bloqueado hasta otro día.

## Decisiones y por qué

- La oferta solo presenta el objeto solicitado; se comprobó que entregar una Trucha se rechaza como `wrong-item`, en lugar de aceptar otro pez.
- El juego conserva el límite de un intercambio diario y muestra el estado completado al repetir la acción.
- Para dejar limpia la carga del juego, se declaró el estado `sharedMealDialogue` que faltaba y causaba un `ReferenceError` al actualizar la mesa común; se añadió un favicon de datos vacío para evitar la petición a un recurso inexistente.

## Archivos tocados

- `juego/game.js` — declaración del estado faltante de la mesa compartida; la lógica del trueque existente no se modificó.
- `juego/index.html` — favicon de datos para evitar la petición fallida al favicon por defecto.
- `PROPUESTAS_JUEGO.md` — cierre de PF-048 y reserva de PF-049.
- `docs/agentes/PF-048-trueque.md` — informe de cierre.

## Pruebas

```text
node --check .\juego\game.js
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
```

Resultado: sintaxis aprobada y 135/135 pruebas aprobadas. En navegador, la oferta solicitó `pescado_carpa`; `pescado_trucha` fue rechazado, la carpa se consumió, `semilla_fresa_invernal` llegó a la mochila y el segundo intento del día quedó deshabilitado. Cero errores de consola.

## Cómo verificarlo a mano

1. Abre `juego/index.html`, inicia partida y viaja a Villa Semilla durante la tarde.
2. Acércate al rincón de trueque y pulsa `E`; comprueba que la oferta identifica la Carpa solicitada y la Semilla de fresa invernal ofrecida.
3. Completa el intercambio y confirma que se consume una Carpa y aparece una semilla exclusiva en la mochila.
4. Vuelve a abrir la oferta ese mismo día: el intercambio debe estar bloqueado y la recompensa no debe duplicarse.

## Pendientes y riesgos

Ninguno.