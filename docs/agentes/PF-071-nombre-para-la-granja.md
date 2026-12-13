# PF-071 — Nombre para la granja

- **Agente:** agente-43
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** PF-071: Nombre para la granja (rama `agente/43`)
- **Carril:** 43

## Qué se hizo

Se añadió un formulario al tablón de la entrada para elegir el nombre de la granja y mostrarlo en el letrero. El nombre se guarda con la partida y se restaura al cargar; los nombres vacíos o mayores de 24 caracteres se rechazan.

## Decisiones y por qué

- El formulario comparte el panel de encargos para conservar la interacción existente con el tablón; se descartó reemplazarlo por un panel independiente.
- Las partidas antiguas o con nombres inválidos reciben «Granja Brisa» como nombre predeterminado.

## Archivos tocados

- `juego/game.js` — reglas, normalización, guardado, formulario y letrero.
- `juego/game.test.js` — cobertura de nombre válido, rechazo y normalización de guardados.
- `juego/index.html` — formulario para nombrar la granja.
- `juego/style.css` — presentación y desplazamiento del tablón.
- `propuestas/agente-43.md` — propuesta nueva para el tablero futuro.
- `TAREA.txt` — eliminado según las instrucciones de la tarea.

## Pruebas

```text
node --check .\juego\game.js
Resultado: correcto (código de salida 0).

node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
Resultado final: 223 pruebas aprobadas, 0 fallidas, 0 omitidas.
```

## Cómo verificarlo a mano

1. Inicia `python -m http.server 8000` desde la raíz y abre `http://localhost:8000/juego/`.
2. Acércate al letrero de la entrada, pulsa `E`, escribe un nombre y pulsa «Guardar nombre»; el texto debe aparecer en el letrero.
3. Recarga la página y continúa la misma partida; el letrero debe conservar el nombre.

## Pendientes y riesgos

No se realizó una comprobación visual en navegador; conviene revisar la legibilidad del texto en distintas resoluciones.