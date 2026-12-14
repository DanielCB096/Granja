# PF-184 — Conejera de rescate del prado

- **Agente:** agente-155
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** El informe forma parte del commit local de cierre.
- **Carril:** 155

## Qué se hizo

Se añadió una conejera construible en la granja y tres conejos silvestres rescatables en el prado; cada rescate queda identificado y persiste sin duplicarse. En la conejera se puede acariciar y alimentar a cada conejo una vez al día; los alimentados producen fibra suave al amanecer, que se recoge y puede venderse.

## Decisiones y por qué

- Se dibujaron siluetas de canvas para diferenciar fauna silvestre de conejos rescatados sin declarar nuevos NPC ni sprites externos.
- Cada uno de los tres puntos del prado aporta una plaza, con capacidad de tres; así se evitan rescates infinitos y los puntos son persistentes.
- La fibra se produce al día siguiente solo para conejos alimentados, manteniendo un ciclo sencillo y verificable.

## Archivos tocados

- `juego/game.js` — reglas, guardado saneado, interacciones, panel y render de la conejera.
- `juego/game.test.js` — construcción, rescates únicos, cuidados, producción y normalización de guardados.
- `juego/index.html` — panel accesible de la conejera.
- `docs/agentes/PF-184-conejera-rescate-prado.md` — informe de cierre.
- `propuestas/agente-155.md` — propuesta nueva del agente.
- `TAREA.txt` — eliminado según la asignación del worktree aislado.

## Pruebas

Comandos ejecutados; resultado final: sintaxis válida y 489 tests aprobados, 0 fallidos.

```text
node --check .\juego\game.js
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
```

## Cómo verificarlo a mano

1. Sirve el repositorio con `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. Reúne 100 monedas, 2 de barro y 2 hierbas aromáticas; acércate a la conejera al este de la granja y pulsa E.
3. Ve al prado y pulsa E junto a cada conejo silvestre; cada uno debe desaparecer del prado y quedar registrado como rescatado.
4. Vuelve a la conejera, acaricia y alimenta con una zanahoria a un conejo; al amanecer siguiente debe aparecer fibra suave lista para recoger.
5. Guarda y carga la partida: el refugio, los rescates, el vínculo y la fibra pendiente deben conservarse sin duplicados.

## Pendientes y riesgos

- No se hizo una comprobación visual en navegador; la interfaz se verificó con la suite y debe revisarse manualmente con los pasos anteriores.