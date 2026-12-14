# PF-195 — Tendero detrás del mostrador

- **Agente:** Junie
- **Fecha:** 2026-12-14
- **Estado final:** Hecha
- **Commit:** —
- **Carril:** 3

## Qué se hizo

Se comprobó que la tienda de Villa Semilla ya dibuja el sprite existente del tendero dentro del interior, antes de la capa del mostrador, mediante `drawCharacter(assets.npcs.tendero, 320, 132, 0, false);` en `drawShopInterior`. La llamada está en la versión base del repositorio, así que no se añadió una segunda representación ni se modificó el código del juego.

## Decisiones y por qué

- Se conservó la implementación existente en vez de añadir otra llamada o modificar su posición: duplicar el sprite o alterar su ubicación sin una comprobación visual podría empeorar el resultado.
- No se hizo una prueba visual en navegador, conforme a la indicación del usuario.

## Archivos tocados

- `PROPUESTAS_JUEGO.md` — reserva, resultado y cierre de PF-195.
- `docs/agentes/PF-195-tendero-detras-mostrador.md` — este informe.
- `juego/game.js` — no se modificó; se confirmó la llamada existente en `drawShopInterior`.

## Pruebas

```text
node --check .\juego\game.js
Correcto (código 0).

node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
594 pruebas aprobadas; 0 fallidas, canceladas, omitidas o pendientes.

git diff --check
Correcto (código 0). Git mostró un aviso de finales de línea en juego/game.test.js; el archivo no figura modificado.
```

La prueba de assets confirma que existe el sprite estático y el de caminar del tendero. `graphify update . --no-cluster` no pudo ejecutarse porque el comando `graphify` no está disponible en este entorno.

## Cómo verificarlo a mano

1. Abrir el juego y entrar en la tienda de Villa Semilla.
2. Comprobar que el tendero aparece detrás del mostrador, junto a la caja, y que sigue apareciendo en su ubicación habitual en la calle.

Estos pasos no se ejecutaron porque el usuario pidió no hacer comprobación visual.

## Pendientes y riesgos

- No se confirmó visualmente la posición del tendero en el navegador; se verificó únicamente el render en código y que los assets existen.