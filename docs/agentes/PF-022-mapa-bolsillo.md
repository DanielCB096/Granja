# PF-022 — Mapa de bolsillo del valle

- **Agente:** Junie-PF022-ola3 (sin anexo original)
- **Fecha:** 2026-12-11
- **Estado final:** Hecha
- **Commit:** —
- **Carril:** 5 — Mundo y exploración
- **Nota:** el agente cerró el trabajo pero no dejó informe ni actualizó el estado en el tablero. Este anexo lo reconstruyó el coordinador a partir del código, las pruebas y la nota de bloqueo que sí quedó en el tablero.

## Qué se hizo

El juego tiene un panel «Mapa de bolsillo» que se abre con `M` o con el botón del encabezado. Muestra la zona actual, marca cuál es con «Estás aquí» y lista las salidas de cada zona con su etiqueta y destino, incluidos los interiores como la casa y la casa de la anciana. El mundo no se pausa mientras está abierto.

## Decisiones y por qué

- El mapa se genera desde `getPocketMap(location)` en la lógica del juego, no desde el HTML, para que las salidas salgan siempre de la misma fuente que el movimiento real.
- Se listan todas las zonas, no solo la actual y sus vecinas, para que sirva de referencia del valle completo.
- Los interiores se incluyen como zona propia; sin ellos el mapa mentiría al entrar en una casa.

## Archivos tocados

- `juego/game.js` — `getPocketMap`, render del panel y reinicio al cambiar de zona.
- `juego/index.html` — botón «Mapa», panel y texto de ayuda.
- `juego/style.css` — tarjetas de zona y estado actual.
- `juego/README.md` — tecla `M` y alcance del mapa.
- `juego/game.test.js` — dos pruebas: ubicación y salidas por zona, y zona interior.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 112/112
```

## Cómo verificarlo a mano

1. Abre el juego y pulsa `M`: debe aparecer el mapa con «Estás aquí» en Granja Brisa.
2. Viaja a Villa Semilla y vuelve a abrir el mapa: la marca debe estar en Villa Semilla.
3. Entra a la casa y comprueba que también aparece como zona propia con su salida.
4. Con el mapa abierto, camina: el mundo debe seguir respondiendo.

## Pendientes y riesgos

Ninguno funcional. El riesgo es de proceso: la tarea se cerró sin anexo, y sin la nota de bloqueo habría sido imposible saber qué se había hecho.
