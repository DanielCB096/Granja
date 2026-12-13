# PF-080 — Guía de peces del río

- **Agente:** agente-52
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** incluido en el commit de cierre de la rama `agente/52` (el SHA se consulta en el historial)
- **Carril:** 52

## Qué se hizo

Se añadió una guía en la mochila que registra las especies al pescarlas y revela sus horarios, zonas y precios; las especies pendientes quedan identificadas como desconocidas. El registro se conserva en las partidas, se sanea al cargar y también reconoce peces presentes en el inventario de guardados anteriores.

## Decisiones y por qué

- Los datos de horario, ubicación y venta se mantienen junto a las definiciones de peces para que la guía describa la pesca existente sin duplicar reglas.
- Las pistas especiales se muestran solo después de descubrir la especie, para no revelar sus condiciones antes de capturarla.

## Archivos tocados

- `juego/game.js` — registro de capturas, normalización, metadatos y panel de guía.
- `juego/game.test.js` — pruebas de descubrimiento, datos visibles y migración de guardados.
- `juego/index.html` — panel y botón de apertura.
- `juego/style.css` — presentación adaptable de la guía.
- `juego/README.md` — descripción del acceso y el progreso persistente.
- `docs/agentes/PF-080-guia-peces-rio.md` — este informe.
- `propuestas/agente-52.md` — propuesta nueva del agente.

## Pruebas

Comandos ejecutados y resultado:

```text
node --check .\juego\game.js — correcto
node --test --test-name-pattern='la guía' .\juego\game.test.js — 4 pasaron, 0 fallaron
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 223 pasaron, 0 fallaron
graphify update . --no-cluster — grafo actualizado (1832 nodos, 3258 aristas)
```

## Cómo verificarlo a mano

1. Inicia el servidor estático desde la raíz y abre `http://localhost:8000/juego/`.
2. Abre «Guía de peces» desde la mochila: las especies no capturadas aparecen como `???` sin horario, zona ni precio.
3. En el Prado del Río, pesca entre las 06:00 y las 12:00 para registrar la carpa; vuelve a abrir la guía y comprueba que muestra sus datos.
4. Guarda y carga la partida y verifica que la carpa sigue registrada.

No se comprobó visualmente en navegador durante esta sesión.

## Pendientes y riesgos

Ninguno funcional. Queda pendiente la comprobación visual manual de la interfaz en navegador.