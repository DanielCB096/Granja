# PF-124 — Récord de pesca por especie

---

- **Agente:** agente-96
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Incluido en el commit final de la rama
- **Carril:** asignación independiente en worktree aislado

## Qué se hizo

Cada captura obtiene una talla en centímetros y actualiza el mejor registro de esa especie sin rebajarlo con capturas menores. La guía de pesca muestra el récord o indica que todavía no se ha registrado, y los datos persisten al guardar y cargar.

## Decisiones y por qué

- Se usan rangos de longitud enteros específicos por especie y el aleatorio inyectable existente; así la pesca sigue siendo reproducible en pruebas y conserva su selección de especie.
- Los récords fuera del rango declarado o de especies desconocidas se descartan al normalizar, en vez de conservar valores corruptos. Los guardados antiguos no incluyen tallas, por lo que no se inventa un récord histórico.

## Archivos tocados

- `juego/game.js` — rangos de tallas, récords, normalización, guía y aviso al capturar.
- `juego/game.test.js` — récords por especie, captura menor, guía y migración/saneamiento.
- `docs/agentes/PF-124-record-pesca-especie.md` — informe de cierre.
- `propuestas/agente-96.md` — propuesta futura individual.
- `TAREA.txt` — eliminado según el flujo del worktree aislado.

`PROPUESTAS_JUEGO.md` queda sin cambios para que el coordinador consolide el estado del tablero.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 368/368 aprobadas
git diff --check — correcto
graphify update . --no-cluster — 2655 nodos y 4515 relaciones
```

## Cómo verificarlo a mano

1. Servir el proyecto desde la raíz con `python -m http.server 8000` y abrir `http://localhost:8000/juego/`.
2. Ir al Prado del Río en horario de pesca e interactuar con el punto de pesca; el aviso muestra la especie, su talla y si acaba de superar el récord.
3. Abrir la guía de peces y confirmar que esa especie muestra el récord en centímetros.
4. Capturar otra unidad más pequeña y comprobar que el récord no cambia; guardar y cargar la partida y comprobar que sigue visible.

## Pendientes y riesgos

No se realizó verificación visual en navegador; los pasos anteriores quedan pendientes de comprobación manual. Los guardados antiguos conservan sus especies descubiertas, pero mostrarán «sin registrar» hasta capturar una talla nueva. El coordinador debe consolidar el estado de PF-124 en el tablero compartido.