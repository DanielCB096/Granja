# PF-089 — Recolección silvestre estacional

- **Agente:** agente-61
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** —
- **Carril:** 61

## Qué se hizo

La recolección ahora depende de la estación y la zona, con cuatro recursos nuevos repartidos entre el Prado del Río y el Bosque de los Susurros. Los brotes disponibles tienen formas y colores propios; al acercarse a una especie desconocida, el aviso ofrece una pista sin revelar el nombre. El almanaque muestra zona, temporada, pistas, descubrimientos y próxima reaparición, y los datos se conservan al guardar y cargar.

## Decisiones y por qué

- Se añadieron `mora_azul`, `castana_bosque`, `raiz_dorada` y `hongo_luminoso` como productos silvestres vendibles; se reutilizó el flujo existente de venta para no duplicar sistemas.
- Las pistas se muestran tanto en la ficha del almanaque como al acercarse al punto, mientras el nombre permanece como desconocido hasta recolectarlo.
- La migración de partidas antiguas deduce descubrimientos desde el inventario existente, evitando perder el progreso de recursos ya recogidos.
- `PROPUESTAS_JUEGO.md` se dejó intacto; el coordinador consolida los estados del tablero.

## Archivos tocados

- `juego/game.js` — definiciones, validación estacional y por zona, dibujos, almanaque y persistencia.
- `juego/game.test.js` — cobertura de estaciones, zonas, disponibilidad, descubrimientos y migración.
- `juego/index.html` — sección de recursos silvestres del almanaque.
- `juego/style.css` — presentación de la nueva sección.
- `docs/agentes/PF-089-recoleccion-silvestre-estacional.md` — informe de cierre.
- `propuestas/agente-61.md` — propuesta futura.
- `TAREA.txt` — eliminado según las instrucciones del worktree.

## Pruebas

```text
node --check .\juego\game.js
Resultado: correcto (código 0).

node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
Resultado: 260 pruebas aprobadas, 0 fallidas, 0 omitidas.

graphify update . --no-cluster
Resultado: grafo actualizado (2097 nodos, 3656 aristas).
```

## Cómo verificarlo a mano

1. Inicia el juego, ve al Prado del Río durante primavera o verano y acércate a las bayas; el aviso muestra una pista y el punto se puede recolectar.
2. Recoge el recurso: el brote desaparece hasta su día de reaparición, y el almanaque revela su nombre, zona y temporadas.
3. Viaja al Bosque de los Susurros durante otoño y recolecta una castaña. Cambia de estación o zona para confirmar que los demás puntos no aparecen fuera de sus condiciones.
4. Guarda y carga la partida; revisa que los descubrimientos y días de reaparición sigan en el almanaque.

## Pendientes y riesgos

- No se realizó una inspección visual con navegador en este entorno; la suite automatizada cubre las reglas y los guardados, no el renderizado visual.
- El tablero permanece sin cambios por instrucción expresa; el coordinador debe consolidar el cierre de PF-089.