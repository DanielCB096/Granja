# PF-115 — Observatorio meteorológico

- **Agente:** agente-87
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Commit de cierre PF-115 en la rama aislada
- **Carril:** 87

## Qué se hizo

Se añadió en la granja un observatorio que cuesta un mineral de cobre y uno de hierro, y cuya construcción queda guardada por partida. Al consultarlo, el cuaderno muestra el clima previsto para los tres días siguientes; la previsión usa el mismo cálculo determinista que aplica el clima real y no modifica la partida.

## Decisiones y por qué

- Se usaron cobre y hierro ya extraíbles en el Prado; se descuenta el coste completo solo si la construcción puede completarse.
- La previsión cubre tres días posteriores al actual y se calcula con `weatherForDay`, para que coincida con el clima futuro efectivo.
- El guardado almacena `weatherStationBuilt` como booleano estricto; partidas antiguas o con un valor inválido migran a estación sin construir.

## Archivos tocados

- `juego/game.js` — reglas de construcción y pronóstico, normalización, interacción, renderizado y panel.
- `juego/game.test.js` — coste, ubicación, precisión, ausencia de efectos secundarios y migración.
- `juego/index.html` y `juego/style.css` — sección de observatorio y formato de la previsión.
- `juego/README.md` — instrucciones para construir y consultar la estación.
- `propuestas/agente-87.md` — propuesta futura PF-121, sin modificar el tablero.
- `TAREA.txt` — eliminado según la instrucción del worktree.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 308 aprobadas, 0 fallidas
```

## Cómo verificarlo a mano

1. Inicia el servidor desde la raíz con `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. Extrae un mineral de cobre y uno de hierro en el Prado, vuelve a la granja y acércate a la obra del observatorio; pulsa `E` para construirlo.
3. Consulta el panel para ver los días siguientes; guarda y carga la partida y vuelve a comprobar que el observatorio sigue construido.

## Pendientes y riesgos

No se hizo una comprobación visual en navegador en esta sesión; las reglas, la persistencia y los recursos de la suite automatizada sí quedaron verificados.