# PF-038 — Encurtidos y secado

- **Agente:** agente-07
- **Estado:** Hecha
- **Alcance:** implementar la propuesta PF-038 del tablero en el prototipo web.

## Resultado

La casa incorpora una estación interactiva de frascos y rejilla. Se elige una cosecha y uno de dos métodos; cada tanda consume una unidad, ocupa uno de cuatro espacios y produce tras dos días un artículo vendible que no caduca.

Los lotes activos y los productos terminados sobreviven al guardado y a la carga. El panel muestra los espacios ocupados, la cosecha procesada y los días restantes.

## Verificación

- `node --check .\juego\game.js`
- `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js` — 142/142 pruebas aprobadas.
- Informe de cierre: [PF-038](../docs/agentes/PF-038-encurtidos-y-secado.md).