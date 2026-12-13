# PF-083 — Carrera de caracoles del huerto

- **Agente:** agente-55
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** incluido en el commit de cierre
- **Carril:** no indicado en la asignación del worktree

## Qué se hizo

Se añadió en la granja un puesto donde se elige y entrena un caracol, se prepara uno de tres circuitos y se avanza con el botón o con Espacio. El puesto muestra el progreso de ambos competidores, entrega monedas al terminar y registra cada circuito como completado para impedir cobrarlo otra vez. El estado se conserva al guardar y cargar, incluso si la carrera estaba en curso.

## Decisiones y por qué

- Las carreras avanzan por turnos al pulsar un control, en vez de avanzar en tiempo real; así los controles son explícitos y el progreso guardado puede reanudarse sin ambigüedad.
- Los caracoles se dibujan como elementos sencillos del circuito y no como NPC con sprites, ya que solo aparecen como parte del puesto y la interfaz de carrera.

## Archivos tocados

- `juego/game.js` — reglas, saneamiento de guardado, puesto, panel, controles y progreso.
- `juego/index.html` — panel accesible de selección y carrera.
- `juego/style.css` — presentación adaptable del panel.
- `juego/game.test.js` — entrenamiento, premios únicos, reanudación y saneamiento.
- `graphify-out/graph.json` — grafo de código actualizado.
- `docs/agentes/PF-083-carrera-caracoles-huerto.md` — este informe.
- `propuestas/agente-55.md` — propuesta nueva del agente.
- `TAREA.txt` — eliminado según las instrucciones del worktree.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js — 213 aprobadas, 0 fallidas
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 224 aprobadas, 0 fallidas
graphify update . --no-cluster — grafo actualizado (1854 nodos, 3303 aristas)
```

## Cómo verificarlo a mano

1. Entra en la granja y acércate al circuito de caracoles; pulsa `E` para abrir el puesto.
2. Elige un caracol y un circuito. Entrénalo una vez y confirma que el entrenamiento adicional del mismo día queda desactivado.
3. Pulsa «Preparar carrera» y avanza con `Espacio` o «Acelerar»; comprueba el movimiento de ambas barras y el mensaje de resultado.
4. Comprueba que se suman monedas y que el circuito queda marcado como premio cobrado.
5. Guarda o recarga durante una carrera para comprobar que se reanuda con las distancias anteriores.

## Pendientes y riesgos

- No se realizó una comprobación visual en navegador; la presentación se verificó mediante el código y la suite automática.
- El tablero permanece sin cambios por la instrucción explícita de no editar `PROPUESTAS_JUEGO.md`; la propuesta queda en el archivo individual del agente.