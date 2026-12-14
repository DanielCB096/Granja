# Plan de mejoras del arranque

Corrige las 7 observaciones de la exploración desde cero (día 1, 07:00, 24 monedas).
Cada iteración es pequeña, se puede cerrar sola y deja la suite en verde.

## Iteración 1 — Primer contacto

**Observaciones 1 y 2.**

- El objetivo activo (granjero) tiene prioridad sobre cofre y buzón mientras `primera_charla` esté pendiente; o se mueve el punto de aparición para que el granjero sea el más cercano.
- El diálogo muestra avance (`1/2`) y la entrega de semillas se anuncia en pantalla al cerrar.
- Criterio: al aparecer, el prompt dice «Hablar con granjero»; tras la conversación hay 3 semillas y un aviso visible.
- Archivos: `juego/game.js`, `juego/game.test.js`.

## Iteración 2 — Textos por ubicación

**Observación 3.**

- Sustituir el texto genérico «Explora … acércate a una parcela, salida, vecino u orilla» por un texto por zona, con al menos: tienda interior («Acércate a la caja para comprar y vender, o a la puerta para salir»), casa, invernadero, abuela, mirador y bosque.
- Criterio: cada ubicación tiene su frase y ninguna menciona parcelas donde no las hay.
- Archivos: `juego/game.js`.

## Iteración 3 — Fila de semilla compacta y filtro «En temporada»

**Observación 4.**

- Fila de una o dos líneas: nombre, precio, «venta 14–42»; los cuatro precios de calidad, mercado y visitante pasan a un desplegable.
- Filtro conmutador «En temporada / Todas», recordando la elección en la sesión.
- Criterio: las 21 semillas caben en menos de la mitad de alto que ahora y el filtro oculta las fuera de época.
- Archivos: `juego/game.js`, `juego/style.css`, `juego/game.test.js`.

## Iteración 4 — Pestañas en la tienda y vender visible

**Observación 5 y 6.**

- Pestañas: **Semillas · Vender · Decoración · Mejoras**. La pestaña activa se guarda solo en memoria.
- Localizar y exponer la venta de cosecha en la pestaña «Vender»; si no existe, implementarla.
- Criterio: desde la caja se llega a vender en un clic y el panel no supera una pantalla por pestaña.
- Archivos: `juego/index.html`, `juego/game.js`, `juego/style.css`.

## Iteración 5 — El tendero dentro

**Observación 7.**

- Colocar el sprite del tendero detrás del mostrador (sin colisión ni interacción nueva; la caja sigue siendo el punto de compra).
- Criterio: al entrar se ve al tendero tras el mostrador y la caja sigue abriendo el panel.
- Archivos: `juego/game.js`.

## Reglas

- Una iteración por rama o por agente; la suite completa en verde antes de cerrar.
- Cada una con su propuesta PF y su informe en `docs/agentes/`.
- Orden recomendado: 1 → 2 → 3 → 4 → 5. Las tres primeras son de bajo riesgo.
