# PF-081 — Farol nocturno junto a la casa

- **Agente:** agente-53
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** incluido en el commit de cierre de la rama `agente/53`
- **Carril:** asignación directa del coordinador

## Qué se hizo

El farol junto a la puerta de la casa proyecta un halo cálido y pixelado durante la noche, y se apaga automáticamente al amanecer. La luz usa la hora de la partida y no añade interacciones, bloqueadores ni datos de guardado.

## Decisiones y por qué

- Se mantuvo el aplique ya dibujado junto a la puerta y se reforzó su halo nocturno en lugar de añadir un objeto independiente; así no se duplica el farol.
- Se extrajo la condición horaria a `isNighttime` para compartirla con el render y probar los límites de 20:00 y 06:00.

## Archivos tocados

- `juego/game.js` — regla horaria exportada y renderizado del farol de la casa.
- `juego/game.test.js` — prueba de horas límite y valores inválidos.
- `propuestas/agente-53.md` — propuesta futura solicitada.
- `TAREA.txt` — eliminado según la asignación del agente.

## Pruebas

- `node --check .\juego\game.js` — correcto.
- `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js` — 222/222 correctas.

## Cómo verificarlo a mano

1. Inicia el servidor estático con `python -m http.server 8000` desde la raíz y abre `http://localhost:8000/juego/`.
2. En la granja, espera a las 20:00 y observa el halo cálido junto a la puerta de la casa.
3. Avanza hasta las 06:00: el halo debe apagarse; el aplique permanece en la pared y no se añade ningún obstáculo al camino.

## Pendientes y riesgos

- No se comprobó visualmente en navegador durante esta ejecución; quedan los pasos manuales anteriores para confirmar el aspecto final.
- `PROPUESTAS_JUEGO.md` permanece sin cambios por instrucción; el coordinador debe actualizar el estado y añadir el puntero al informe.