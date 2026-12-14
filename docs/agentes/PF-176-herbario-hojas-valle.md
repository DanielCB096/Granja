# PF-176 — Herbario de hojas del valle

- **Agente:** agente-147
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Incluido en el commit de cierre de la rama privada `agente/147`.
- **Carril:** 4 — Compañero y colección

## Qué se hizo

Se añadieron cuatro hojas recolectables, cada una con una forma, color, zona y estación fija. El herbario distingue especies pendientes de las descubiertas y muestra su procedencia y estación; los descubrimientos se conservan al guardar y cargar.

## Decisiones y por qué

- Se integraron las hojas en el sistema existente de recursos silvestres para reutilizar las reglas de zona, estación, regeneración y guardado, en lugar de crear una mecánica paralela.
- Las hojas no se venden ni se donan al museo; se priorizó su función de colección para que el herbario sea su destino principal.
- Las siluetas se dibujan en Canvas a partir de formas de píxeles, sin agregar sprites o dependencias.
- No se modificó `PROPUESTAS_JUEGO.md`, según la instrucción específica de la tarea; su estado y el resumen del tablero quedan para el coordinador.

## Archivos tocados

- `juego/game.js` — cuatro recursos, procedencia y estación en las entradas del herbario, renderizado pixel art y texto de interfaz.
- `juego/game.test.js` — contrato de hojas, rechazos por zona/estación, descubrimiento único y persistencia.
- `juego/index.html` — controles para recolectar hojas y consultar su procedencia y estación.
- `juego/README.md` — documentación de recolección y herbario.
- `propuestas/agente-147.md` — propuesta nueva del agente.
- `docs/agentes/PF-176-herbario-hojas-valle.md` — este informe.
- `TAREA.txt` — eliminado según el encargo.

## Pruebas

```text
node --check .\juego\game.js — aprobado
node --test --test-name-pattern=las hojas del valle .\juego\game.test.js — 1/1 aprobada
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 486/486 aprobadas
graphify update . --no-cluster — actualizado, 3404 nodos y 5700 aristas
```

## Cómo verificarlo a mano

1. Desde la raíz, ejecuta `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. Abre el herbario en la mochila y comprueba que las cuatro hojas figuren como pendientes, sin revelar zona ni estación.
3. En las zonas del prado y del bosque, interactúa con cada punto en su estación correspondiente; la hoja recolectada debe tener una silueta y color propios y revelar su procedencia, estación y regeneración.
4. Guarda y vuelve a cargar la partida: las entradas descubiertas deben seguir registradas.

## Pendientes y riesgos

- No se hizo una comprobación visual en navegador durante esta ejecución; revisar que las posiciones y siluetas se lean bien en el juego.
- `PROPUESTAS_JUEGO.md` permanece sin cambios y PF-176 seguirá figurando `En curso` hasta que el coordinador consolide el cierre.