# PF-112 — Semillas favoritas en la tienda

- **Agente:** agente-84
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** `3556535`
- **Carril:** PF-112

## Qué se hizo

La tienda permitió marcar y desmarcar hasta tres variedades, las colocó al principio de la lista y mostró una estrella y una etiqueta para reconocerlas. La selección quedó guardada dentro de cada partida y no afectó las monedas ni las existencias.

## Decisiones y por qué

- Se guardaron IDs de cultivo en vez de etiquetas visibles y se saneó la lista al cargar para descartar duplicados, variedades desconocidas y elementos posteriores al límite.
- Se usó un botón separado del botón de compra en vez de reutilizar la acción de compra, para que cambiar favoritas no dispare una transacción.

## Archivos tocados

- `juego/game.js` — estado, reglas de favoritas, normalización, orden y controles de la tienda.
- `juego/game.test.js` — límite, orden, compras sin cambios y saneamiento de partidas.
- `juego/style.css` — estilos de la estrella y la etiqueta visible.
- `TAREA.txt` — eliminado según la instrucción del worktree.
- `propuestas/agente-84.md` — propuesta nueva para la galería de postales del hogar.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 307 aprobadas, 0 fallidas, 0 omitidas
```

## Cómo verificarlo a mano

1. Sirve el proyecto desde la raíz con `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. Entra en Villa Semilla, abre la tienda y marca tres semillas con la estrella; confirma que aparecen arriba con la etiqueta «★ Favorita».
3. Intenta marcar una cuarta y confirma que se informa el límite; desmarca una y verifica que puedes marcar otra.
4. Guarda la partida y vuelve a cargarla; comprueba que las favoritas permanecen. Compra una semilla y confirma que solo entonces cambian monedas y existencias.

## Pendientes y riesgos

No se hizo una comprobación visual en navegador durante esta tarea; seguir los pasos anteriores para verificar el diseño y la interacción de UI. La suite automatizada cubre las reglas de marcado, orden, persistencia y el no alterar el estado de compra.