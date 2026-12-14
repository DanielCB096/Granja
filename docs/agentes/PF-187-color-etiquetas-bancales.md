# PF-187 — Color para las etiquetas de bancales

- **Agente:** agente-158
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** rama `agente/158` (SHA consultable en el historial)
- **Carril:** PF-187

## Qué se hizo

Se añadieron seis colores para las etiquetas de bancal, elegibles con `C` al acercarse a una parcela. El color se puede cambiar o quitar sin modificar el nombre ni el cultivo, y se conserva al guardar, cargar, cosechar o retirar un cultivo. Los datos antiguos y los colores inválidos se normalizan sin color.

## Decisiones y por qué

- Se usa una paleta acotada de tonos oscuros con texto claro, en lugar de admitir cualquier valor de color, para validar los guardados y mantener contraste legible.
- Si una parcela tiene color pero no nombre propio, se muestra `Parcela N` como texto de la etiqueta; así el color siempre se ve sin modificar el nombre persistido.
- La etiqueta conserva su posición por encima del bancal para no cubrir el cultivo.

## Archivos tocados

- `juego/game.js` — paleta, asignación/retirada de color, interacción con `C`, renderizado y normalización.
- `juego/game.test.js` — validación, parcelas bloqueadas, conservación del cultivo, guardado y saneamiento.
- `docs/agentes/PF-187-color-etiquetas-bancales.md` — informe de cierre.
- `propuestas/agente-158.md` — propuesta nueva para el tablero.
- `TAREA.txt` — eliminado según las instrucciones del worktree.

## Pruebas

- `node --check .\juego\game.js` — correcto.
- `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js` — 487 pasaron, 0 fallaron, 0 omitidas.
- `git diff --check` — correcto.
- `graphify update . --no-cluster` — correcto; grafo actualizado con 3396 nodos y 5705 relaciones.

## Cómo verificarlo a mano

1. Desde la raíz, ejecuta `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. Acércate a un bancal desbloqueado, usa `N` para asignarle nombre y `C` para elegir un color; comprueba que la etiqueta cambia y el cultivo sigue visible.
3. Pulsa `C` de nuevo y deja vacío el campo para quitar el color; comprueba que el nombre y el cultivo no cambian.
4. Guarda, recarga y confirma que el color permanece.

## Pendientes y riesgos

- No se pudo completar la comprobación visual en navegador: no hay navegador disponible en `PATH` ni están instalados Playwright/Puppeteer. Los pasos manuales anteriores quedan pendientes.
- `PROPUESTAS_JUEGO.md` permanece intacto para que el coordinador consolide el estado del worktree aislado.