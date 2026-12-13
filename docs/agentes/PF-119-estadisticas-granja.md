# PF-119 — Estadísticas de la granja

- **Agente:** agente-91
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** SHA comunicado en el cierre de la rama privada `agente/91`
- **Carril:** 91

## Qué se hizo

Se añadió al inventario un panel accesible con los totales históricos de cosechas recogidas, peces capturados, minerales extraídos, platos cocinados y monedas ganadas, junto con el récord de cada categoría. Las acciones fallidas no suman; los datos se guardan por partida y las partidas antiguas comienzan con contadores en cero.

## Decisiones y por qué

- El récord representa la mayor cantidad obtenida en una acción exitosa, en vez de un máximo diario, para que corresponda a lo que muestra el panel.
- Las partidas antiguas sin estadísticas se inicializan en cero porque no es posible reconstruir con certeza resultados históricos a partir del inventario actual.
- Los ingresos de monedas reutilizan el registro diario ya existente, incluidos los premios de carrera y refugio, evitando duplicar conteos o contabilizar gastos.

## Archivos tocados

- `juego/game.js` — estado normalizado, registro de acciones e interfaz del panel.
- `juego/game.test.js` — conteo, rechazos, récords, premios y persistencia JSON.
- `juego/index.html` — controles y contenido semántico del panel.
- `juego/style.css` — presentación de categorías y valores.
- `docs/agentes/PF-119-estadisticas-granja.md` — informe de cierre.
- `propuestas/agente-91.md` — propuesta nueva para el tablero.
- `TAREA.txt` — eliminado según el encargo.

## Pruebas

```text
node --check .\juego\game.js — aprobado
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 309/309 aprobadas
graphify update . --no-cluster — grafo actualizado
```

## Cómo verificarlo a mano

1. Desde la raíz, ejecuta `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. Inicia o carga una partida y abre «Estadísticas de la granja» desde el inventario; una partida nueva debe mostrar cinco categorías en cero.
3. Cosecha, pesca, extrae un mineral, cocina un plato y gana monedas; vuelve a abrir el panel y verifica que cambian los totales y récords. Repite una acción inválida y confirma que no suma.
4. Guarda la partida, recarga la página y vuelve a cargar esa ranura; los valores deben conservarse.

## Pendientes y riesgos

- No se pudo hacer una comprobación interactiva en navegador: no hay navegador instalado y el servidor local devolvió una respuesta vacía en los puertos 8000 y 8001. La UI requiere esa verificación manual.
- Los guardados anteriores no contienen datos suficientes para recuperar estadísticas históricas; se inicializan en cero y cuentan acciones desde que se cargan.
- `PROPUESTAS_JUEGO.md` permanece intacto por la instrucción del worktree; el coordinador debe registrar el cierre de PF-119.