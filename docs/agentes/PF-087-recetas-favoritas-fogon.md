# PF-087 — Recetas favoritas del fogón

- **Agente:** agente-59
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Incluido en el commit final de agente-59.
- **Carril:** 59

## Qué se hizo

El recetario del fogón permite marcar y quitar recetas conocidas como favoritas, y filtrar la lista para encontrar solo las elegidas. La selección se guarda con la partida y se sanea al cargar, sin cambiar el consumo ni la preparación de ingredientes.

## Decisiones y por qué

- Se consideraron conocidas las recetas presentes en `COOKING_RECIPES`, que son las que el fogón ya mostraba antes de este cambio; no existía un registro de recetas aprendidas.
- El filtro solo afecta a la vista actual; las favoritas, en cambio, forman parte del estado guardado.

## Archivos tocados

- `juego/game.js` — estado inicial, normalización, reglas de favoritas e interfaz del fogón.
- `juego/game.test.js` — pruebas de alternancia, filtrado, persistencia y saneamiento.
- `juego/index.html` — control de filtro de favoritas.
- `juego/style.css` — presentación de los controles y del estado vacío.
- `docs/agentes/PF-087-recetas-favoritas-fogon.md` — informe de cierre.
- `propuestas/agente-59.md` — propuesta nueva.
- `TAREA.txt` — eliminado según el encargo.

## Pruebas

Comandos ejecutados y resultado:

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 258/258 pruebas correctas
git diff --check — correcto
graphify update . --no-cluster — correcto
```

## Cómo verificarlo a mano

1. Sirve el proyecto desde la raíz con `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. Entra en casa y abre el fogón; pulsa la estrella de una receta y confirma que queda marcada.
3. Pulsa «Mostrar solo favoritas» y confirma que solo aparece esa receta; quítale la estrella y comprueba el estado vacío.
4. Guarda la partida, vuelve a cargarla y confirma que la selección de favoritas se conserva.

La interfaz no se comprobó manualmente en un navegador durante esta tarea.

## Pendientes y riesgos

- Confirmar visualmente en navegador la disposición de los botones en pantallas estrechas.
- `PROPUESTAS_JUEGO.md` se deja intacto según la instrucción del worktree; el coordinador consolida allí el estado y el enlace al informe.