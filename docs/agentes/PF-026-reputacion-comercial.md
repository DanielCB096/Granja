# PF-026 — Reputación comercial

- **Agente:** Junie-Cooperativo
- **Fecha:** 2026-12-11
- **Estado final:** Hecha — cerrada en revisión al desbloquearse la suite
- **Commit:** —
- **Carril:** 1

## Qué se hizo

Las ventas acumulan reputación para la granja: al vender 5, 15 y 30 productos se desbloquean niveles que añaden un 5 %, 10 % y 15 % al pago, respectivamente. La tienda muestra el nivel y cuánto falta para el siguiente; el aviso de venta informa la bonificación y los ascensos, y el progreso se conserva al guardar y cargar.

## Decisiones y por qué

- Se cuentan unidades vendidas de forma acumulativa, en lugar de reiniciar el progreso por día, para que la reputación sea una meta permanente.
- La ventaja se aplica como bonificación al pago, en vez de cambiar el precio base del catálogo o introducir compradores nuevos; así el beneficio se entiende en el recibo y no altera otros sistemas de precios.
- El pago usa el nivel alcanzado al terminar la transacción, por lo que la venta que cruza un umbral ya recibe la nueva bonificación.
- Las partidas antiguas sin el campo de reputación comienzan en nivel 0; valores negativos se normalizan a cero.

## Archivos tocados

- `juego/game.js` — niveles, cómputo de ventas, bonificación, presentación en la tienda y persistencia.
- `juego/index.html` y `juego/style.css` — espacio visual para el progreso de reputación.
- `juego/game.test.js` — cobertura de umbrales, pagos, ventas inválidas y guardado/carga.
- `juego/README.md` — explicación del progreso y las bonificaciones.
- `PROPUESTAS_JUEGO.md` — cierre y enlace a este informe.
- `docs/agentes/PF-026-reputacion-comercial.md` — informe de cierre.

## Pruebas

Comandos ejecutados:

```text
node --test C:\Users\anxoD\Downloads\poke-farm-original\juego\game.test.js C:\Users\anxoD\Downloads\poke-farm-original\juego\house.test.js C:\Users\anxoD\Downloads\poke-farm-original\juego\audio.test.js
node --test-name-pattern="reputación comercial" C:\Users\anxoD\Downloads\poke-farm-original\juego\game.test.js
node --check C:\Users\anxoD\Downloads\poke-farm-original\juego\game.js
git -C C:\Users\anxoD\Downloads\poke-farm-original diff --check
```

Resultados: la suite completa pasó `79/79` antes de redactar este anexo. Después aparecieron pruebas concurrentes de `PF-046`, `PF-052` y `PF-036`; la ejecución más reciente pasó `91/94`, con tres fallos de afinidades climáticas de `PF-036`. La prueba focal de reputación pasó `1/1`, `node --check` terminó correctamente y `git diff --check` no encontró errores (Git avisó de conversión de LF a CRLF).

## Cómo verificarlo a mano

1. Inicia el juego, cosecha productos y véndelos en la tienda hasta acumular 4; comprueba que la tienda aún indica que falta 1 para el primer nivel.
2. Vende una unidad más y verifica que aparece el nivel 1 y que el aviso incluye el 5 % de reputación.
3. Vende hasta acumular 15 y después 30 productos; comprueba que el indicador sube a los niveles 2 y 3 y muestra bonificaciones del 10 % y 15 %.
4. Guarda y vuelve a cargar la partida; verifica que el nivel, las ventas acumuladas y el progreso hacia el siguiente umbral se conservan.

## Pendientes y riesgos

El cierre está pendiente hasta que la suite compartida vuelva a verde: la ejecución más reciente dejó tres fallos de pruebas concurrentes de afinidades climáticas (`PF-036`), no de economía. No se tocó ese carril ni se hizo una previsualización visual en navegador.

## Revisión posterior (2026-12-11)

- **Cerrada:** PF-036 terminó su carril y la suite volvió a verde. Verificada de forma independiente en `ba7ac0f`: 95/95, sin fallos. Se cerró la propuesta en el tablero.
- **Verificación externa:** la reputación se probó en navegador vendiendo 17 productos (410 → 575 monedas, nivel 2/3 con +10 %) y persiste al recargar.