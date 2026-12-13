# PF-113 — Placas con nombre para decoraciones

- **Agente:** agente-85
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** se incluye en el commit de cierre solicitado
- **Carril:** asignación directa en el worktree de agente-85

## Qué se hizo

Las decoraciones colocadas en la granja ahora admiten una placa breve visible junto al objeto. Quien juega puede ponerla, cambiarla o quitarla al acercarse y pulsar `N`; los nombres sobreviven al guardado y la carga, y los datos inválidos se descartan.

## Decisiones y por qué

- Se limitó el nombre a 24 caracteres para que quepa en una placa legible, en vez de permitir texto sin límite.
- La tecla `N` prioriza la decoración cercana y conserva el renombrado de bancales cuando no hay una decoración al alcance.
- Para quitar una placa existente se confirma la acción tras dejar vacío el nombre, evitando borrados accidentales.

## Archivos tocados

- `juego/game.js` — reglas de nombre, saneamiento de guardados, interacción contextual y dibujo de placas.
- `juego/game.test.js` — pruebas de asignación, cambio, eliminación, validación de distancia y normalización al cargar.
- `docs/agentes/PF-113-placas-nombre-decoraciones.md` — este informe.
- `propuestas/agente-85.md` — propuesta nueva PF-121.
- `TAREA.txt` — eliminado según la instrucción de cierre.

## Pruebas

```text
node --check .\juego\game.js
Resultado: correcto (código de salida 0).

node --test .\juego\game.test.js
Resultado: 296 aprobadas, 0 fallidas.

node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
Resultado: 308 aprobadas, 0 fallidas, 0 omitidas.

graphify update . --no-cluster
Resultado: actualizado; 2.367 nodos y 4.044 relaciones.
```

No se pudo completar una comprobación visual en navegador: no se detectó un navegador instalado y las solicitudes al servidor local terminaron con una respuesta vacía.

## Cómo verificarlo a mano

1. Desde la raíz, ejecuta `python -m http.server 8000` y abre `http://localhost:8000/juego/` en un navegador.
2. Coloca una decoración, acércate y pulsa `N`; escribe un nombre breve y verifica que la placa aparezca junto al objeto. Comprueba que `E` siga ejecutando la interacción normal de la decoración.
3. Guarda y vuelve a cargar la partida; verifica que el nombre persiste. Repite con otro nombre y deja vacío el campo para confirmar la eliminación.

## Pendientes y riesgos

- La interacción visual y la consola del navegador quedan pendientes de comprobar en un entorno con navegador funcional; el servidor local respondió con conexión vacía durante esta sesión.