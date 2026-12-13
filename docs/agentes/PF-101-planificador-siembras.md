# PF-101 — Planificador de siembras

- **Agente:** agente-73
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Confirmación privada de cierre en la rama agente-73.
- **Carril:** PF-101 (worktree aislado agente-73)

## Qué se hizo

El menú de semillas ahora permite consultar cuánto tarda cada cultivo, sus temporadas y cuánto margen queda para madurar antes del cambio de estación. Las variedades de invernadero aparecen aunque el edificio siga bloqueado, y la consulta no consume semillas ni cambia las parcelas.

## Decisiones y por qué

- Se integró la vista previa en el menú existente de semillas (`Q`) en vez de añadir otro panel, para que se pueda comparar la información antes de seleccionar una semilla.
- El cálculo usa 18 horas cultivables por día de juego y asume riego diario; no se guarda ningún dato nuevo porque el planificador se deriva del calendario y del catálogo actuales.

## Archivos tocados

- `juego/game.js` — cálculo puro del plan, exportación a `rules` y fichas del menú.
- `juego/game.test.js` — casos de margen suficiente e insuficiente, cambio de estación, invernadero y ausencia de efectos secundarios.
- `juego/index.html` — título, acceso e instrucciones del planificador.
- `juego/style.css` — presentación de las fichas detalladas.
- `juego/README.md` — controles y descripción de la consulta.
- `docs/agentes/PF-101-planificador-siembras.md` — este informe.
- `propuestas/agente-73.md` — propuesta futura del agente.
- `TAREA.txt` — eliminado según el cierre asignado.

## Pruebas

- `node --check .\juego\game.js` — pasó.
- `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js` — 260 pasaron, 0 fallaron.
- `git diff --check` — pasó.
- `graphify update . --no-cluster` — actualizado; 2100 nodos y 3661 relaciones.
- `curl.exe --silent --show-error --output NUL --write-out '%{http_code}' http://localhost:8000/juego/` — respondió `200`.

## Cómo verificarlo a mano

1. Desde la raíz, ejecuta `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. Carga una partida y pulsa `Q` o abre «Planificar siembra».
3. Revisa las tarjetas: cada una muestra crecimiento, temporadas y margen; las semillas del invernadero indican si falta construirlo.
4. Cierra el menú y comprueba que la cantidad de semillas y las parcelas no hayan cambiado.

## Pendientes y riesgos

No se pudo verificar la interacción visual: Edge headless no devolvió un DOM inspeccionable en este entorno. La ruta sí respondió `200` y las reglas están cubiertas por pruebas; queda pendiente la comprobación manual de la presentación y la consola del navegador.