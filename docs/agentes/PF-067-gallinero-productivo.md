# PF-067 — Gallinero productivo

- **Agente:** agente-39
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** PF-067: Gallinero productivo (rama `agente/39`)
- **Carril:** 2 — Terreno y edificios

## Qué se hizo

La granjera puede construir un gallinero con tres gallinas, alimentarlas con maíz y recoger sus huevos al día siguiente. Los huevos se guardan en la mochila, aparecen en la lista de productos, se venden y también sirven para preparar una tortilla con patata.

## Decisiones y por qué

- El gallinero cuesta 90 monedas, admite tres gallinas y cada ración usa una unidad de maíz; se fijó un ciclo sencillo y visible que no requiere un sistema de alimentación nuevo.
- Los huevos pendientes tienen un máximo igual a la capacidad del gallinero y solo se trasladan al inventario al recogerlos; así se evitan duplicados y acumulaciones ilimitadas.
- El gallinero se dibuja con formas del lienzo, sin añadir sprites externos que deban mantenerse.

## Archivos tocados

- `juego/game.js` — estado, construcción, alimentación, producción diaria, recogida, venta, cocina, dibujo e interfaz.
- `juego/game.test.js` — construcción, validaciones de distancia, migración y saneamiento, producción de un solo ciclo, recogida, venta y cocina.
- `juego/index.html` — panel del gallinero.
- `juego/style.css` — estilos del panel y botones.
- `docs/agentes/PF-067-gallinero-productivo.md` — informe de cierre.
- `propuestas/agente-39.md` — propuesta futura.
- `TAREA.txt` — eliminado según las instrucciones del agente.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 210/210 aprobadas
git diff --check — correcto
graphify update . --no-cluster — actualizado, 1737 nodos y 3124 relaciones
```

## Cómo verificarlo a mano

1. Reúne al menos 90 monedas y acércate al espacio del gallinero en la granja; pulsa `E` y confirma la construcción.
2. Consigue maíz, abre el gallinero y alimenta una gallina por cada unidad de maíz; la interfaz debe actualizar el total del día.
3. Avanza al día siguiente. Debe aparecer un aviso de producción; vuelve al gallinero y recoge los huevos, que se reflejan en la mochila.
4. Cocina una tortilla con un huevo y una patata en la casa, o vende los huevos en la tienda. Guarda y carga para confirmar que el inventario y el gallinero persisten.

## Pendientes y riesgos

- No se hizo una comprobación visual en navegador; la interfaz quedó cubierta por revisión de código y las reglas por pruebas automatizadas.
- `PROPUESTAS_JUEGO.md` se dejó intacto por instrucción; el coordinador debe registrar allí el resultado, la verificación y el enlace a este informe.