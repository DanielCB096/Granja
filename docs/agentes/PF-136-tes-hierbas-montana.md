# PF-136 — Tés de hierbas de la montaña

- **Agente:** agente-108
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Incluido en el commit final de agente-108.
- **Carril:** Asignación directa (cocina y vida social)

## Qué se hizo

Se añadieron el Té de la montaña y la Infusión del bosque, que se aprenden al conversar con la Anciana y con Lira, respectivamente, y se preparan en el fogón con hierbas, flores y setas del valle. Al compartir una taza en la plaza, el vecino más cercano revela su preferencia guardada y suma amistad una vez al día: dos puntos si era su favorita y uno en caso contrario.

## Decisiones y por qué

- Las infusiones no se venden y la especialización artesanal no duplica su producción, para que cada preparación consuma exactamente una vez los ingredientes definidos y dé una sola taza.
- Las preferencias se asignan de forma fija por vecino; compartir el té elige al más cercano que aún no haya recibido una infusión ese día, con la amistad limitada por el máximo existente.
- Las preferencias y el último día de cada reparto se normalizan al cargar. Los guardados antiguos reciben mapas vacíos y conservan sus recetas aprendidas.

## Archivos tocados

- `juego/game.js` — recetas, descubrimientos, preparación, preferencias, reparto diario, normalización e interfaz.
- `juego/game.test.js` — pruebas de descubrimiento, consumo, reparto, preferencias y migración.
- `juego/index.html` — etiquetas accesibles de la mesa para platos e infusiones.
- `juego/README.md` — controles y pasos para aprender/preparar/compartir infusiones.
- `graphify-out/graph.json` — grafo de código actualizado.
- `docs/agentes/PF-136-tes-hierbas-montana.md` — este informe.
- `propuestas/agente-108.md` — propuesta nueva.
- `TAREA.txt` — eliminado según el encargo.

## Pruebas

Comandos ejecutados y resultado:

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js — 351/351 pruebas aprobadas
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 370/370 pruebas aprobadas
git diff --check — correcto
graphify update . --no-cluster — correcto (2656 nodos, 4518 relaciones)
```

## Cómo verificarlo a mano

1. Sirve el proyecto desde la raíz con `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. Habla con la Anciana para aprender el Té de la montaña y con Lira en el Bosque de los Susurros para aprender la Infusión del bosque.
3. Recoge hierba aromática y flores silvestres o setas, vuelve a casa y prepara las infusiones en el fogón; comprueba el consumo de ingredientes y la cantidad producida.
4. Lleva una infusión a la mesa de Villa Semilla, compártela y comprueba el diálogo, la amistad ganada y la preferencia que aparece al volver a abrir la mesa.
5. Intenta compartir otra taza con el mismo vecino ese día; tras avanzar al día siguiente vuelve a estar disponible. Guarda y carga para confirmar que la preferencia permanece.

## Pendientes y riesgos

- La interfaz no se comprobó manualmente en un navegador; los pasos anteriores quedan para esa revisión.
- `PROPUESTAS_JUEGO.md` se deja intacto por instrucción del worktree; el coordinador consolida allí el estado y el enlace al informe.