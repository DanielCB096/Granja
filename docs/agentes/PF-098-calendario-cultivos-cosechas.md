# PF-098 — Calendario de cultivos y cosechas

- **Agente:** agente-70
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** rama `agente/70`, mensaje `PF-098: Calendario de cultivos y cosechas`.
- **Carril:** asignación directa PF-098

## Qué se hizo

Se añadió al almanaque un calendario semanal que lista los cultivos de las parcelas desbloqueadas, indica el producto listo o el crecimiento que falta y señala los cultivos pausados fuera de temporada. La consulta se calcula desde el estado actual y no modifica la partida.

## Decisiones y por qué

- Se integró en el almanaque existente para aprovechar su acceso desde la mochila y evitar otro panel o estado de interfaz.
- Se muestran horas de crecimiento para cultivos regulares y días para árboles frutales, siguiendo las reglas reales de madurez; no se predice una fecha futura que dependa del riego.
- No se añadió estado persistente: la semana y las tarjetas se derivan de las parcelas cada vez que se abre el almanaque.

## Archivos tocados

- `juego/game.js` — regla pura `getCropCalendar` y presentación del calendario en el almanaque.
- `juego/game.test.js` — pruebas de estado listo, horas/días restantes, pausa estacional, no mutación y actualización al sembrar, cosechar y avanzar de semana.
- `juego/index.html` — sección semanal del almanaque.
- `juego/style.css` — tarjetas, estados visuales y diseño adaptable.
- `propuestas/agente-70.md` — propuesta nueva de paisajes sonoros.
- `TAREA.txt` — eliminado según el flujo del worktree.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 259/259 aprobadas
node --test --test-name-pattern=el calendario semanal .\juego\game.test.js — 3/3 aprobadas
graphify update . --no-cluster — 2097 nodos y 3656 relaciones
git diff --check — correcto
```

## Cómo verificarlo a mano

1. Inicia el juego en `http://localhost:8000/juego/` y abre el botón «Abrir almanaque» desde la mochila.
2. Revisa la semana del ciclo, la parcela y el tiempo restante de cada cultivo; los árboles muestran días y los cultivos estacionales fuera de temporada aparecen pausados.
3. Con una parcela madura, comprueba que se muestra su producto como listo para cosechar. Cierra y vuelve a abrir el almanaque tras sembrar, cosechar o cambiar de día para ver el estado actualizado.
4. Comprueba que abrir y cerrar el almanaque no cambia el crecimiento ni el inventario.

## Pendientes y riesgos

No se comprobó visualmente en navegador durante esta sesión. El informe deja los pasos manuales para validar la presentación; las reglas y la integración estática quedaron cubiertas por las pruebas automatizadas.