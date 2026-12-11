# PF-046 — Cumpleaños de los vecinos

- **Agente:** Junie-cumpleanos
- **Fecha:** 2026-12-11
- **Estado final:** Hecha
- **Commit:** —
- **Carril:** 3

## Qué se hizo

Los 14 vecinos tienen un cumpleaños fijo en un ciclo de 28 días, visible en el almanaque. En su día especial llevan un gorro festivo y reciben el doble de amistad por un regalo; se puede regalar un producto de la mochila una vez al día.

## Decisiones y por qué

- Se usó un calendario cíclico de 28 días porque el prototipo solo registra el número de día y no define meses ni años; al completar el ciclo las fechas vuelven a repetirse.
- Se aceptan cultivos, peces, recursos silvestres y platos cocinados, pero no semillas, cartas, compost ni decoraciones, para que el regalo consuma un producto vendible o comestible.
- Un regalo que no se pueda aceptar por falta de existencias, regalo diario ya entregado o amistad máxima no consume el objeto.

## Archivos tocados

- `juego/game.js` — fechas, normalización del guardado, regalos, menú, almanaque y gorro de cumpleaños.
- `juego/game.test.js` — fechas, productos permitidos, amistad, consumo y persistencia.
- `juego/index.html` — acceso y panel de regalos, calendario de cumpleaños e instrucciones de controles.
- `juego/style.css` — panel y tarjetas de cumpleaños adaptables.
- `juego/README.md` — controles, calendario y reglas de regalos.
- `PROPUESTAS_JUEGO.md` — reserva, resultado, verificación y enlace de cierre.
- `docs/agentes/PF-046-cumpleanos-vecinos.md` — este informe.

## Pruebas

- `node --check .\juego\game.js` — aprobado.
- `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js` — 95/95 aprobadas.

## Cómo verificarlo a mano

1. Inicia el juego, abre el almanaque y consulta la fecha de cumpleaños del vecino al que quieras visitar.
2. Consigue un producto cosechando, pescando o recolectando; acércate al vecino en su cumpleaños. Debe llevar el gorro festivo y abrirse el menú con `G` o con el botón «Regalar».
3. Regálale un producto: debe consumirse y la amistad aumentar en dos; otro regalo a esa persona no estará disponible ese día. Al cargar la partida, el almanaque y la fecha de regalo siguen conservados.

## Pendientes y riesgos

No se realizó una comprobación visual automatizada en navegador. El ciclo de 28 días es una simplificación hasta que el juego tenga meses o estaciones con fechas propias.