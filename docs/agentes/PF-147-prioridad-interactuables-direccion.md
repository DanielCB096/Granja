# PF-147 — Prioridad de interactuables por cercanía y dirección

- **Agente:** agente-118
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Incluido en el commit local de PF-147
- **Carril:** asignación directa en worktree aislado

## Qué se hizo

La interacción ahora prioriza objetivos dentro del rango que quedan delante del jugador y elige el más cercano entre ellos. Se resolvieron los cuatro solapamientos indicados sin cambiar los radios ni el orden del resto de interacciones.

## Decisiones y por qué

- La dirección da prioridad a los candidatos del semiplano frontal y la distancia decide entre ellos; si ninguno queda delante, se elige el más cercano disponible. Así se evita que el orden de registro tape la intención de quien juega.
- Los empates exactos se resuelven por tipo e identificador del objetivo para que el resultado no dependa del orden de registro.

## Archivos tocados

- `juego/game.js` — selector direccional puro y su integración en los cuatro pares solapados; exportación de la posición del observatorio para pruebas.
- `juego/game.test.js` — una regresión por par y una prueba de límites/desempate del selector.
- `propuestas/agente-118.md` — propuesta futura PF-151.
- `TAREA.txt` — eliminado por solicitud de la tarea.
- `PROPUESTAS_JUEGO.md` — sin cambios, según la instrucción del worktree aislado.

## Pruebas

```text
node --check .\juego\game.js
Resultado: correcto, sin errores de sintaxis.

node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
Resultado: 420 pruebas aprobadas; 0 fallidas, canceladas u omitidas.
```

## Cómo verificarlo a mano

1. Sirve el juego desde la raíz con `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. En la granja, acércate al cofre y al granjero desde el oeste, mirando al este; al interactuar debe elegirse el granjero. Desde el este del granjero, mirando al oeste, debe elegirse el granjero antes que el buzón.
3. En el prado, acércate a la pasarela norte en `(560,273)` y comprueba que prevalece sobre el puente viejo cuando queda más cerca.
4. En la granja, acércate al observatorio en `(442,276)` y comprueba que prevalece sobre el depósito de lluvia cuando queda más cerca.

## Pendientes y riesgos

- No se verificó la interfaz ni la consola en un navegador: el servidor HTTP local inició, pero `Invoke-WebRequest` y `curl` recibieron una respuesta vacía. La sintaxis y la suite sí se comprobaron correctamente.
- `PROPUESTAS_JUEGO.md` permanece en `En curso` porque el worktree aislado y la instrucción de la tarea prohíben editarlo; el coordinador debe consolidar el cierre.