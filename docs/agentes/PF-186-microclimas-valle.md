# PF-186 — Microclimas del valle

- **Agente:** agente-157
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** PF-186: Microclimas del valle (SHA en el historial local)
- **Carril:** 157

## Qué se hizo

Se añadieron microclimas deterministas por día en la granja, el prado y el bosque, y un aviso de clima local al entrar en una zona. La fauna y los recursos sensibles ahora consultan el clima de su ubicación sin cambiar la lluvia global que gobierna los cultivos ni requerir campos nuevos en los guardados.

## Decisiones y por qué

- El clima local se deriva del día y de un desplazamiento fijo por zona, en vez de persistirse; así los guardados existentes siguen siendo válidos y la lluvia global conserva su comportamiento.
- Solo las reglas de fauna y recursos condicionadas por el tiempo usan el clima local; el riego y las reglas generales de lluvia siguen usando `state.weather`.

## Archivos tocados

- `juego/game.js` — cálculo de microclimas y consultas desde fauna, pesca, recursos y aviso de llegada.
- `juego/game.test.js` — cobertura de clima por zona, fauna, recursos y conservación del clima global.
- `docs/agentes/PF-186-microclimas-valle.md` — este informe.
- `propuestas/agente-157.md` — propuesta nueva del agente.
- `TAREA.txt` — eliminado según las instrucciones del worktree.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 489/489 correctas
git diff --check — correcto
```

## Cómo verificarlo a mano

1. Ejecuta `python -m http.server 8000` desde la raíz y abre `http://localhost:8000/juego/`.
2. Entra al Prado del Río en el día 2: el aviso debe comunicar la llovizna local aunque la lluvia global siga soleada.
3. Entra al bosque el mismo día: debe anunciar su propio clima, distinto al del prado.

## Pendientes y riesgos

No se ejecutó una comprobación visual en navegador porque no hay un navegador disponible en el entorno; queda pendiente confirmar el texto del aviso durante una partida real. El tablero `PROPUESTAS_JUEGO.md` no se modificó, tal como se indicó para este worktree.