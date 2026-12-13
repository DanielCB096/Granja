# PF-099 — Intercambio de semillas del valle

- **Agente:** agente-71
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** PF-099: Intercambio de semillas del valle (SHA en el historial local)
- **Carril:** 71

## Qué se hizo

Los vecinos ofrecen durante el ciclo de seis días intercambios identificables de cosechas por semillas de su familia de cultivo. El trueque solo se completa por la tarde si hay existencias y espacio para recibir la semilla; las cantidades, el vendedor y el día quedan registrados y aparecen en el historial reciente.

## Decisiones y por qué

- Se fijó un ciclo de seis vecinos con tres ofertas de verdura y tres de fruta para que cada oferta pueda reconocerse y se alternen ambas familias.
- Se definió una capacidad de 40 espacios de inventario para evaluar si cabe la recompensa, en lugar de permitir que el trueque añada una nueva categoría cuando la mochila está llena.
- Se conserva hasta 100 intercambios válidos y la interfaz muestra los cinco más recientes, para limitar el tamaño del guardado sin ocultar el progreso cercano.

## Archivos tocados

- `juego/game.js` — ofertas, capacidad de inventario, ejecución del intercambio, historial y render del panel.
- `juego/game.test.js` — ofertas por familia, validación de stock y espacio, cantidades y saneamiento del historial.
- `juego/index.html` — contenedor visible para el historial reciente.
- `docs/agentes/PF-099-intercambio-semillas-del-valle.md` — informe de cierre.
- `propuestas/agente-71.md` — propuesta futura.
- `TAREA.txt` — eliminado según la instrucción de cierre.

## Pruebas

```text
node --check .\juego\game.js
Exit code: 0

node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
Exit code: 0 — 259 pruebas aprobadas; 0 fallos, saltos o cancelaciones.
```

## Cómo verificarlo a mano

1. Desde la raíz, ejecuta `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. Entra en Villa Semilla y visita el puesto entre las 12:00 y las 18:00; comprueba el vecino, la familia y la cosecha/semilla indicadas.
3. Con la cosecha requerida y un espacio libre, intercámbiala; confirma que baja la cosecha, sube la semilla y se añade el movimiento al historial.
4. Guarda y vuelve a cargar; confirma que el historial sigue visible. Prueba también sin cosecha o con 40 espacios ocupados: el intercambio debe rechazarse sin alterar el inventario.

## Pendientes y riesgos

- La interfaz no se verificó visualmente en navegador; se validaron la sintaxis, las reglas, el guardado y la existencia del contenedor HTML.
- La capacidad de 40 espacios se valida en el intercambio; otros sistemas de inventario preexistentes no se modificaron para imponer un límite global.