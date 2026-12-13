# PF-122 — Cosechas especiales

- **Agente:** agente-94
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Incluido en el commit local de cierre de la rama `agente/94`.
- **Carril:** 1 — Economía agrícola

## Qué se hizo

Las cosechas válidas tienen una probabilidad reproducible del 10 % de incluir una unidad dorada, separada de las unidades con calidad normal y con un precio de venta triple. La mochila y la tienda reconocen la nueva calidad; su secuencia aleatoria se conserva al guardar y cargar sin cambiar las reglas de calidad ordinaria.

## Decisiones y por qué

- Se utiliza un generador pseudoaleatorio con semilla guardada, en vez de sortear con `Math.random()` en cada acción, para impedir que recargar repita o cambie la tirada.
- La cosecha dorada es una calidad de producto y no un cultivo distinto; así reutiliza inventario, almacenamiento y venta sin duplicar definiciones de cultivos.
- Se asigna como máximo una unidad dorada por cosecha y se fija su multiplicador en 3×; el resto conserva la calidad que ya determina el cuidado de la parcela.
- Se eligió la venta premium prevista por PF-122; no se añadieron encargos que exijan específicamente calidad dorada.

## Archivos tocados

- `juego/game.js` — probabilidad, semilla persistente, calidad dorada, precio y aviso de cosecha.
- `juego/game.test.js` — tiradas dorada y ordinaria, precio, persistencia, migración y semilla inválida; expectativas de inventario actualizadas.
- `docs/agentes/PF-122-cosechas-especiales.md` — informe de cierre.
- `propuestas/agente-94.md` — propuesta futura de encargos premium.
- `TAREA.txt` — eliminado según la instrucción de la tarea.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 367/367 aprobadas
git diff --check — correcto
graphify update . --no-cluster — actualizado: 2657 nodos y 4520 relaciones
```

## Cómo verificarlo a mano

1. Inicia el juego desde `http://localhost:8000/juego/` y cosecha cultivos maduros varias veces; la tirada dorada debe aparecer ocasionalmente.
2. Comprueba en la mochila que la unidad dorada se distingue de las demás y que la tienda paga tres veces el precio normal de ese producto.
3. Guarda y vuelve a cargar la partida: la unidad dorada debe seguir en el inventario.

## Pendientes y riesgos

- No se hizo una comprobación visual en navegador en este entorno; las reglas de cosecha, venta y persistencia se verificaron con pruebas automatizadas.
- La ruta implementada usa el valor de venta mayor; los encargos especiales que pidan expresamente productos dorados quedan como posible ampliación.
- Graphify informó que 200 de 934 archivos detectados no tienen extractor compatible y quedan fuera del grafo; la actualización del código terminó correctamente.