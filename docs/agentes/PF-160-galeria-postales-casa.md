# PF-160 — Galería de postales en casa

- **Agente:** agente-131
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** incluido en el commit de esta entrega
- **Carril:** no indicado para PF-160

## Qué se hizo

La casa ahora tiene tres marcos donde se pueden exhibir postales descubiertas y elegir entre cuatro posiciones de pared. Las ilustraciones de las postales se dibujan en el interior de cada marco, y tanto su ubicación como la selección se conservan al guardar y cargar.

## Decisiones y por qué

- Se usan posiciones de pared predefinidas y exclusivas para evitar que los marcos se superpongan o salgan de la pared.
- Las ilustraciones se dibujan en Canvas a partir de la zona de cada postal, para no agregar recursos externos al prototipo.
- La normalización limita los marcos a los tres previstos, elimina selecciones no descubiertas y reasigna posiciones duplicadas o inválidas.

## Archivos tocados

- `juego/game.js` — reglas, saneamiento del guardado, controles del álbum y dibujo de marcos e ilustraciones.
- `juego/house.test.js` — casos válidos, rechazos, persistencia y migración de guardados anteriores.
- `juego/index.html` — controles de galería y ayuda del álbum.
- `juego/style.css` — presentación adaptable de los controles.
- `propuestas/agente-131.md` — propuesta nueva para el tablero.
- `TAREA.txt` — eliminado según el flujo del worktree.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 435 pruebas correctas, 0 fallidas, 0 omitidas
graphify update . --no-cluster — actualizado (3096 nodos, 5213 relaciones)
```

La carga inicial en Chrome desde `http://127.0.0.1:8765/juego/` obtuvo `200` para la página, scripts, catálogos, sprites y efectos. No se pudo interactuar con el panel desde una sesión de navegador automatizable.

## Cómo verificarlo a mano

1. Desde la raíz, ejecuta `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. Entra en la casa e inicia el álbum de postales.
3. En «Marcos de la casa», asigna a un marco una postal descubierta y una ubicación libre; confirma que la ilustración aparece en esa pared.
4. Guarda la partida, recárgala y comprueba que la postal y la ubicación siguen seleccionadas.
5. Cambia a una zona exterior y abre el álbum: los controles de los marcos deben estar ocultos.

## Pendientes y riesgos

- Falta comprobar visualmente en navegador la interacción de los desplegables, la colocación dibujada en la casa y la persistencia tras una recarga; la carga inicial y sus recursos sí respondieron correctamente.
- Las solicitudes `404` registradas durante la sesión fueron para `preview-flora.html` y `favicon.ico`, ajenas a la ruta del juego y a sus recursos.