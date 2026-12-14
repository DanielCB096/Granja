# PF-157 — Modo fotografía de la granja

- **Agente:** agente-128
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Se registra en la rama privada agente/128 al cerrar la tarea.
- **Carril:** 128

## Qué se hizo

Se añadió un modo fotografía que oculta temporalmente el HUD, los paneles y los avisos, y mantiene detenida la simulación hasta salir. La escena se redibuja sin pistas ni mensajes y se descarga como PNG usando el canvas del juego, sin dependencias externas.

## Decisiones y por qué

- Se pausa actualización y render mientras el modo está activo para no avanzar el reloj ni modificar el historial; al entrar se hace un único render limpio que omite avisos y efectos de historial.
- La visibilidad se controla con una clase global del `body` en vez de guardar estilos de elementos individuales, para retirar el modo y restaurar la interfaz de forma consistente.
- La descarga usa `canvas.toDataURL` y un enlace temporal del navegador en lugar de una biblioteca de captura.

## Archivos tocados

- `juego/game.js` — reglas de modo, pausa de frames, entrada de teclado y descarga PNG.
- `juego/game.test.js` — política de frames, entradas admitidas, nombre de archivo e integración de UI.
- `juego/index.html` — botón de acceso y controles de captura/salida.
- `juego/style.css` — presentación a pantalla amplia y ocultación temporal del HUD y avisos.
- `propuestas/agente-128.md` — propuesta nueva para el tablero futuro.
- `TAREA.txt` — eliminado según las instrucciones de cierre.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 437/437 aprobadas
git diff --check — correcto
graphify update . --no-cluster — actualizado, 3097 nodos y 5214 aristas
```

## Cómo verificarlo a mano

1. Desde la raíz, inicia `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. En cualquier zona, pulsa «Fotografía»: el juego debe mostrar la escena ampliada sin HUD ni avisos y el reloj debe quedarse detenido.
3. Pulsa «Descargar PNG» y confirma que se descarga la imagen de la escena actual.
4. Pulsa `Escape` o «Salir»: debe reaparecer toda la interfaz. Repite en otra zona para confirmar que el modo no deja estilos ocultos al cambiar el lugar.

## Pendientes y riesgos

- No se realizó una comprobación visual en navegador durante esta sesión; quedan los pasos manuales anteriores para confirmar el layout en tamaños de pantalla distintos.