# PF-126 — Patrocinio de caracol

- **Agente:** agente-98
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** incluido en el commit de cierre
- **Carril:** no indicado en la asignación del worktree

## Qué se hizo

Se puede patrocinar al caracol elegido con un cultivo o un plato disponible antes de la carrera. El producto se consume una sola vez y concede un impulso de `0.15` pasos únicamente en la próxima carrera; el panel indica si el patrocinio está reservado o aplicado. El patrocinio pendiente y el impulso de una carrera en curso sobreviven al guardado y la carga.

## Decisiones y por qué

- El impulso es fijo (`0.15`) y se suma al paso durante una sola carrera, en vez de modificar la velocidad base o el entrenamiento del caracol; así no afecta carreras posteriores.
- El patrocinio queda ligado al caracol seleccionado y bloquea cambiar de caracol hasta preparar la carrera, evitando que el objeto se consuma para un participante distinto.
- Solo se aceptan productos de cultivos y platos de cocina comestibles; el compost y otros objetos del inventario no pueden patrocinar.

## Archivos tocados

- `juego/game.js` — reglas de patrocinio, consumo, paso temporal, interfaz y saneamiento del guardado.
- `juego/index.html` — selector de cultivo/plato y botón del panel de carreras.
- `juego/style.css` — cuadrícula adaptable de selectores.
- `juego/game.test.js` — consumo, rechazos, persistencia y efecto temporal en carreras.
- `graphify-out/graph.json` — grafo de código actualizado.
- `docs/agentes/PF-126-patrocinio-caracol.md` — este informe.
- `propuestas/agente-98.md` — propuesta nueva del agente.
- `TAREA.txt` — eliminado según las instrucciones del worktree.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test --test-name-pattern=patrocinio .\juego\game.test.js — 2 aprobadas, 0 fallidas
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 368 aprobadas, 0 fallidas
graphify update . --no-cluster — grafo actualizado (2660 nodos, 4533 aristas)
```

## Cómo verificarlo a mano

1. Sirve el proyecto desde la raíz con `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. Acércate al circuito de caracoles de la granja y pulsa `E` para abrir el puesto.
3. Elige un caracol, selecciona un cultivo o plato con existencias y pulsa «Patrocinar»; comprueba el mensaje del impulso y que el producto disminuye en el inventario.
4. Prepara la carrera y avanza con `Espacio` o «Acelerar»; el resumen indica que el patrocinio está aplicado solo a esa carrera.
5. Guarda o recarga durante la carrera y comprueba que el patrocinio y el progreso se conservan; al terminar, prepara otra carrera y confirma que no hereda el impulso.

## Pendientes y riesgos

- No se realizó una comprobación visual en navegador; la presentación se verificó mediante el código y la suite automática.
- El tablero permanece sin cambios para que el coordinador consolide el estado de PF-126 y la propuesta individual.