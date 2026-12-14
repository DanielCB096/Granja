# PF-164 — Agenda de cosechas por proximidad

- **Agente:** agente-135
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** — (incluido en el commit de cierre)
- **Carril:** No asignado; tarea coordinada directamente

## Qué se hizo

El almanaque ahora muestra una agenda derivada, ordenada por proximidad de cosecha, con ubicación, cultivo, tiempo restante y necesidad de riego. Las parcelas listas y vacías se distinguen, y consultar la agenda no avanza el reloj ni modifica ni persiste estado adicional.

## Decisiones y por qué

- Se conserva `crops` y se añade `entries` con parcelas vacías para mantener compatibilidad con consumidores existentes sin añadir datos guardados.
- Se integra la agenda en el almanaque existente en vez de añadir un nuevo botón o panel.
- Los cultivos normales muestran horas de crecimiento ajustadas por polinización; los árboles mantienen días restantes y se comparan como días de crecimiento activo.

## Archivos tocados

- `juego/game.js` — agenda derivada, estimación de proximidad, señal de riego y renderizado del almanaque.
- `juego/game.test.js` — orden, riego, parcela vacía y ausencia de mutaciones; expectativas actualizadas para el nuevo orden.
- `juego/index.html` — etiquetas de la sección de agenda.
- `juego/style.css` — estilo diferenciado para parcelas vacías.
- `docs/agentes/PF-164-agenda-cosechas-proximidad.md` — informe de cierre.
- `propuestas/agente-135.md` — propuesta nueva.

## Pruebas

- `node --check .\juego\game.js` — correcto.
- `node --test '--test-name-pattern=la agenda ordena|el calendario semanal muestra|el calendario semanal expresa' .\juego\game.test.js` — 3/3 pruebas correctas.
- `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js` — 434/434 pruebas correctas.
- `git diff --check` — sin errores.

## Cómo verificarlo a mano

1. Inicia el servidor desde la raíz con `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. Abre el almanaque y revisa que las parcelas listas aparezcan antes que las próximas, con cultivo, ubicación y tiempo; confirma que las vacías tienen una tarjeta distinta.
3. Riega una parcela en crecimiento y vuelve a consultar la agenda: debe cambiar la indicación de riego. Compara la hora y el estado de las parcelas antes y después de abrirla; consultar no debe hacer avanzar el juego.

## Pendientes y riesgos

- No se hizo una comprobación visual en navegador durante esta sesión; quedan pendientes los pasos manuales anteriores.
- `PROPUESTAS_JUEGO.md` se dejó intacto por la instrucción del worktree; el coordinador debe consolidar allí el cierre y añadir el puntero al informe.