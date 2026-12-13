# PF-127 — Buzón de noticias del pueblo

- **Agente:** agente-99
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** `25e607a`
- **Carril:** 3 — Pueblo y vida social

## Qué se hizo

La pizarra del pueblo ahora presenta una noticia breve y reproducible sobre cumpleaños, feria, lluvia o rumores, e indica si ya se leyó durante la jornada. La última noticia leída se guarda en la partida; volver a abrirla no vuelve a registrarla ni entrega monedas, objetos o amistad.

## Decisiones y por qué

- Se reutilizó el panel de la pizarra existente como buzón para evitar añadir otro punto de interacción o sprites.
- La lectura se mantiene separada de la petición diaria de regalos, que conserva su propio bono de amistad y no se activa al leer el mensaje.

## Archivos tocados

- `juego/game.js` — generación determinista, lectura diaria única y normalización del último mensaje.
- `juego/game.test.js` — categorías de noticias, lectura repetida sin premios y persistencia/saneamiento al guardar y cargar.
- `juego/index.html` — presentación del buzón y estado de lectura.
- `propuestas/agente-99.md` — propuesta futura de guía de pesca.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 369/369 correctas
git diff --check — correcto
```

La verificación visual intentada con `python -m http.server 8000` no pudo cargar la página: tanto la petición local como Chrome headless terminaron con `ERR_EMPTY_RESPONSE`. El intento en el puerto 8001 también respondió vacío.

## Cómo verificarlo a mano

1. Desde la raíz, ejecuta `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. Entra al pueblo, acércate a la pizarra y pulsa `E`; comprueba que aparece una noticia y el estado «Mensaje leído».
3. Cierra y vuelve a abrir el panel durante el mismo día: debe mostrar el mismo texto y «Ya leíste esta noticia».
4. Guarda y carga la partida; la última noticia leída debe seguir registrada. Al comenzar otra jornada se genera el mensaje de ese día.

## Pendientes y riesgos

- No se pudo comprobar en navegador el panel, la consola, los sprites ni la recarga real debido a la respuesta vacía del servidor local; queda pendiente repetir esos pasos en un entorno donde el servidor sea accesible.