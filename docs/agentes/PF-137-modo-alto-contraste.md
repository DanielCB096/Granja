# PF-137 — Modo de alto contraste

- **Agente:** agente-109
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** se incluye en el cierre de la rama `agente/109`
- **Carril:** 6 — Sistemas y comodidad

## Qué se hizo

Se añadió a los ajustes una casilla para activar o desactivar el alto contraste. La preferencia queda guardada por separado de las partidas y se aplica al arrancar; al activarla, mejora la legibilidad de paneles, controles, foco y avisos sin cambiar el arte del lienzo.

## Decisiones y por qué

- La preferencia usa una clave independiente de `localStorage`, en vez de añadirse al guardado de cada ranura, porque es un ajuste de interfaz del navegador.
- El cambio se limita a la interfaz y mantiene intactos los colores del lienzo, para conservar el arte pixelado del mundo.

## Archivos tocados

- `juego/game.js` — normalización, lectura/escritura y aplicación temprana de la preferencia.
- `juego/game.test.js` — cobertura de valor por defecto, normalización, persistencia y errores de almacenamiento.
- `juego/index.html` — casilla de alto contraste en el panel de controles.
- `juego/style.css` — paleta contrastada para textos, paneles, controles, foco y avisos.
- `docs/agentes/PF-137-modo-alto-contraste.md` — informe.
- `propuestas/agente-109.md` — propuesta nueva.
- `TAREA.txt` — eliminado según el encargo.

## Pruebas

```text
node --check .\juego\game.js
Correcto (código de salida 0)

node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
367/367 aprobadas; 0 fallidas

graphify update . --no-cluster
Correcto; grafo actualizado (2662 nodos, 4532 relaciones)

Verificación HTTP en http://127.0.0.1:8001/juego/
No completada: el servidor local cerró la conexión sin respuesta.
```

No fue posible realizar la comprobación visual en navegador: no había navegador ni automatización disponibles en esta sesión.

## Cómo verificarlo a mano

1. Desde la raíz, ejecuta `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. Abre «Controles» y activa «Activar modo de alto contraste»; los textos y paneles deben verse con alto contraste y el foco de teclado debe ser visible.
3. Comprueba los avisos de cosecha madura y cultivos secos cuando aparezcan; deben distinguirse con resaltado amarillo y borde negro.
4. Recarga la página y vuelve a abrir «Controles»: la casilla debe conservar su estado. Desactívala y recarga para comprobar también que se puede apagar.

## Pendientes y riesgos

La validación visual y la comprobación de consola/recursos quedan pendientes por la falta de navegador y porque el servidor local respondió con una conexión vacía. La suite y la sintaxis sí quedaron en verde.