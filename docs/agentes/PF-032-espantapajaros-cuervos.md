# PF-032 — Espantapájaros contra cuervos

- **Agente:** agente-20
- **Fecha:** 2026-12-12
- **Estado final:** Hecha
- **Commit:** pendiente de consolidación
- **Carril:** 6

## Qué se hizo

Se añadió una receta para fabricar un espantapájaros y colocarlo como decoración de la granja. Al amanecer, los cuervos pueden llevarse al azar un cultivo maduro; el espantapájaros protege hasta nueve parcelas cercanas y el juego avisa si los cuervos roban una cosecha o son ahuyentados.

## Decisiones y por qué

- La cobertura se centra en la parcela de granja desbloqueada más cercana al espantapájaros; se limita a posiciones locales para que no proteja parcelas lejanas.
- El ataque tiene una probabilidad del 25% por amanecer y solo afecta a cultivos maduros de la granja; no requiere un campo nuevo de guardado.
- La receta usa dos hierbas aromáticas y un barro y reutiliza la tienda, el inventario y el sistema existente de decoraciones.

## Archivos tocados

- `juego/game.js` — receta, protección, resolución de ataques al amanecer e interacción de tienda y avisos.
- `juego/game.test.js` — fabricación, protección, robo forzado, rechazo de ataque y casos deterministas de amanecer.
- `juego/index.html` — instrucciones para fabricar, colocar y usar el espantapájaros.
- `docs/agentes/PF-032-espantapajaros-cuervos.md` — informe de cierre.
- `propuestas/agente-20.md` — propuesta nueva.
- `TAREA.txt` — eliminado según las instrucciones del agente aislado.

## Pruebas

```text
node --check .\juego\game.js — aprobado
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 141/141 aprobadas
git diff --check — aprobado
```

## Cómo verificarlo a mano

1. Reúne dos hierbas aromáticas y un barro; fabrica el espantapájaros desde la tienda.
2. Selecciónalo con `P` y colócalo cerca de las parcelas de la granja con `E`.
3. Deja madurar cultivos dentro y fuera de su área y avanza varios amaneceres; un cuervo puede robar una cosecha expuesta, las parcelas protegidas se conservan y el juego muestra el aviso correspondiente.
4. Guarda y vuelve a cargar para comprobar que la decoración colocada sigue en la granja.

## Pendientes y riesgos

- No se hizo una comprobación visual en navegador; la mecánica y los assets declarados se validaron con la suite automatizada.
- `PROPUESTAS_JUEGO.md` permanece intacto para que el coordinador actualice el estado y añada los campos de cierre.