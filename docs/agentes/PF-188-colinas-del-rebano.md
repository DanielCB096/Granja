# PF-188 — Colinas del Rebaño

- **Agente:** agente-159
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Sin commit
- **Carril:** No asignado; expansión del mapa

## Qué se hizo

Se abrió `sheep-hills` con camino de ida y vuelta, pastos, flores, cercas, árboles y ovejas decorativas. La zona se desbloquea al hablar con el alcalde en Villa Semilla y el permiso persiste en el guardado. El aprisco y la conejera se muestran como recintos decorativos; las estructuras funcionales existentes conservan su ubicación y estado.

## Decisiones y por qué

- Se usó una carta del alcalde como desbloqueo, con `zoneUnlocks.sheepHills` como única fuente de verdad; migrar un guardado antiguo no abre la zona.
- Los recintos y el rebaño son elementos visuales sin lógica nueva, para no duplicar los sistemas de PF-175 y PF-184 ni adelantar las mudanzas de PF-193.
- Se mantuvo `version: 1` y se añadió `saveVersion: 2` de forma aditiva, como pide la migración compatible.

## Archivos tocados

- `juego/game.js` — mapa, desbloqueo, migración, bloqueadores, rutas, caminos y escena decorativa.
- `juego/game.test.js` — viajes, llegadas libres, carta, normalización, rutas y mapa de bolsillo.
- `PROPUESTAS_JUEGO.md` — reserva y cierre de PF-188.
- `docs/agentes/PF-188-colinas-del-rebano.md` — este informe.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 554 aprobadas, 0 fallidas
node --test --test-name-pattern=Colinas .\juego\game.test.js — 8 aprobadas, 0 fallidas
git diff --check — correcto
```

El servidor indicado por la guía respondió HTTP 200 en `http://127.0.0.1:8000/juego/`. Se intentó abrir la página con Edge y Chrome headless, pero Edge derivó a una sesión existente y Chrome no devolvió DOM ni pantalla; por tanto, no se verificó visualmente el letrero ni se pulsó la salida en navegador.

## Cómo verificarlo a mano

1. Desde la raíz, ejecuta `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. En Villa Semilla, habla con el alcalde; debe aparecer el aviso de que la carta abre el camino.
3. Vuelve a la granja y acércate a la salida del borde izquierdo, cerca de `(16, 180)`. El letrero debe decir «Colinas»; pulsa `E` para entrar.
4. Comprueba los pastos, las flores, los cercados, los árboles, las ovejas y los dos recintos decorativos. Ve a la salida derecha y pulsa `E`; debes regresar a la granja cerca de `(48, 158)`.
5. Guarda y carga la partida: el acceso debe seguir abierto. Una partida antigua sin `zoneUnlocks` debe comenzar con la zona cerrada.

## Pendientes y riesgos

- Queda pendiente la comprobación visual e interactiva en un navegador que permita observar la página; la suite y las reglas puras verifican el viaje, la interacción de salida y las coordenadas.