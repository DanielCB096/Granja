# PF-027 — Expansión del terreno

- **Agente:** Junie-PF027
- **Fecha:** 2026-12-11
- **Estado final:** Hecha
- **Commit:** —
- **Carril:** 2

## Qué se hizo

La granja puede ampliarse comprando dos bancales en orden: el oriental añade cuatro parcelas y el del sur otras cuatro. Las parcelas desbloqueadas y el nivel de expansión se conservan al cargar la partida; si una decoración ocupa el espacio ampliado, se reubica para no perderla.

## Decisiones y por qué

- Las ampliaciones se compran secuencialmente en vez de permitir elegir cualquiera desde el inicio, para presentar el terreno como una progresión gradual.
- Si una decoración ocupa terreno recién habilitado, se busca una nueva posición libre en vez de cancelar la compra o eliminarla.

## Archivos tocados

- `juego/game.js` — niveles de expansión, costos, parcelas desbloqueables, persistencia y reubicación de decoraciones.
- `juego/index.html` — sección de ampliaciones en la tienda.
- `juego/style.css` — desplazamiento vertical de la tienda para mostrar sus secciones.
- `juego/README.md` — documentación de la compra y sus efectos.
- `PROPUESTAS_JUEGO.md` — resultado, verificación y enlace a este informe.
- `docs/agentes/PF-027-expansion-terreno.md` — informe de cierre.

## Pruebas

- `node --test .\juego\game.test.js .\juego\audio.test.js .\juego\house.test.js` — 79/79 aprobadas.
- `node --check .\juego\game.js` — correcto.
- `git diff --check` — correcto.

## Cómo verificarlo a mano

1. Inicia el juego, reúne en el Prado del Río dos bayas silvestres y una hierba aromática, y obtén al menos 90 monedas.
2. Abre la tienda y compra el Bancal oriental; vuelve a la granja y comprueba que aparecen cuatro parcelas nuevas y que puedes plantar en ellas.
3. Reúne dos hierbas aromáticas y dos setas del prado, además de 160 monedas; compra el Bancal del sur y comprueba que se habilitan cuatro parcelas más.
4. Recarga la partida y verifica que ambas ampliaciones siguen disponibles y que las decoraciones desplazadas permanecen en la granja.

## Pendientes y riesgos

No se realizó una comprobación visual en navegador; los pasos anteriores describen cómo verificar la experiencia manualmente.