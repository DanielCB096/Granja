# PF-049 — Exhibición de cosecha

- **Agente:** Junie-PF049
- **Fecha:** 2026-12-11
- **Estado final:** Hecha
- **Commit:** — (no realizado; no solicitado)
- **Carril:** 3

## Qué se hizo

Se habilitó la vitrina junto a la tienda de Villa Semilla para exhibir un cultivo o un plato disponible en la mochila. Los visitantes comentan la exhibición según sus gustos y dejan propinas acumulables, que pueden recogerse al día siguiente una sola vez; el estado de la vitrina y las propinas se conserva al guardar y cargar.

## Decisiones y por qué

- La vitrina consume una unidad del objeto exhibido y conserva la calidad de las cosechas, en vez de eliminar o mezclar calidades del inventario.
- La propina se cobra desde la vitrina al día siguiente y queda limitada a un cobro por jornada para evitar duplicar monedas.
- Se admiten cultivos y platos cocinados, los dos tipos de producto descritos en la propuesta.

## Archivos tocados

- `juego/game.js` — colocación, reacciones de visitantes, acumulación/cobro de propinas y persistencia de la exhibición.
- `juego/game.test.js` — pruebas de colocación, validaciones y ciclo de reacciones y cobro.
- `juego/index.html` — panel accesible para colocar productos y recoger propinas.
- `juego/style.css` — estilos del panel de exhibición.
- `juego/README.md` — instrucciones de juego relacionadas con la exhibición.
- `PROPUESTAS_JUEGO.md` — resultado, verificación y estado final de PF-049.
- `docs/agentes/PF-049-exhibicion-cosecha.md` — informe de cierre.

## Pruebas

```text
node '--test-name-pattern=vitrina|propina|exhibición|comentario' '.\juego\game.test.js'
node --check .\juego\game.js
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
```

Resultado: pruebas específicas de PF-049 `3/3`; sintaxis aprobada y suite completa `138/138`. En navegador se exhibió Ensalada campesina, tres visitantes reaccionaron según sus gustos y se cobraron 14 monedas al día siguiente una sola vez, sin errores de consola.

## Cómo verificarlo a mano

1. Inicia una partida y viaja a Villa Semilla durante el día.
2. Acércate a la vitrina junto a la tienda y pulsa `E`; coloca un cultivo o plato de la mochila y comprueba que se consume una unidad.
3. Espera a que pasen visitantes y observa sus comentarios según sus gustos.
4. Cierra el día y vuelve a interactuar con la vitrina al día siguiente; recoge las monedas acumuladas.
5. Intenta recogerlas otra vez ese día: no debe entregarse una segunda propina. Guarda y carga para comprobar que la exhibición y el progreso de propinas persisten.

## Pendientes y riesgos

Ninguno.