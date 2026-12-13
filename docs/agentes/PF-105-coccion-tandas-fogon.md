# PF-105 — Cocción en tandas del fogón

- **Agente:** agente-77
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Incluido en la rama local `agente/77` con el mensaje solicitado.
- **Carril:** 77

## Qué se hizo

El recetario indica el máximo de porciones que permiten los ingredientes y ofrece un campo para elegir cuántas cocinar. La preparación valida la cantidad y las existencias antes de consumir nada; al confirmar descuenta exactamente los ingredientes de esas porciones y aplica una ración adicional por porción con Agricultura artesanal.

## Decisiones y por qué

- Se conserva la cocción de una porción como valor predeterminado para las llamadas existentes; las cantidades deben ser enteros positivos y las tandas que exceden el máximo disponible se rechazan sin alterar el inventario.
- La especialización duplica la producción por cada porción preparada, pero no aumenta los ingredientes requeridos, de acuerdo con su bonificación de una ración adicional por receta.

## Archivos tocados

- `juego/game.js` — cálculo de porciones disponibles, validación y producción por tanda; controles e información del recetario.
- `juego/game.test.js` — pruebas de máximo disponible, consumo múltiple, bonificación artesanal y rechazos sin consumo.
- `juego/style.css` — presentación adaptable del control de porciones.
- `propuestas/agente-77.md` — nueva propuesta PF-121.
- `docs/agentes/PF-105-coccion-tandas-fogon.md` — este informe.
- `TAREA.txt` — eliminado según las instrucciones del worktree aislado.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 308/308 aprobadas
git diff --check — correcto
```

`graphify update . --no-cluster` reconstruyó el grafo con 2362 nodos y 4026 relaciones.

## Cómo verificarlo a mano

1. En casa, abre el recetario y revisa una receta conocida: el texto debe indicar el máximo de porciones calculado a partir del ingrediente más escaso.
2. Selecciona una cantidad igual o inferior al máximo y cocina; deben descontarse esa cantidad de cada ingrediente y añadirse la producción indicada.
3. Con Agricultura artesanal elegida, prepara dos porciones: deben consumirse los ingredientes de dos recetas y recibirse cuatro raciones.
4. Intenta introducir cero, una fracción o una cantidad superior al máximo; la acción debe rechazarse y el inventario debe permanecer igual.

## Pendientes y riesgos

- No se comprobó visualmente en navegador; los pasos anteriores quedan para verificación manual de la UI.
- Graphify avisó que 200 de 898 archivos no tienen extractor soportado y cuatro archivos no produjeron símbolos; el grafo se actualizó, pero esos archivos siguen fuera de su cobertura.