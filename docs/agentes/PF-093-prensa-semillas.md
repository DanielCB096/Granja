# PF-093 — Prensa de semillas

- **Agente:** agente-65
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** PF-093: Prensa de semillas (`agente/65`)
- **Carril:** 65

## Qué se hizo

Se añadió una prensa construible en la granja que convierte tres cosechas de una variedad en dos semillas de esa misma variedad al día siguiente. La tanda activa y la construcción sobreviven a la normalización del guardado; el panel muestra disponibilidad, progreso y resultado.

## Decisiones y por qué

- La prensa no requiere coste de materiales porque la propuesta no especifica ninguno; se reservó un punto fijo libre en el sur de la granja.
- La interfaz reutiliza estilos de panel existentes para evitar introducir reglas CSS duplicadas.

## Archivos tocados

- `juego/game.js` — reglas, persistencia, ciclo diario, interacción y panel de prensa.
- `juego/game.test.js` — construcción, restricciones, consumo, entrega y restauración de una tanda.
- `juego/index.html` — panel con selección de cultivo, progreso y mensajes.
- `graphify-out/graph.json` — grafo actualizado tras el cambio de código.
- `TAREA.txt` — eliminado según el flujo de la rama aislada.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 258 aprobadas, 0 fallidas, 0 omitidas
```

## Cómo verificarlo a mano

1. Abre `http://localhost:8000/juego/` y acércate al punto de la prensa en el sur de la granja; pulsa E para construirla.
2. Consigue tres unidades de un cultivo, vuelve a la prensa y pulsa E para abrir el panel; selecciona ese cultivo y empieza la tanda.
3. Comprueba que se descuentan tres cosechas, cierra el panel y avanza al día siguiente; la mochila debe recibir dos semillas de esa variedad.

## Pendientes y riesgos

Una captura de Edge confirmó que la prensa aparece dibujada en el espacio reservado al sur de la granja. No se comprobó visualmente el panel abierto; queda pendiente revisar esa interacción en navegador.