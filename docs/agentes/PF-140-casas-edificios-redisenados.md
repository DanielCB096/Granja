# PF-140 — Casas y edificios rediseñados

- **Agente:** agente-113
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** véase el commit `PF-140: Casas y edificios rediseñados` en la rama aislada `agente/113`.
- **Carril:** 2 — Terreno y edificios

## Qué se hizo

Se redibujaron la casa, tienda, gallinero, establo, invernadero y herrería con un renderizador común, manteniendo las diferencias de color aunque se oculte la etiqueta. Las fachadas incorporan cubierta de tejas, chimenea, muros crema con vigas, ventanas con contraventanas y jardineras, puerta arqueada con pomo, farol, escalón, cimientos de piedra y sombra pixelada.

## Decisiones y por qué

- Se definieron estilos con colores existentes de `CANVAS_PALETTE`; se descartaron nuevos literales hex para mantener la paleta limitada.
- Gallinero y establo llaman al mismo renderizador y dibujan animales, precio e interacción después, preservando su estado y comportamiento.
- El techo se construye con rectángulos enteros escalonados, en vez de trazos vectoriales, para evitar antialiasing en la fachada.

## Archivos tocados

- `juego/game.js` — métricas, estilos por edificio, renderizador compartido y llamadas de las fachadas.
- `juego/game.test.js` — prueba de métricas, colores únicos de cubierta y uso común por los seis edificios.
- `docs/agentes/PF-140-casas-edificios-redisenados.md` — informe de cierre.
- `propuestas/agente-113.md` — propuesta nueva para el proyecto.
- `TAREA.txt` — eliminado según el encargo.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 418 aprobadas, 0 fallidas
```

La actualización del grafo con `graphify update . --no-cluster` terminó correctamente.

## Cómo verificarlo a mano

1. Desde la raíz, ejecuta `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. En la granja, revisa la casa y la tienda; confirma el patrón de tejas, los detalles de fachada y la sombra proyectada.
3. Navega a Villa Semilla para inspeccionar la herrería y comprueba el invernadero tanto sin construir como construido.

En Edge se cargó `http://127.0.0.1:8000/juego/` y se observó la pantalla inicial de la granja; la solicitud del documento respondió `200`. El primer intento con `localhost` terminó en `net::ERR_EMPTY_RESPONSE`; al usar `127.0.0.1` la página se renderizó. Edge emitió un aviso de pipe interno.

## Pendientes y riesgos

La comprobación visual cubrió la pantalla inicial de la granja, pero no la herrería en Villa Semilla ni el invernadero construido. Edge no expuso el puerto de depuración para esas pantallas y no se pudo inspeccionar la consola de DevTools; conviene completar esa pasada manualmente. El directorio temporal `juego/pf140-cdp-profile/` quedó bloqueado por Edge (`journal.baj`) y se excluirá del commit; debe borrarse cuando el navegador libere el archivo.