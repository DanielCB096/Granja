# PF-163 — Suelo embarrado tras la lluvia

- **Agente:** agente-134
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** incluido en el commit de cierre de agente/134
- **Carril:** asignación directa PF-163

## Qué se hizo

Al día siguiente de cada jornada lluviosa, cinco baldosas fijas de los caminos de tierra de la granja se ven embarradas y ralentizan ligeramente el movimiento. Las losetas de piedra mantienen su bonificación y evitan el barro; el efecto se deriva del día de la partida, por lo que funciona también con guardados existentes.

## Decisiones y por qué

- Se usa el clima determinista del día anterior y no un campo nuevo de guardado: la fecha ya persistida basta para reconstruir las zonas embarradas al cargar.
- La penalización se fijó en un 10 % y solo afecta cinco baldosas de los caminos dibujados de la granja, para que el efecto sea perceptible sin ralentizar todo el recorrido.
- Los senderos de piedra prevalecen tanto en el dibujo como en el cálculo de movimiento; no se muestra barro debajo de ellos.

## Archivos tocados

- `juego/game.js` — zonas embarradas reproducibles, dibujo y multiplicador aplicado al movimiento.
- `juego/game.test.js` — pruebas de clima, ubicación, velocidad, senderos de piedra y carga del guardado.
- `juego/README.md` — descripción de la mecánica para quien juega.
- `propuestas/agente-134.md` — propuesta nueva de etiquetas para los bancales.
- `TAREA.txt` — eliminado según las instrucciones de cierre.
- `docs/agentes/PF-163-suelo-embarrado.md` — este informe.

## Pruebas

```text
node --check .\juego\game.js
Correcto (código de salida 0).

node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
435 pruebas aprobadas; 0 fallidas, canceladas, omitidas o pendientes.

git diff --check
Correcto (código de salida 0).
```

## Cómo verificarlo a mano

1. Inicia el juego con `python -m http.server 8000` desde la raíz y abre `http://localhost:8000/juego/`.
2. Llega al día 3, lluvioso, y avanza al día 4; recorre los caminos de tierra de la granja y comprueba el dibujo del barro y la ligera reducción de velocidad en las cinco baldosas marcadas.
3. Camina sobre una loseta de piedra colocada en una de esas baldosas: debe conservar su velocidad aumentada y no mostrar barro.
4. Guarda, recarga la partida en el mismo día y vuelve a comprobar el efecto; al avanzar al día 5, las baldosas deben quedar secas.

## Pendientes y riesgos

- No se pudo hacer una comprobación visual interactiva: no hay navegador disponible en el entorno. Las pruebas automatizadas cubren las reglas y la normalización del guardado, pero conviene confirmar en navegador el aspecto y el movimiento.
- `PROPUESTAS_JUEGO.md` queda intacto por instrucción del worktree aislado; el coordinador debe consolidar allí `Resultado`, `Verificación` e `Informe`.