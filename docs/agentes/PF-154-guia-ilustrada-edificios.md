# PF-154 — Guía ilustrada de edificios del valle

- **Agente:** agente-125
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** PF-154: Guía ilustrada de edificios (rama agente-125)
- **Carril:** 2 — Terreno y edificios

## Qué se hizo

Se añadió una guía accesible desde la interfaz con fachadas vectoriales, ubicación y servicios de los edificios descubiertos. Las entradas nuevas se guardan por partida; las partidas antiguas recuperan los edificios a partir de las zonas ya exploradas.

## Decisiones y por qué

- Las fachadas se dibujan como SVG en el cliente, en vez de añadir archivos de imagen, para mantener las ilustraciones ligeras y sin dependencias externas.
- En guardados antiguos se consideran conocidos los edificios de las zonas visitadas, ya que el formato previo no registraba descubrimientos individuales.

## Archivos tocados

- `juego/game.js` — catálogo, registro, migración, persistencia, diálogo e ilustraciones SVG.
- `juego/game.test.js` — descubrimientos, ocultamiento, bloqueo, migración y conexión accesible del diálogo.
- `juego/index.html` — botón y diálogo de la guía.
- `juego/style.css` — tarjetas responsivas e ilustradas.
- `propuestas/agente-125.md` — propuesta nueva para el tablero futuro.
- `TAREA.txt` — eliminado según la asignación.

## Pruebas

Comandos ejecutados y resultado:

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 436 pruebas aprobadas, 0 fallidas
git diff --check — correcto
graphify update . --no-cluster — grafo actualizado (3098 nodos, 5224 aristas)
```

## Cómo verificarlo a mano

1. Desde la raíz, ejecuta `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. Inicia una partida nueva y abre «Guía de edificios»: la casa aparece conocida y los demás edificios muestran la fachada pendiente sin ubicación ni servicio revelados.
3. Entra en Villa Semilla y conoce a sus responsables o utiliza sus edificios; vuelve a la guía para comprobar que cada ficha revela una sola vez su nombre, ubicación y servicio.
4. Construye el invernadero comunitario, entra y comprueba que su ficha se revela; recarga la partida para verificar la persistencia.

## Pendientes y riesgos

- No se pudo realizar la revisión visual en navegador desde esta sesión: no había ningún ejecutable de navegador disponible. Las pruebas automáticas y la comprobación estática del HTML sí pasaron.