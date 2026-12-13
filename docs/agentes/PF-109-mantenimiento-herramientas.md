# PF-109 — Mantenimiento de herramientas

- **Agente:** agente-81
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** —
- **Carril:** 2

## Qué se hizo

Las mejoras de pico, azada y regadera tienen 10 usos de durabilidad, que se consumen al minar, plantar o quitar hierbas y regar. La herrería muestra el estado, bloquea el uso de herramientas agotadas y permite repararlas con minerales; la durabilidad se guarda y las partidas antiguas con herramientas mejoradas se restauran completas.

## Decisiones y por qué

- Solo las herramientas mejoradas tienen durabilidad; las herramientas básicas conservan el comportamiento previo.
- Cada acción completada consume un uso, también cuando la regadera mejora varias parcelas en un solo riego.
- La reparación restaura 10 usos por 1 mineral de cobre para el pico o la azada, y 1 mineral de hierro para la regadera.
- Una partida antigua que no tenga el campo de durabilidad inicializa las herramientas mejoradas a 10 usos para no penalizar su progreso previo.

## Archivos tocados

- `juego/game.js` — reglas de durabilidad, reparación, normalización, interfaz y avisos.
- `juego/game.test.js` — desgaste, bloqueo, reparación y persistencia/migración.
- `juego/index.html` — instrucciones de la herrería.
- `graphify-out/graph.json` — grafo de código actualizado.
- `docs/agentes/PF-109-mantenimiento-herramientas.md` — informe de cierre.
- `propuestas/agente-81.md` — nueva propuesta.
- `TAREA.txt` — eliminado según la instrucción de la tarea.

## Pruebas

```text
node --check .\juego\game.js — aprobado
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 307 aprobadas, 0 fallidas
git diff --check — aprobado
graphify update . --no-cluster — 2366 nodos y 4048 relaciones
```

## Cómo verificarlo a mano

1. Desde la raíz, ejecuta `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. Mina cobre y hierro en el Prado, vuelve a Villa Semilla y compra las mejoras junto a la puerta de la herrería.
3. Planta o quita hierbas, riega y mina; comprueba que la herramienta correspondiente reduce su durabilidad y que al llegar a cero se rechaza la acción.
4. Vuelve a la herrería, comprueba los minerales indicados y repara la herramienta; debe recuperar `10/10` usos.
5. Guarda y vuelve a cargar la partida para comprobar que la durabilidad se conserva.

## Pendientes y riesgos

- No se hizo una comprobación visual en navegador; la interfaz se verificó mediante sintaxis y suite automatizada.
- `graphify` advirtió que 200 de 898 archivos no tienen extractor y que cuatro archivos no produjeron símbolos.
- `PROPUESTAS_JUEGO.md` permanece intacto por instrucción expresa de la tarea, por lo que su entrada PF-109 seguirá figurando `En curso` hasta que la cierre el coordinador.