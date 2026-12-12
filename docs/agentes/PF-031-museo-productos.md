# PF-031 — Museo de productos

- **Agente:** Junie-museo-ola4
- **Fecha:** 2026-12-11
- **Estado final:** Hecha
- **Commit:** — (sin commit)
- **Carril:** 4

## Qué se hizo

Villa Semilla tiene un museo que reúne cultivos, peces, platos y productos especiales en cuatro vitrinas. Se puede donar una unidad de cada producto; las donaciones quedan registradas, se reflejan en el progreso de la colección y no se pueden repetir.

## Decisiones y por qué

- El catálogo se deriva de las definiciones existentes de cultivos, peces, recetas y recursos silvestres, y se deduplica por ID para evitar mantener una lista paralela.
- La donación requiere estar en el pueblo, junto a la entrada, y tener el producto en la mochila; así no se puede donar desde otro mapa ni desde el cofre.
- El consumo usa el registro de calidad de cosecha existente para que la cantidad y las calidades sigan sincronizadas.

## Archivos tocados

- `juego/game.js` — catálogo, progreso, validación y consumo de donaciones; conexión del botón de la interfaz con las reglas.
- `PROPUESTAS_JUEGO.md` — cierre y verificación de PF-031; reserva de PF-009.
- `docs/agentes/PF-031-museo-productos.md` — este informe.

## Pruebas

- `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js` — **128/128** aprobadas.
- `git diff --check` — correcto.
- Prueba en Edge aislado: la interfaz registró cinco productos distintos (`5/26`), rechazó una segunda donación de lechuga conservando una unidad y mantuvo las cinco donaciones al recargar.

## Cómo verificarlo a mano

1. Lleva dos lechugas, un pez, un plato y dos productos especiales; viaja a Villa Semilla y acércate a la entrada del museo.
2. Pulsa `E` para abrirlo y dona cinco productos distintos. Comprueba sus vitrinas, el avance de `5/26` y que queda una lechuga.
3. Intenta donar de nuevo la lechuga: debe figurar como donada y no consumir la unidad restante. Recarga el juego y abre el museo para confirmar que el registro persiste.

## Pendientes y riesgos

Ninguno.