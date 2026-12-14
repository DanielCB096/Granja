# PF-194 — Rótulo claro del invernadero de la granja

- **Agente:** Junie
- **Fecha:** 2026-12-14
- **Estado final:** Hecha
- **Commit:** —
- **Carril:** 2

## Qué se hizo

El edificio destinado al invernadero comunitario ahora muestra «INVERNADERO» tanto antes como después de completar el proyecto. El acceso, el estado de construcción, el aspecto condicional del edificio y la tienda de Villa Semilla permanecen sin cambios.

## Decisiones y por qué

- Se corrigió solo la etiqueta del edificio de la granja, en vez de cambiar sus interacciones o apariencia, porque la petición era quitar el rótulo engañoso sin alterar la mecánica existente.

## Archivos tocados

- `juego/game.js` — etiqueta del edificio en `drawBuildings`.
- `PROPUESTAS_JUEGO.md` — reserva y cierre de PF-194.
- `docs/agentes/PF-194-rotulo-invernadero.md` — este informe.

## Pruebas

```text
node --check .\juego\game.js
Correcto.

node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
593 pruebas aprobadas; 0 fallidas, canceladas, omitidas o pendientes.

git diff --check
Correcto.
```

Se ejecutó también `node herramientas\agentes\Probar-Juego.mjs` en `http://127.0.0.1:8000/juego/`; el resultado no registró errores de consola, respuestas HTTP fallidas ni peticiones fallidas. La captura quedó en «Cargando…», por lo que no sirve para comprobar el rótulo y se eliminó. No se realizó otra comprobación visual, conforme a la indicación del usuario.

## Cómo verificarlo a mano

1. Abrir `http://localhost:8000/juego/` y comprobar que el edificio de la granja lleva el rótulo «INVERNADERO» antes de aportar al proyecto.
2. Completar las aportaciones de la granjera, el alcalde y la herrera; el rótulo debe seguir siendo «INVERNADERO» y el acceso debe continuar desbloqueándose solo al completar el proyecto.
3. En Villa Semilla, comprobar que el edificio de la tienda sigue rotulado «TIENDA».

Estos pasos describen una verificación futura; no se ejecutó una revisión visual por indicación del usuario.

## Pendientes y riesgos

- No se verificó visualmente el texto en el canvas; la captura automática se tomó mientras la página aún cargaba y el usuario pidió no continuar con esa comprobación.