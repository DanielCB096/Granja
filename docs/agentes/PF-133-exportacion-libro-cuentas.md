# PF-133 — Exportación del libro de cuentas

- **Agente:** agente-105
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Incluido en el commit local de PF-133
- **Carril:** 105

## Qué se hizo

El libro de cuentas ahora permite descargar los movimientos de la partida en un archivo CSV con columnas de día, tipo, importe y motivo. El archivo usa encabezados en español, BOM UTF-8 y escape CSV para conservar correctamente los motivos con comas o comillas; exportar no altera el estado de la granja.

## Decisiones y por qué

- Se utiliza el orden de registro y la normalización existente del libro, en vez de exportar resúmenes diarios, para conservar cada movimiento individual y descartar datos inválidos.
- Se añade un botón dentro del diálogo del libro y un archivo fijo `libro-de-cuentas.csv`; no se añade estado persistente porque la descarga es una consulta de solo lectura.
- No se modificó `PROPUESTAS_JUEGO.md`, de acuerdo con la instrucción del worktree aislado; el coordinador consolida allí el cierre.

## Archivos tocados

- `juego/game.js` — serialización CSV, descarga y enlace del botón del libro.
- `juego/index.html` — botón «Descargar CSV» dentro del diálogo.
- `juego/game.test.js` — formato, orden, escape, datos inválidos, libro vacío e inmutabilidad.
- `docs/agentes/PF-133-exportacion-libro-cuentas.md` — informe de cierre.
- `propuestas/agente-105.md` — propuesta nueva para consolidación.
- `TAREA.txt` — eliminado según la instrucción de cierre.

## Pruebas

Comandos ejecutados y resultado:

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 370/370 correctas
git diff --check — correcto
graphify update . --no-cluster — actualizado (2657 nodos, 4520 relaciones)
```

Graphify avisó que 200 archivos sin extractor compatible fueron omitidos; la extracción compatible terminó correctamente.

## Cómo verificarlo a mano

1. Inicia una partida, realiza una compra o venta y abre «Libro de cuentas» desde la barra superior o con `L`.
2. Pulsa «Descargar CSV» y abre `libro-de-cuentas.csv` en una hoja de cálculo o editor de texto; comprueba los encabezados «Día», «Tipo», «Importe (monedas)» y «Motivo» y los movimientos individuales.
3. Compara el saldo del juego antes y después; guarda y vuelve a cargar la partida para comprobar que la exportación no cambió el saldo ni los movimientos guardados.

## Pendientes y riesgos

- No se realizó una comprobación visual interactiva en navegador; conviene validar el botón y la descarga en escritorio y móvil.
- `PROPUESTAS_JUEGO.md` conserva PF-133 en curso para que el coordinador consolide el estado y el enlace al informe.