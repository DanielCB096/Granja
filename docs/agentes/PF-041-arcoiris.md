# PF-041 — Arcoíris tras la lluvia

- **Agente:** Junie-PF041-Ola4
- **Fecha:** 2026-12-11
- **Estado final:** Hecha
- **Commit:** — (no realizado)
- **Carril:** 5

## Qué se hizo

Tras un día lluvioso puede aparecer un arcoíris con una probabilidad del 30%; dura cuatro horas en el Prado del Río. Durante ese intervalo se habilitan el pez raro y la aparición de Marea.

## Decisiones y por qué

- Se mantiene la probabilidad del 30% propuesta y la ventana de cuatro horas definida por la implementación; no se añadió un modo de forzar el evento al juego.
- El pez raro queda restringido al estado de arcoíris para que la ausencia del evento también tenga un resultado verificable.

## Archivos tocados

- `juego/game.js` — evento del arcoíris, condición de pesca y aparición de Marea (implementación preexistente).
- `juego/game.test.js` — cobertura de generación, duración y exclusividad del pez raro (pruebas preexistentes).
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
2. Para la condición sin arcoíris, pesca en el Prado del Río y registra 50 intentos; no debe aparecer el pez raro.
3. Espera un día posterior a lluvia y revisa el Prado entre las 06:00 y las 10:00. Si aparece el arcoíris, pesca durante el evento: el pez raro debe poder salir y Marea debe estar disponible.

## Pendientes y riesgos

Se simularon 50 intentos de pesca sin arcoíris: 0 peces raros. Con el arcoíris activo, el pez raro queda disponible. No se comprobó visualmente el arcoíris en el mapa. No se hizo commit.