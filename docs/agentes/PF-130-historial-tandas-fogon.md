# PF-130 — Historial de tandas del fogón

- **Agente:** agente-102
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Carril:** Sin carril asignado (asignación directa)

## Qué se hizo

Cada tanda cocinada con éxito queda registrada con su receta, día, porciones y producción obtenida. El recetario del valle muestra el historial cronológico y un resumen agregado por receta; ambos se conservan dentro del estado de cada ranura.

## Decisiones y por qué

- El resumen se deriva del historial en vez de guardarse por separado, para evitar que los totales diverjan de las tandas registradas.
- Las entradas conservan los valores de porciones y producción que devolvió la cocina, incluido el bonus de Agricultura artesanal.
- No se limita el historial: la propuesta pide consultar las tandas preparadas y no define una ventana de retención.

## Archivos tocados

- `juego/game.js` — registro tras cocinar, consulta y resumen de tandas, saneamiento al cargar y renderizado del panel.
- `juego/game.test.js` — pruebas de registro, resumen, persistencia, aislamiento por ranura, normalización y lecturas sin efectos.
- `juego/index.html` — sección de historial en el recetario.
- `juego/style.css` — presentación y desplazamiento de la lista.
- `docs/agentes/PF-130-historial-tandas-fogon.md` — informe de cierre.
- `propuestas/agente-102.md` — propuesta nueva del agente.
- `TAREA.txt` — eliminado al completar el trabajo asignado.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 368 aprobadas, 0 fallidas, 0 omitidas
git diff --check — correcto
```

## Cómo verificarlo a mano

1. Inicia el juego, abre el recetario y confirma que el historial aparece vacío en una partida nueva.
2. Prepara una o varias porciones de una receta conocida en casa; el historial debe mostrar receta, día, porciones y producción.
3. Comprueba el resumen por receta y consulta el historial fuera de casa; la mochila y el día no deben cambiar al abrirlo.
4. Guarda la partida, cambia a otra ranura y carga ambas para confirmar que sus historiales permanecen separados.

## Pendientes y riesgos

- No se comprobó visualmente el panel en navegador durante esta sesión; queda pendiente ejecutar los pasos manuales anteriores.
- `graphify update . --no-cluster` reconstruyó el grafo, pero informó que omite 200 archivos sin extractor; es un mapa parcial del repositorio.