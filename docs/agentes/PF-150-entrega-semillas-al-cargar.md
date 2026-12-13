# PF-150 — Entregar pedidos de semillas vencidos al cargar

- **Agente:** agente-121
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** incluido en el commit PF-150 de la rama `agente/121`
- **Carril:** sistemas y comodidad

## Qué se hizo

Los pedidos de semillas con fecha de entrega igual o anterior al día guardado ahora se entregan al normalizar una partida: las semillas se suman al inventario y se conserva el aviso para mostrarlo al cargar. El pedido se elimina del estado pendiente y el aviso se consume antes de guardar, evitando repetir la entrega al volver a cargar.

## Decisiones y por qué

- Se conserva en el estado normalizado una cola temporal de avisos de entrega hasta mostrarla; así el aviso puede procesarse tras inicializar la interfaz sin confundirlo con las entregas del avance normal de días.
- Los avisos guardados se validan contra el catálogo actual y el tamaño de paquete; los guardados antiguos sin pedidos se normalizan a una cola vacía.

## Archivos tocados

- `juego/game.js` — normalización de pedidos, entrega al cargar y procesamiento/consumo del aviso.
- `juego/game.test.js` — regresiones de entrega vencida, entrega del día actual, recarga y guardados sin pedidos.
- `docs/agentes/PF-150-entrega-semillas-al-cargar.md` — este informe.
- `propuestas/agente-121.md` — propuesta nueva para el tablero.
- `TAREA.txt` — eliminado según las instrucciones del worktree.

## Pruebas

La prueba de regresión falló antes del cambio (`2 !== 7`) y pasó después. Verificación final:

```text
node --check .\juego\game.js
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
```

Resultado: sintaxis correcta; suite completa **416/416**. La prueba dirigida de pedidos y guardados antiguos también pasó (**2/2**).

## Cómo verificarlo a mano

1. Carga una partida que tenga en `seedOrders` un pedido válido cuyo `deliveryDay` sea igual o anterior al día actual.
2. Comprueba que aparecen las semillas en la mochila y el aviso «Llegó el paquete de …».
3. Vuelve a cargar la misma partida y confirma que no se suman semillas otra vez ni se repite el aviso.
4. Carga una partida sin pedidos de semillas y confirma que su inventario no cambia.

## Pendientes y riesgos

Ninguno.