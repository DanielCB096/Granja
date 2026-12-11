# PF-025 — Calidad de cosecha

- **Agente:** Junie-PF025
- **Fecha:** 2026-12-11
- **Estado final:** Hecha
- **Commit:** —
- **Carril:** 1

## Qué se hizo

Las cosechas ahora pueden ser normales, buenas o excepcionales según el riego seguido, la lluvia y la hierba silvestre cercana. La mochila mantiene cada calidad por separado y la tienda paga un precio distinto; la partida conserva las calidades y los guardados antiguos cargan sus existencias como normales.

## Decisiones y por qué

- Se determinó la calidad mediante condiciones visibles de cuidado, en vez de azar, para que se pueda planificar y reproducir el resultado.
- Se asignaron multiplicadores de venta de 1×, 1,5× y 2×, redondeando hacia arriba a monedas enteras, en lugar de dejar todas las calidades al precio base.
- Encargos, recetas y diálogos consumen primero la calidad inferior para mantener predecible el uso de existencias; los guardados sin datos de calidad se normalizan como calidad normal.

## Archivos tocados

- `juego/game.js` — reglas de calidad, racha de riego, precios, inventario, guardado y presentación en la mochila y la cosecha.
- `juego/game.test.js` — cobertura de calidades, riego, lluvia, persistencia, venta y entrega de encargos.
- `juego/README.md` — descripción del efecto del cuidado en cosechas y precios.
- `PROPUESTAS_JUEGO.md` — resultado, verificación y enlace a este informe.
- `docs/agentes/PF-025-calidad-cosecha.md` — informe de cierre.

## Pruebas

Comandos ejecutados:

```text
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js
node --check .\juego\game.js
git diff --check
```

Resultados: suite `77/77` aprobada; `node --check` y `git diff --check` correctos.

## Cómo verificarlo a mano

1. Inicia el juego, planta un cultivo y cuídalo con riego en días consecutivos; también puedes probar una parcela junto a la hierba silvestre o una jornada lluviosa.
2. Cosecha cuando esté listo y comprueba que el aviso indica su calidad y que la mochila muestra el lote bajo esa calidad.
3. Repite con condiciones de cuidado distintas y vende los productos en la tienda; confirma que las calidades aparecen separadas y que su precio cambia.
4. Guarda y vuelve a cargar la partida para comprobar que se conserva el desglose de calidades.

## Pendientes y riesgos

Ninguno.