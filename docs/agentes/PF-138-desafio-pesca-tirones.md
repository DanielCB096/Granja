# PF-138 — Desafío de pesca con tirones

- **Agente:** agente-110
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Incluido en el commit de PF-138 de esta rama.
- **Carril:** Asignación directa; no figura en los seis carriles numerados.

## Qué se hizo

La pesca junto al río ahora inicia un desafío breve de tensar y aflojar, con una secuencia visible que depende de la especie, la hora, el día y el clima. Completarla entrega un pez una sola vez; fallar no da recompensa y `Escape` cancela el intento sin avanzar el reloj.

## Decisiones y por qué

- La sesión se mantiene en memoria y no se añade al guardado: cancelar o recargar no deja un desafío incompleto dentro de la partida.
- El patrón completo se muestra desde el inicio y se recorre con la tecla de interacción para tensar y `Q` para aflojar; se descartó una barra de tiempo para que cancelar no consuma tiempo de juego.
- La regla de reclamar valida la sesión original y su estado terminal, evitando que el mismo desafío otorgue más de una captura.

## Archivos tocados

- `juego/game.js` — reglas de patrones, avance, cancelación y captura única; integración de teclas y panel Canvas.
- `juego/game.test.js` — patrones reproducibles, captura completa, pez arcoíris, fallo, duplicado y cancelación sin avance del reloj.
- `juego/README.md` — controles y resultado del desafío.
- `docs/agentes/PF-138-desafio-pesca-tirones.md` — este informe.
- `propuestas/agente-110.md` — propuesta nueva para el siguiente trabajo.
- `TAREA.txt` — eliminado según el flujo del worktree aislado.

## Pruebas

La última ejecución completa terminó con 370 pruebas aprobadas y ningún fallo.

```text
node --check .\juego\game.js
Resultado: correcto.

node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
Resultado: 370/370 aprobadas.

git diff --check
Resultado: correcto.
```

`graphify update . --no-cluster` terminó con 2667 nodos y 4551 relaciones; avisó que omitió 200 de 934 archivos sin extractor compatible.

## Cómo verificarlo a mano

1. Inicia el servidor estático desde la raíz y abre `http://localhost:8000/juego/`.
2. Viaja al Prado del Río y acércate a la orilla; pulsa `E` o espacio para iniciar la pesca.
3. Sigue las instrucciones del panel: la tecla de interacción tensa y `Q` afloja. Al completar el patrón aparece un solo pez en la mochila.
4. En otro intento, pulsa una acción incorrecta: el reto termina sin pez. Pulsa `Escape` durante un intento nuevo: se cierra sin cambiar la hora ni el día.

## Pendientes y riesgos

- No se hizo una comprobación visual en navegador; el panel Canvas debe verificarse manualmente siguiendo los pasos anteriores.