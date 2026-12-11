# PF-047 — Platos compartidos en la plaza

- **Agente:** Junie-PF047
- **Fecha:** 2026-12-11
- **Estado final:** Hecha
- **Commit:** — (no realizado; solicitado no hacer commit ni push)
- **Carril:** 3

## Qué se hizo

Se añadió una mesa común en Villa Semilla donde se puede compartir una ensalada o sopa cocinada. El vecino elegible más cercano camina hasta la mesa, prueba el plato y muestra un comentario relacionado con su ingrediente principal; la comida se consume al dejarla y el progreso de la visita se guarda.

## Decisiones y por qué

- Solo se ofrecen recetas cocinadas vendibles; se excluye el compost porque no es un plato para comer.
- Se permite una sola visita de comida activa a la vez para evitar reservas simultáneas de la mesa; el vecino se elige por distancia y los empates conservan el orden del mapa.
- La reacción se define por receta para asegurar que el comentario mencione su ingrediente principal sin depender de aleatoriedad.

## Archivos tocados

- `juego/game.js` — reglas de selección y consumo, movimiento del vecino, persistencia, interacción y render de la mesa y reacción.
- `juego/index.html` — panel para seleccionar platos de la mochila.
- `juego/style.css` — presentación adaptable del panel.
- `juego/game.test.js` — cobertura de selección, consumo, llegada, reacción, rechazos y guardado.
- `juego/README.md` — instrucciones para compartir comidas en la plaza.
- `PROPUESTAS_JUEGO.md` — resultado, verificación e informe de PF-047.

## Pruebas

```text
node --check .\juego\game.js
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
```

Resultado: sintaxis aprobada y 112/112 pruebas aprobadas.

## Cómo verificarlo a mano

1. Cocina una ensalada campesina o sopa del huerto en el fogón de casa y viaja a Villa Semilla.
2. Acércate a la mesa común de la plaza, pulsa `E` y selecciona el plato disponible.
3. Comprueba que el vecino más cercano camina hasta la mesa, aparece su comentario de degustación y la mochila pierde una unidad.
4. Guarda o recarga durante la visita y comprueba que el vecino completa el recorrido.

## Pendientes y riesgos

No se realizó una comprobación visual automatizada en navegador; la lógica, los casos inválidos y la persistencia se verificaron con pruebas automatizadas.