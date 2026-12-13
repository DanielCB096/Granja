# PF-063 — Vista previa del alcance del aspersor

- **Agente:** agente-35
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** integrado en `main` (`36a3b32`)
- **Carril:** 6

## Qué se hizo

Mientras se elige dónde colocar un aspersor, las parcelas cardinales que regará se resaltan con un marco y un relleno azul. La vista previa usa la misma cobertura que el riego real, exige estar en la granja, tener un aspersor, apuntar a una parcela libre, desbloqueada y a distancia de colocación, y desaparece al colocar o cancelar.

## Decisiones y por qué

- Se reutiliza `getSprinklerCoveredPlotIndices` para que la vista previa no pueda divergir de lo que riega el aspersor.
- Solo se muestra cuando el objetivo es una parcela válida: evita marcar alcance desde el pueblo o sobre parcelas ocupadas.
- No se modificó la lógica de riego ni el consumo del aspersor; el cambio es de presentación.

## Archivos tocados

- `juego/game.js` — función de vista previa, exportación y dibujo de las marcas azules.
- `juego/game.test.js` — pruebas de las parcelas previsualizadas y de los rechazos.
- `juego/README.md` — texto de ayuda actualizado.

## Pruebas

```text
node --check .\juego\game.js
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
```

Resultado en la rama: 207/207. Resultado en la integración de la ola 6: **221/221**.

## Cómo verificarlo a mano

1. Fabrica un aspersor y selecciona «Colocar aspersor».
2. Acércate a una parcela vacía: las cuatro parcelas cardinales deben marcarse en azul.
3. Cambia de parcela y comprueba que la marca se mueve; cancela con `Escape` y confirma que desaparece.
4. Coloca el aspersor y verifica que riega exactamente las parcelas marcadas al amanecer.

## Pendientes y riesgos

No se realizó la comprobación visual en navegador; la lógica de selección y los rechazos están cubiertos por pruebas automatizadas.
