# PF-175 — Rebaño de ovejas y lana

- **Agente:** agente-146
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Incluido en el commit de cierre de la rama privada
- **Carril:** 146

## Qué se hizo

Se puede construir una sola vez un aprisco, alimentar y cuidar a sus dos ovejas, y esquilar lana al día siguiente por cada animal atendido. La lana se conserva en el inventario, se puede vender o guardar, y sirve para fabricar una manta de lana; el aprisco y sus ciclos también se sanea y persiste al cargar la partida.

## Decisiones y por qué

- El rebaño y el aprisco se dibujan con formas de Canvas y no requieren sprites nuevos; se mantiene la regla de assets para NPCs y criaturas declaradas, sin registrar las ovejas como criaturas.
- Cada oveja necesita recibir una zanahoria y una caricia el mismo día para producir un vellón al siguiente amanecer; la caricia sigue disponible cuando alcanza su afinidad máxima para que la producción no se detenga.
- La manta consume dos lanas y una hierba aromática, para dar uso a la fibra sin añadir una dependencia de arte o generadores.

## Archivos tocados

- `juego/game.js` — aprisco, cuidado, esquila, producción diaria, normalización, inventario, receta e interfaz.
- `juego/game.test.js` — construcción, ciclo de cuidado, producción, guardado y fabricación.
- `juego/index.html` — panel accesible del aprisco.
- `juego/style.css` — visibilidad y adaptación móvil del panel.
- `docs/agentes/PF-175-rebano-ovejas-lana.md` — informe de cierre.
- `propuestas/agente-146.md` — propuesta nueva PF-188.
- `TAREA.txt` — eliminado según las instrucciones del carril aislado.

## Pruebas

```text
node --check .\juego\game.js
Resultado: correcto (código de salida 0).

node --test --test-name-pattern='aprisco|lana|ovejas' .\juego\game.test.js
Resultado: 3 aprobadas, 0 fallidas.

node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
Resultado: 488 aprobadas, 0 fallidas, 0 omitidas.

graphify update . --no-cluster
Resultado: grafo actualizado (3.407 nodos y 5.738 relaciones).
```

## Cómo verificarlo a mano

1. Inicia el servidor desde la raíz con `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. En la granja, acércate al aprisco rotulado en la zona superior central, reúne 85 monedas, 2 de barro y 2 hierbas aromáticas, e interactúa para construirlo.
3. En el panel, acaricia y alimenta a cada oveja con una zanahoria; tras el siguiente amanecer debe aparecer la lana lista y el botón de esquila debe añadirla al inventario.
4. Guarda y recarga para comprobar que el aprisco y la lana pendiente se conservan; luego fabrica la manta usando dos lanas y una hierba aromática.

## Pendientes y riesgos

- No se hizo una comprobación visual en navegador; la suite automatizada cubre las reglas, el guardado y los assets, pero no la composición visual del panel.