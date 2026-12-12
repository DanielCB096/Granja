---
name: grafo-granja
description: Úsala para preguntas de arquitectura o de relaciones en Granja (dónde está algo, qué llama a qué, qué se rompe si cambio X), apoyándote en el grafo graphify ya construido en graphify-out/.
---

# Grafo de código de Granja

Ya existe `graphify-out/graph.json` (extracción local, sin LLM) con el código y la documentación del repo. Úsalo antes de leer `game.js` entero: el archivo tiene miles de líneas.

## Consultar

```powershell
graphify query "donde se calcula el progreso del museo"
graphify query "..." --dfs          # seguir una ruta concreta
graphify path "cocinar" "guardado"  # camino entre dos conceptos
graphify explain "normalizeState"   # vecinos de un nodo
graphify affected "consumeCropQualityInventory"  # qué depende de eso
graphify god-nodes --top 15         # hubs del proyecto
```

Cada nodo cita `source_location`; úsalo para abrir el archivo y confirmar antes de editar.

## Cuándo usar el grafo y cuándo grep

- **Grafo:** «cómo se relaciona X con Y», «qué usa este estado», impacto de cambiar una función, mapa general de `game.js`.
- **Grep/lectura directa:** buscar un string exacto, un id de UI, un texto de diálogo o una línea concreta. Es más rápido y gratis.

El grafo cubre código y docs; los binarios (`.bmp`, `.png`) se omiten, así que para assets usa `assets.test.js` y el sistema de archivos.

## Actualizar

Tras cambios de código:

```powershell
graphify update . --no-cluster
```

Es local y no gasta tokens. La extracción semántica de docs nuevos requiere `/graphify` dentro de un agente.

`graphify-out/` está ignorado por git: no lo commitees.
