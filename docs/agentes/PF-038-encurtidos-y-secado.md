# PF-038 — Encurtidos y secado

- **Agente:** agente-07
- **Fecha:** 2026-12-12
- **Estado final:** Hecha
- **Commit:** —
- **Carril:** 07

## Qué se hizo

Se añadió en la casa una estación de frascos y rejilla donde cada cosecha puede encurtirse o secarse durante dos días de juego. Los artículos procesados se venden por encima de la cosecha fresca, no caducan y tanto las tandas en curso como los productos terminados persisten al guardar y cargar.

## Decisiones y por qué

- Cada lote consume una unidad y ocupa uno de cuatro espacios durante exactamente dos días; se eligió una duración y capacidad fijas para que el progreso sea visible y fácil de equilibrar.
- Los productos procesados tienen artículos e inventario propios en vez de reemplazar la cosecha fresca; así el jugador puede decidir qué conservar y qué vender.

## Archivos tocados

- `juego/game.js` — reglas, saneamiento del guardado, inventario, estación, panel e interacción.
- `juego/game.test.js` — maduración, precios, capacidad, entradas inválidas y persistencia.
- `juego/index.html` — panel de frascos y rejilla.
- `juego/style.css` — presentación del panel y espacios.
- `juego/README.md` — instrucciones para quien juega.
- `PROPUESTAS_JUEGO.md` — cierre y verificación de PF-038.
- `propuestas/agente-07.md` — resumen de la propuesta asignada.
- `graphify-out/graph.json` — grafo de código actualizado.

## Pruebas

```text
node --check .\juego\game.js — aprobado
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 142/142 aprobadas
```

## Cómo verificarlo a mano

1. Inicia el juego desde el servidor local y consigue al menos una cosecha fresca.
2. Entra en casa, acércate al puesto rotulado «FRASCOS» junto al fogón y pulsa `E`.
3. Selecciona la cosecha, el método y pulsa «Iniciar tanda»; comprueba el consumo de una unidad y el espacio ocupado.
4. Cierra el panel y deja avanzar dos días de juego; al volver, el producto estará en la mochila y podrá venderse.

## Pendientes y riesgos

No se hizo una comprobación visual en navegador durante esta sesión; las reglas y la suite completa sí se ejecutaron correctamente.