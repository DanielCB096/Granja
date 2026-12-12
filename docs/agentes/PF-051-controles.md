# PF-051 — Controles configurables

- **Agente:** Junie-PF051-Ola4
- **Fecha:** 2026-12-11
- **Estado final:** Hecha
- **Commit:** — (no realizado; no solicitado)
- **Carril:** 6 — Sistemas y comodidad

## Qué se hizo

Se verificó en Edge el panel de controles configurables. Se reasignó el movimiento hacia abajo a `I`, se comprobó que la tecla mueve al personaje y se ajustó la velocidad a 160 px/s. Las preferencias se restauraron al recargar el juego.

## Decisiones y por qué

- Se probó una tecla duplicada y una reservada desde el propio panel; ambas fueron rechazadas y los controles originales permanecieron intactos.
- No se modificó la lógica: la tarea consistía en validar en navegador una implementación y pruebas ya existentes.

## Archivos tocados

- `PROPUESTAS_JUEGO.md` — estado, resultado, verificación y enlace al informe de PF-051.
- `docs/agentes/PF-051-controles.md` — informe de cierre.

## Pruebas

```text
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
138/138 aprobadas

node --check .\juego\game.js
Correcto (código de salida 0)
```

En Edge, «Abajo» quedó como `I` y mover con esa tecla cambió el aviso de interacción. Asignar `I` también a «Arriba» mostró «Esa tecla ya está asignada a otra acción» y conservó `W`; asignar `M` a «Interactuar» mostró que está reservada y conservó `E`. Tras establecer 160 px/s y recargar, el panel volvió a mostrar `I` y 160 px/s. La consola no registró excepciones JavaScript.

## Cómo verificarlo a mano

1. Abre «Controles» desde el encabezado.
2. Selecciona «Abajo», pulsa `I` y cierra el panel; mover con `I` debe desplazar al personaje.
3. Intenta asignar `I` también a «Arriba»: se debe rechazar por duplicada y conservar `W`.
4. Intenta asignar `M` a «Interactuar»: se debe rechazar por reservada y conservar `E`.
5. Ajusta la velocidad, por ejemplo a 160 px/s, recarga la página y comprueba que la asignación y el valor siguen seleccionados.

## Pendientes y riesgos

Ninguno.