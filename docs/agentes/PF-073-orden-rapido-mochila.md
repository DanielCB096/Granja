# PF-073 — Orden rápido de la mochila

- **Agente:** agente-45
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** rama privada `agente/45`
- **Carril:** asignación aislada; no indicada en el tablero

## Qué se hizo

Se añadió a la mochila la posibilidad de ordenar los objetos por categoría o por nombre, manteniendo el filtro de categorías existente. El orden solo modifica la presentación: no cambia las cantidades, las calidades ni los datos persistidos.

## Decisiones y por qué

- Se ordena una copia de la lista visible en lugar de reescribir `state.inventory`, para que la acción no altere los objetos guardados.
- Los nombres se comparan en español sin distinguir mayúsculas ni acentos; el identificador desempata nombres iguales para obtener resultados repetibles.
- El criterio seleccionado vive solo en la interfaz y vuelve a «Categoría» al iniciar la página; no se añade una preferencia al guardado.

## Archivos tocados

- `juego/game.js` — ordenamiento puro, controles de la mochila y actualización del listado.
- `juego/game.test.js` — orden por ambos criterios, repetibilidad y conservación de inventario y calidades.
- `juego/index.html` — controles accesibles para los criterios.
- `juego/style.css` — presentación de los controles y su selección.
- `docs/agentes/PF-073-orden-rapido-mochila.md` — informe de cierre.
- `propuestas/agente-45.md` — propuesta nueva del agente.
- `TAREA.txt` — eliminado según las instrucciones del worktree aislado.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 223/223 correctas, 0 fallos
git diff --check — correcto
```

## Cómo verificarlo a mano

1. Desde la raíz, ejecuta `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. En la mochila, prueba «Categoría» y «Nombre»; confirma que cambian las filas y que el filtro por categoría sigue funcionando.
3. Compara cantidades y calidades antes y después, guarda y vuelve a cargar la partida; deben conservarse.

## Pendientes y riesgos

- No se hizo una comprobación visual en navegador durante esta sesión; los pasos anteriores quedan pendientes de ejecución manual.
- La suite no monta el DOM y valida el comparador y la conservación del estado mediante las reglas puras.