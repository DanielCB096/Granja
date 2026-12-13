# PF-103 — Cabras lecheras en la granja

- **Agente:** agente-75
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Incluido en el commit de cierre de este worktree.
- **Carril:** Tarea aislada PF-103

## Qué se hizo

Se añadió un establo construible con dos cabras iniciales y capacidad para tres; alimentar una cabra consume una zanahoria y produce una jarra de leche al amanecer siguiente. La leche se puede recoger, guardar, vender y restaurar junto con el estado del establo sin repetir la producción tras cargar.

## Decisiones y por qué

- El establo cuesta 70 monedas, dos unidades de barro y una hierba aromática; la construcción valida ubicación, proximidad, saldo y materiales antes de consumirlos.
- Cada cabra requiere una zanahoria por día y produce una jarra de leche, mostrando el progreso diario en el panel para que el ciclo sea legible.
- La leche se incorporó como producto almacenable y vendible por 22 monedas, sin añadir una receta que no pedía el alcance.
- El establo se dibuja con formas de Canvas y ocupa un claro de la granja, sin introducir NPCs ni dependencias de sprites.

## Archivos tocados

- `juego/game.js` — reglas, normalización, producción diaria, producto de leche, panel, renderizado y colisión.
- `juego/game.test.js` — construcción, alimentación, producción, venta, almacenamiento y restauración sin duplicados.
- `juego/index.html` — panel del establo.
- `juego/style.css` — visibilidad y adaptación del panel.
- `docs/agentes/PF-103-cabras-lecheras.md` — informe de cierre.
- `propuestas/agente-75.md` — propuesta nueva PF-121.
- `TAREA.txt` — eliminado según lo solicitado.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 309/309 correctas
git diff --check — sin errores
```

El servidor estático devolvió `HTTP 200` para `/juego/`, `/juego/game.js` y `/juego/style.css` en `http://127.0.0.1:8001`. No se pudo confirmar la ejecución visual: Edge terminó las invocaciones headless sin visitar la URL ni producir DOM o captura.

## Cómo verificarlo a mano

1. Ejecuta `python -m http.server 8000` desde la raíz y abre `http://localhost:8000/juego/`.
2. Reúne al menos 70 monedas, dos unidades de barro y una hierba aromática; en el claro suroeste de la granja, acércate al establo y pulsa `E`.
3. En el panel, alimenta cabras con zanahorias; al comenzar el día siguiente debe aparecer la leche lista para recoger.
4. Guarda y vuelve a cargar la partida: el establo, las cabras, la alimentación del día y la leche pendiente deben conservarse sin conceder una producción adicional.
5. Guarda la leche en el cofre o véndela en la tienda.

## Pendientes y riesgos

- Falta la comprobación visual interactiva en un navegador; el servidor estático sí respondió, pero no se obtuvo evidencia de consola ni de los pasos dentro del juego.
- La leche se vende y almacena, pero no se añadió como ingrediente de receta.