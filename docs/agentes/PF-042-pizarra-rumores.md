# PF-042 — Pizarra de rumores

- **Agente:** agente-21
- **Fecha:** 2026-12-12
- **Estado final:** Hecha
- **Carril:** 3 — Pueblo y vida social

## Qué se hizo

Se añadió una pizarra interactiva frente a la tienda de Villa Semilla, con una petición diaria de producto para un vecino y una pista sobre Marea y el Pez arcoíris según la lluvia y el arcoíris. Entregar el producto pedido al vecino correcto consume el objeto, marca la petición como completada y concede un punto de amistad adicional.

## Decisiones y por qué

- Las peticiones se derivan del día del juego, el catálogo y los vecinos existentes para que sean reproducibles y no requieran aleatoriedad nueva; no se piden cultivos exclusivos del invernadero ni el pez arcoíris.
- El progreso de la petición se guarda junto al estado diario y se sanea al cargar, de modo que no se pueda restaurar una petición inválida ni conservar su cumplimiento en un día distinto.
- `PROPUESTAS_JUEGO.md` queda sin cambios para que el coordinador gestione la reserva y el cierre, tal como indicó la tarea.

## Archivos tocados

- `juego/game.js` — estado y normalización de rumores, texto climático, interacción, renderizado y bonificación de amistad.
- `juego/game.test.js` — generación, recompensa, renovación diaria y saneamiento del guardado.
- `juego/index.html` y `juego/style.css` — panel accesible y estilos de la pizarra.
- `juego/README.md` — controles y descripción de la mecánica.
- `docs/agentes/PF-042-pizarra-rumores.md` — este informe.
- `propuestas/agente-21.md` — propuesta adicional solicitada.
- `TAREA.txt` — eliminado según la instrucción asignada.

## Pruebas

```text
node --check .\juego\game.js — aprobado
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 141/141 aprobadas
Servidor estático: GET /juego/, /juego/game.js y /juego/style.css — HTTP 200
```

## Cómo verificarlo a mano

1. Inicia `python -m http.server 8000` desde la raíz y abre `http://localhost:8000/juego/`.
2. Viaja a Villa Semilla, acércate a la pizarra frente a la tienda y pulsa `E`; comprueba la petición de hoy y la pista de especies raras.
3. Acércate al vecino indicado, pulsa `G` y regálale el producto marcado como «Pedido»; debe aparecer la confirmación de petición cumplida y un punto adicional de amistad.
4. Guarda/carga la partida o avanza al siguiente día y comprueba que la petición se conserva en el mismo día y se renueva al amanecer.

## Pendientes y riesgos

- No se pudo verificar visualmente la interacción en un navegador: no había una conexión de navegador interactivo disponible. Se comprobó que la página y sus recursos principales responden HTTP 200.
- El tablero compartido sigue mostrando PF-042 como `Disponible`; el coordinador debe actualizar su reserva y cierre, dado que la tarea prohíbe editar `PROPUESTAS_JUEGO.md`.