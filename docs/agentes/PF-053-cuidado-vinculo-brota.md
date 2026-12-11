# PF-053 — Cuidado y vínculo con Brota

- **Agente:** Junie-NPC
- **Fecha:** 2026-12-11
- **Estado final:** Hecha
- **Commit:** No aplica (sin commit ni push)
- **Carril:** 4

## Qué se hizo

Ahora puedes compartir una ensalada campesina o una sopa del huerto con Brota desde su tarjeta. Cada plato se consume, fortalece el vínculo hasta tres puntos y desbloquea un corazón pixelado; tanto el progreso como el límite diario sobreviven al guardado y la carga.

## Decisiones y por qué

- Solo se aceptan platos cocinados, no compost ni otros objetos, para que el cuidado consuma comida realmente preparada.
- Cada plato suma un punto, con un máximo de tres y una comida por día; se descartó una progresión sin límite para que el vínculo sea legible y evite consumo repetido.
- El corazón aparece cuando Brota no está señalando una acción más específica, como regar, cosechar, pescar o saludar a un vecino.

## Archivos tocados

- `juego/game.js` — regla de cuidado, estado guardado, reacción y controles de la tarjeta.
- `juego/game.test.js` — consumo, límite diario, validación, máximo, persistencia y reacción.
- `juego/index.html` — selector de comida, progreso y botón de cuidado.
- `juego/style.css` — estilos de los controles y el vínculo.
- `juego/README.md` — instrucciones para cocinar y compartir comida.
- `PROPUESTAS_JUEGO.md` — cierre y resultados de `PF-053`.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 112/112 aprobadas
node --test '--test-name-pattern=compartir un plato fortalece|el cuidado rechaza|el vínculo y el límite' .\juego\game.test.js — 3/3 aprobadas
git diff --check — correcto (avisos LF/CRLF)
```

La primera ejecución de la suite completa tuvo dos fallos del invernadero de `PF-011` (`110/112`); sus pruebas aisladas pasaron `2/2` y la repetición completa pasó `112/112`.

## Cómo verificarlo a mano

1. Cocina una ensalada campesina o una sopa del huerto frente al fogón de casa.
2. En la tarjeta de Brota, elige el plato disponible y pulsa «Compartir plato con Brota»; verifica que baja su cantidad, el vínculo sube a `1/3` y aparece un corazón sobre Brota.
3. Comprueba que el control queda bloqueado durante ese día. Tras dormir y empezar el siguiente, comparte otra comida y verifica que el vínculo llega a `2/3`.
4. Recarga la partida: el vínculo sigue visible y no permite compartir otra comida hasta el día siguiente.

## Pendientes y riesgos

Ninguno para `PF-053`. No se modificaron las propuestas de otros carriles.