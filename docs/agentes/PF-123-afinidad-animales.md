# PF-123 — Afinidad con los animales

- **Agente:** agente-95
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** `PF-123: Afinidad con los animales` en `agente/95`
- **Carril:** 95

## Qué se hizo

Cada gallina y cabra ahora puede recibir una caricia y una ración al día, aumentando su confianza de forma individual. Los paneles muestran su nivel, las recompensas especiales aparecen al alcanzar 3 y 6 puntos y se conservan al guardar y cargar.

## Decisiones y por qué

- La caricia y la alimentación tienen límites diarios independientes; así ambas acciones propuestas aportan progreso sin permitir repetir la misma interacción para acumular confianza.
- Los umbrales de 3 y 6 puntos otorgan objetos distintos por especie; la afinidad alcanzada determina qué umbrales ya fueron reclamados, evitando duplicados tras recargar incluso al normalizar guardados.
- Los registros de gallinas recién nacidas reciben IDs estables para que su progreso individual también sobreviva a la incubación y a la carga.

## Archivos tocados

- `juego/game.js` — reglas, recompensas, registro individual y normalización de guardados.
- `juego/game.test.js` — cuidado, límites diarios, premios, incubación y migración/saneamiento.
- `juego/style.css` — presentación de las filas de animales.
- `juego/README.md` — instrucciones para cuidar animales.
- `docs/agentes/PF-123-afinidad-animales.md` — este informe.
- `propuestas/agente-95.md` — propuesta nueva para el tablero.
- `TAREA.txt` — eliminado según las instrucciones de cierre.

## Pruebas

```text
node --check .\juego\game.js
Resultado: correcto (código de salida 0).

node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
Resultado: 369 pruebas aprobadas; 0 fallidas, canceladas, omitidas o pendientes.

git diff --check
Resultado: correcto (sin errores de whitespace).
```

## Cómo verificarlo a mano

1. Desde la raíz, ejecuta `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. Carga una partida con el gallinero y el establo construidos; acércate a cada edificio e interactúa para abrir sus paneles.
3. Comprueba que cada animal muestra su confianza y nivel; acaricia y alimenta a uno y verifica que sus controles diarios se desactivan y el mensaje refleja el progreso.
4. Guarda y vuelve a cargar: los niveles deben mantenerse y no debe repetirse el premio del umbral ya alcanzado.

## Pendientes y riesgos

- No se hizo una comprobación visual en navegador durante esta sesión; estos pasos quedan para revisión manual.
- `PROPUESTAS_JUEGO.md` permanece intacto por la instrucción de este worktree; el coordinador consolida el estado del tablero.