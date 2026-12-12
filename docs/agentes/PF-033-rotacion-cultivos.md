# PF-033 — Rotación de cultivos

- **Agente:** Junie-PF033-ola4
- **Fecha:** 2026-12-11
- **Estado final:** Hecha
- **Commit:** — (no realizado)
- **Carril:** 1

## Qué se hizo

La rotación conserva el historial de las tres últimas siembras de cada parcela. Repetir el mismo cultivo reduce el rendimiento un 25%, mientras alternar las familias `verdura` y `fruta` añade un 10%; las fracciones se acumulan entre cosechas.

## Decisiones y por qué

- Se conserva el historial por parcela y no por partida completa para que cada terreno tenga su propia rotación; reiniciar el historial global habría mezclado parcelas distintas.
- El bonus se basa en alternar familias y no solo nombres de cultivo, tal como plantea la propuesta; así variar dentro de una familia no cuenta como rotación.

## Archivos tocados

- `juego/game.js` — cálculo y persistencia del historial y del rendimiento de rotación (implementación preexistente).
- `juego/game.test.js` — pruebas de repetición y alternancia (pruebas preexistentes).
- `juego/README.md` — descripción del efecto de rotación (documentación preexistente).
- `PROPUESTAS_JUEGO.md` — resultado, verificación, pendiente e informe.

## Pruebas

```text
node --check .\juego\game.js
node --test '--test-name-pattern=rotación|alternar|arcoíris|pez arcoíris' .\juego\game.test.js
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
```

Resultado: sintaxis aprobada; 5/5 pruebas enfocadas aprobadas (2 de PF-033 y 3 de PF-041); suite completa 138/138.

## Cómo verificarlo a mano

1. Inicia el servidor local con `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. Usa dos parcelas equivalentes y mantén iguales el cultivo de la cosecha, el riego y las demás condiciones. En una, completa tres ciclos seguidos con el mismo cultivo; en la otra, alterna cultivos de las familias `verdura` y `fruta`.
3. Cosecha ambos cultivos maduros y compara las unidades obtenidas: la parcela repetida debe rendir menos que la alternada.

## Pendientes y riesgos

La comparación se hizo con las reglas en las mismas condiciones: la parcela con tres lechugas seguidas rindió 1 unidad y la alternada (fresa → lechuga) rindió 2. No se repitió la comparación en la interfaz del navegador; no se hizo commit.