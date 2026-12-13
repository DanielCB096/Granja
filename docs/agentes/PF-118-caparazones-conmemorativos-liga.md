# PF-118 — Caparazones conmemorativos de la liga

- **Agente:** agente-90
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Incluido en el commit de cierre de PF-118
- **Carril:** Asignación directa

## Qué se hizo

La liga semanal desbloquea caparazones de bronce, plata y oro al alcanzar 3, 6 y 9 puntos con un caracol. Cada caracol puede equipar de forma independiente los diseños disponibles, que aparecen en la colección y junto a su carril de carrera sin modificar el paso ni la puntuación.

La colección y el equipamiento sobreviven a la carga de partidas y al reinicio semanal; las partidas antiguas empiezan con el caparazón natural y los datos inválidos se normalizan.

## Decisiones y por qué

- Se conserva el caparazón natural como opción inicial y los hitos se calculan sobre la mayor puntuación individual de la semana; así los logros siguen ligados a la clasificación y se desbloquean una sola vez.
- Los diseños usan muestras de color accesibles en la colección y durante la carrera, sin añadir sprites ni acoplar la personalización a las estadísticas.

## Archivos tocados

- `juego/game.js` — estado, normalización, desbloqueos, equipamiento y panel de carreras.
- `juego/game.test.js` — hitos, selección, ausencia de efectos mecánicos y persistencia/saneamiento.
- `juego/index.html` — sección de colección de caparazones.
- `juego/style.css` — tarjetas, estados y muestras visuales de los diseños.
- `docs/agentes/PF-118-caparazones-conmemorativos-liga.md` — informe de cierre.
- `propuestas/agente-90.md` — propuesta nueva para coordinación.
- `TAREA.txt` — eliminado según las instrucciones de la tarea.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 307/307 correctas
graphify update . --no-cluster — índice actualizado
git diff --check — correcto
```

## Cómo verificarlo a mano

1. Acércate al puesto de carreras en la granja y abre el panel; la colección muestra el diseño natural disponible y los hitos de bronce, plata y oro bloqueados.
2. Entrena un caracol en días distintos y completa carreras hasta alcanzar los hitos de 3, 6 y 9 puntos; cada nuevo diseño debe aparecer como desbloqueado una sola vez.
3. Selecciona distintos caracoles y equípales diseños distintos; el color debe verse en la colección y en el carril del caracol durante una carrera.
4. Guarda y vuelve a cargar la partida, y avanza a otra semana; la colección y las selecciones deben conservarse, mientras los puntos semanales se reinician.

## Pendientes y riesgos

No se realizó una comprobación visual en navegador en esta sesión. La presentación y el diseño adaptable de la colección quedan pendientes de revisión manual en el juego.