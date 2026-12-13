# PF-108 — Libro de cuentas de la granja

- **Agente:** agente-80
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Incluido en el commit local de PF-108
- **Carril:** No indicado en la ficha PF-108

## Qué se hizo

Cada movimiento de monedas queda registrado una sola vez con su tipo, importe, día y motivo. El nuevo libro muestra los movimientos agrupados por jornada y el balance neto, y se puede consultar sin afectar el saldo.

El registro se guarda en cada partida y se sanea al cargar; guardados anteriores comienzan con un libro vacío. El acceso está disponible desde la barra superior o con `L`.

## Decisiones y por qué

- Se registran importes como enteros seguros; movimientos nulos, fraccionarios, sin motivo o que dejarían el saldo bajo cero se rechazan para preservar la consistencia.
- Los movimientos de un mismo día se agrupan al consultar, pero se conservan individualmente para mostrar sus motivos y evitar contar un resumen como otro movimiento.
- `PROPUESTAS_JUEGO.md` no se modificó, tal como indicó la tarea; la nueva idea PF-121 queda en `propuestas/agente-80.md` para consolidación.

## Archivos tocados

- `juego/game.js` — registro central de movimientos, normalización, resumen diario y diálogo del libro.
- `juego/index.html` — acceso y panel del libro de cuentas.
- `juego/style.css` — presentación de balances y movimientos diarios.
- `juego/game.test.js` — pruebas de compras, ventas, agregación, persistencia, saneamiento y rechazos.
- `propuestas/agente-80.md` — propuesta PF-121 para exportar el libro contable.
- `TAREA.txt` — eliminado según la instrucción de cierre.

## Pruebas

Comandos ejecutados y resultado:

```text
node --check .\juego\game.js — correcto
node --test '--test-name-pattern=libro|compras y ventas|movimiento inválido' .\juego\game.test.js — 4/4 correctas
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 309/309 correctas
git diff --check — correcto
graphify update . --no-cluster — actualizado (2370 nodos, 4067 relaciones)
```

## Cómo verificarlo a mano

1. Inicia una partida y realiza una compra o venta que modifique las monedas.
2. Abre «Libro de cuentas» desde la barra superior o pulsa `L`; verifica que el día muestre el importe, el motivo y el balance neto.
3. Cierra el panel con `Escape` o «Cerrar», guarda y vuelve a cargar la partida; comprueba que el movimiento permanece y que consultar el panel no cambia el saldo.

## Pendientes y riesgos

- No se realizó una comprobación visual interactiva en navegador; conviene validar la presentación del panel en escritorio y móvil.
- La actualización del grafo informó que 200 archivos sin extractor compatible se omitieron; la extracción de código sí terminó correctamente.