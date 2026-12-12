---
name: suite-granja
description: Úsala al escribir o arreglar pruebas de Granja, al tocar juego/game.js, o cuando la suite falle o haya que decidir si una tarea puede cerrarse. Contiene los comandos, el estilo node:test y los errores clásicos de este repo.
---

# Suite de Granja

Node 24, `node:test` y `node:assert/strict`. Sin dependencias externas.

## Comandos

```powershell
node --check .\juego\game.js
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
```

Ejecuta desde la raíz del repo. Un archivo de pruebas que no compila tumba toda la suite: si ves `ReferenceError` al cargar, el problema está en `game.js`, no en el runner.

## Cómo están hechas

- `game.test.js`: reglas puras. Importa `const rules = require('./game.js')` y llama `rules.*`.
- `house.test.js`: interiores y estado de casas.
- `audio.test.js`: audio con dobles de `AudioContext`.
- `assets.test.js`: comprueba que existan los sprites declarados (`NPC_LAYOUT`, catálogo de criaturas y evoluciones). Falla si falta un `.bmp`.
- No hay DOM real: las pruebas de reglas no tocan `document`. La UI se verifica en navegador.

## Reglas al añadir pruebas

- Nombre en español y en una frase: `test('la rotación cansa la parcela tras tres siembras iguales', ...)`.
- Patrón AAA, una idea por prueba, `assert.equal`/`assert.deepEqual` de `node:assert/strict`.
- Cubre el caso feliz **y** el rechazo (lejos, duplicado, sin existencias, guardado corrupto).
- Si tu cambio añade estado persistente, prueba también `normalizeState` con datos viejos o inválidos.
- **No borres, comentes ni saltes pruebas** para pasar. Si una prueba existente ya no aplica, explica por qué en el informe y cámbiala con criterio.

## Errores clásicos de este repo

1. **Función no exportada**: si la pruebas llaman a `rules.foo` y `foo` no está en el objeto `rules`, no existe. Añádela ahí aunque esté declarada en otro punto del IIFE.
2. **Nombre duplicado en el IIFE**: dos `function foo()` en el mismo ámbito; gana la última y la anterior desaparece. Pasó con `donateMuseumProduct` (UI tapando reglas) y provocaba `Cannot access 'state' before initialization`.
3. **Orden importa**: en reglas con varias validaciones (ubicación, distancia, duplicado, inventario) el orden cambia el `code` devuelto y hay pruebas que lo fijan. Lee el contrato en el test antes de reordenar.
4. **Normalización de calidad**: `ensureCropQualityInventory` ajusta los contadores al inventario actual. Si descuentas inventario antes que la calidad, la normalización borra niveles (`buena`, `excepcional`). Consume la calidad primero.
5. **Assets**: un NPC/criatura nueva sin sprite no rompe `game.js`, pero sí `assets.test.js`. Es el canario que evita 404 silenciosos.

## Antes de cerrar

- `node --check` limpio y suite 100 % verde en la misma ejecución que citas en el informe.
- Si la suite falla por otro carril, no cierres: deja la tarea `En curso` y documenta el fallo con nombre de prueba.
