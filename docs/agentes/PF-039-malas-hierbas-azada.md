# PF-039 — Malas hierbas y azada

- **Agente:** agente-08
- **Fecha:** 2026-12-12
- **Estado final:** Hecha
- **Commit:** bcbfb6e (commit original; reescrito al rebasar sobre `integration`)
- **Carril:** 6

## Qué se hizo

En parcelas vacías junto a cultivos de la granja y del prado pueden brotar malas hierbas al amanecer. Las hierbas retrasan el crecimiento de los cultivos horarios en 18 horas y de los árboles frutales en un día; se quitan con `E` o espacio y pueden dejar una semilla silvestre. El estado se conserva al guardar y cargar.

## Decisiones y por qué

- La aparición usa una tirada determinista por día y parcela, con un 22% de probabilidad y un máximo de una hierba por amanecer elegible; así el comportamiento es reproducible en pruebas.
- Se fijó la demora horaria en 18 horas y la probabilidad de semilla en 30%, ya que la propuesta no especificaba valores numéricos.
- Los árboles frutales reciben el mismo retraso de un día que los cultivos horarios; quitar la hierba elimina el retraso, sin modificar su ciclo normal de maduración y rebrote.

## Archivos tocados

- `juego/game.js` — aparición, guardado, retirada y efecto de crecimiento; integración con árboles frutales.
- `juego/game.test.js` — aparición, retraso, retirada y saneamiento; regresión para la interacción con árboles frutales y aislamiento de sus pruebas de crecimiento diario.
- `juego/README.md` — controles y explicación de las hierbas.
- `PROPUESTAS_JUEGO.md` — cierre y verificación de PF-039, más resumen de la ola.
- `propuestas/agente-08.md` — propuesta futura de luciérnagas, conservada del commit de la rama; no forma parte del alcance de PF-039.
- `docs/agentes/PF-039-malas-hierbas-azada.md` — este informe.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test '--test-name-pattern=los árboles frutales maduran|cada frutal madura|las hierbas retrasan un día los árboles frutales' .\juego\game.test.js — 3/3
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 156/156
git diff --check — limpio
```

## Cómo verificarlo a mano

1. Inicia el servidor desde la raíz con `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. Planta y riega un cultivo junto a una parcela vacía; avanza los días hasta que brote una hierba y comprueba que el cultivo tarda más en madurar.
3. Acércate a la hierba y pulsa `E` o espacio; debe desaparecer, el retraso debe eliminarse y puede aparecer una semilla en la mochila.
4. Guarda y vuelve a cargar la partida para comprobar que las hierbas pendientes se conservan.

## Pendientes y riesgos

No se realizó una comprobación visual en navegador durante esta ronda de integración; queda pendiente confirmar allí los mensajes y el dibujo de las hierbas. La sintaxis, las pruebas automáticas y la conservación de las funciones integradas quedaron verificadas.