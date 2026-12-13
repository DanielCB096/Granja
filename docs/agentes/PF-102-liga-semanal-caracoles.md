# PF-102 — Liga semanal de caracoles

- **Agente:** agente-74
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Rama privada agente-74; mensaje «PF-102: Liga semanal de caracoles».
- **Carril:** asignación directa

## Qué se hizo

Las carreras ahora suman 3, 2 o 1 puntos según el puesto y cada circuito se puede completar una vez por semana. Al iniciar una semana nueva se paga 60 monedas al caracol líder, se reinician los puntos y circuitos disponibles, y el historial de premios anteriores permanece visible y guardado.

## Decisiones y por qué

- Se conserva el premio inmediato de cada carrera y se añade un premio semanal independiente, para no retirar recompensas de la mecánica existente.
- Los empates en puntos se ordenan con el orden estable de la lista de caracoles, evitando resultados variables entre partidas.
- Las carreras completadas de guardados anteriores se liberan durante la migración porque no tienen una semana asociada.

## Archivos tocados

- `juego/game.js` — puntuación, cambio semanal, premio e interfaz de clasificación e historial.
- `juego/game.test.js` — posiciones, bloqueo de repetición, migración, persistencia y cambio de semana.
- `juego/index.html` — sección de liga e historial.
- `juego/style.css` — presentación de listas y clasificación.
- `juego/README.md` — reglas de puntuación y premio.
- `docs/agentes/PF-102-liga-semanal-caracoles.md` — este informe.
- `propuestas/agente-74.md` — propuesta nueva para el tablero.
- `TAREA.txt` — eliminado según la instrucción de cierre.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 258/258 aprobadas
git diff --check — correcto
graphify update . --no-cluster — actualizado (2099 nodos, 3659 relaciones)
```

## Cómo verificarlo a mano

1. Acércate al puesto del huerto y abre las carreras; consulta la clasificación y la explicación de puntos.
2. Completa circuitos en posiciones distintas y comprueba que la tabla añade 3, 2 o 1 puntos y bloquea cada circuito durante esa semana.
3. Avanza del día 7 al día 8: la liga debe reiniciarse, el líder de la semana anterior debe recibir 60 monedas y su premio debe aparecer en el historial.
4. Guarda y carga la partida; verifica que los puntos de la semana activa y el historial de premios se conservan.

## Pendientes y riesgos

No se comprobó visualmente en un navegador: no había navegador disponible en la sesión y las respuestas HTTP locales no coincidían con los archivos del worktree o cerraron la conexión.