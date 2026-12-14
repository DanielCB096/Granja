# PF-149 — Consulta real en el observatorio construido

- **Agente:** agente-120
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** — (no realizado; consolida el coordinador)
- **Carril:** 120

## Qué se hizo

Al acercarse a un observatorio ya construido, E ahora lo selecciona antes que al depósito de lluvia cuando ambos están dentro del alcance. La interacción abre el cuaderno meteorológico con el pronóstico de tres días; la consulta no modifica el clima ni avanza el tiempo.

## Decisiones y por qué

- La prioridad solo aplica con el observatorio construido y dentro de su radio; así no se altera la selección del depósito al construir la estación ni se cambia la selección general de interactuables.

## Archivos tocados

- `juego/game.js` — regla pura de selección del observatorio construido y uso en la selección de interactuables.
- `juego/game.test.js` — regresión de la interacción en el área compartida y de la consulta sin cambios de estado.
- `docs/agentes/PF-149-consulta-real-observatorio.md` — informe de cierre.
- `propuestas/agente-120.md` — propuesta nueva solicitada.

## Pruebas

Comandos ejecutados y resultado exacto:

```text
node --check .\juego\game.js — correcto
node --test --test-name-pattern 'E consulta el observatorio construido cuando se solapa con el depósito de lluvia' .\juego\game.test.js — 1 aprobada
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 416 aprobadas, 0 fallidas
```

## Cómo verificarlo a mano

1. Construye el observatorio en la granja con 1 mineral de cobre y 1 mineral de hierro.
2. Acércate a la zona donde se solapan los alcances del observatorio y del depósito de lluvia y pulsa E.
3. Comprueba que se abre el cuaderno con el pronóstico de los próximos tres días; ciérralo con el botón o Escape y verifica que el día y el clima no cambiaron.

## Pendientes y riesgos

- No se modificó `PROPUESTAS_JUEGO.md`, como se pidió; su tarjeta PF-149 permanece `En curso` para que la cierre el coordinador.
- No se hizo commit, de acuerdo con la guía del proyecto.