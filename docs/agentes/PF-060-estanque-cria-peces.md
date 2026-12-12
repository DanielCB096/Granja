# PF-060 — Estanque de cría de peces

- **Agente:** agente-22
- **Fecha:** 2026-12-12
- **Estado final:** Hecha
- **Commit:** `9ef23ca`
- **Carril:** 4 — Compañero y colección

## Qué se hizo

Se puede construir un estanque en la granja por 80 monedas, introducir peces disponibles desde la mochila y recoger unidades de su misma especie tras tres días. El límite conjunto es de tres peces; la población, los plazos y la producción pendiente se conservan al guardar y cargar.

Al integrar la rama sobre `integration`, se conservaron también el cuaderno meteorológico, los descansos en bancas y fogata, y los controles de ambos paneles para que no se superpongan.

## Decisiones y por qué

- El estanque tiene un coste de 80 monedas, una capacidad global de tres peces y produce una unidad por especie cada tres días; la propuesta no fijaba números y estos permiten probar un ciclo corto y comprensible.
- El estanque se dibuja con Canvas, sin añadir sprites; queda accesible desde todos los lados y no introduce bloqueos de movimiento.

## Archivos tocados

- `juego/game.js` — reglas de construcción, población, producción, recogida, saneamiento del guardado, interacción y dibujo.
- `juego/game.test.js` — pruebas de coste, ubicación, capacidad, producción, recogida y normalización.
- `juego/index.html` — panel accesible para soltar peces y recoger producción.
- `juego/style.css` — estilos del panel y su adaptación móvil.
- `PROPUESTAS_JUEGO.md` — cierre y verificación de PF-060.
- `propuestas/agente-22.md` — propuesta nueva para el tablero.

## Pruebas

```text
node --check .\juego\game.js
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
```

`node --check .\juego\game.js` pasó. La suite completa pasó: 154 pruebas, 0 fallos, 0 canceladas y 0 omitidas.

## Cómo verificarlo a mano

1. Inicia el servidor desde la raíz con `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. Consigue 80 monedas, acércate al sitio de cría señalado en la granja y pulsa `E` para construir el estanque; vuelve a pulsar `E` para abrirlo.
3. Pesca en el Prado del Río, regresa y suelta hasta tres peces disponibles. Comprueba que un cuarto no se puede introducir.
4. Deja avanzar tres días, vuelve al estanque y recoge la producción; confirma que no se puede recoger de nuevo hasta el siguiente ciclo.
5. Guarda y carga la partida, y comprueba que la población y la producción pendiente siguen ahí.

## Pendientes y riesgos

- No se realizó una comprobación visual en navegador; la presentación del panel y el arte Canvas quedan pendientes de revisión manual.