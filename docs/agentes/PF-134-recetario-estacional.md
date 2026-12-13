# PF-134 — Recetario estacional del valle

- **Agente:** agente-106
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** PF-134: Recetario estacional del valle
- **Carril:** asignación individual de agente-106

## Qué se hizo

Se añadieron cuatro recetas, una por estación, con ingredientes de cosecha y recursos silvestres del valle. Cada una se aprende al conversar con un vecino determinado y solo se puede cocinar en su estación; el recetario muestra temporada e ingredientes, y las recetas aprendidas siguen usando la normalización de guardado existente.

## Decisiones y por qué

- Se reutilizó el calendario de 28 días y los identificadores de recetas guardados, sin crear un campo nuevo ni invalidar partidas anteriores.
- Las cuatro fuentes de aprendizaje son conversaciones con el pescador, el maestro, la médica y la posadera; evitan modificar los archivos de diálogos generados y son reproducibles.
- Las fichas desconocidas mantienen ocultos el nombre y el producto, pero muestran la temporada y los ingredientes como pistas para encontrarlos.

## Archivos tocados

- `juego/game.js` — recetas, fuentes de aprendizaje, información estacional, restricciones y presentación del recetario.
- `juego/game.test.js` — descubrimiento, temporada, consumo y compatibilidad con partidas guardadas.
- `juego/README.md` — controles y explicación de las recetas estacionales.
- `graphify-out/graph.json` — grafo regenerado tras el cambio.
- `propuestas/agente-106.md` — propuesta nueva PF-140.
- `TAREA.txt` — eliminado según el encargo.
- `docs/agentes/PF-134-recetario-estacional.md` — este informe.

## Pruebas

```text
node --check .\juego\game.js
Resultado: correcto (código de salida 0).

node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
Resultado: 369/369 aprobadas; 0 fallidas, 0 canceladas y 0 omitidas.
```

## Cómo verificarlo a mano

1. Desde la raíz, ejecuta `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. Termina una conversación con el pescador, el maestro, la médica o la posadera para aprender su receta; el recetario confirma el descubrimiento.
3. En casa, abre la cocina y revisa que cada ficha muestre estación e ingredientes. Fuera de la estación indicada, la receta aparece bloqueada; en su estación, cocina una porción y comprueba que cada ingrediente baja en una unidad y el plato sube en una.
4. Guarda y vuelve a cargar la partida para comprobar que las recetas aprendidas continúan en el recetario.

## Pendientes y riesgos

- No se realizó comprobación visual en navegador desde esta sesión; la interfaz se verificó mediante las reglas, las pruebas y la sintaxis.
- `PROPUESTAS_JUEGO.md` permanece intacto por instrucción del encargo; corresponde al coordinador actualizar el estado y añadir el puntero al informe.