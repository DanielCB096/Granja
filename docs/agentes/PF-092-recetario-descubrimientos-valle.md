# PF-092 — Recetario de descubrimientos del valle

- **Agente:** agente-64
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** rama `agente/64`, mensaje `PF-092: Recetario de descubrimientos del valle`
- **Carril:** 64

## Qué se hizo

El recetario permite consultar las recetas conocidas y las que faltan por descubrir, con una pista del vecino correspondiente. Al finalizar una conversación se aprende la receta asignada a ese vecino una sola vez; solo las recetas conocidas se pueden cocinar, y el progreso se conserva en las partidas.

## Decisiones y por qué

- La ensalada se conoce desde el inicio; los guardados antiguos reciben todas las recetas para conservar el acceso que ya tenían antes de esta progresión.
- La sopa, la tortilla y el compost se asignan respectivamente a la Anciana, al Panadero y a la Granjera, usando sus IDs existentes en los diálogos.
- El recetario se puede abrir desde cualquier ubicación, pero la preparación continúa limitada a la casa.

## Archivos tocados

- `juego/game.js` — descubrimientos, normalización, restricción de cocina, enlace a diálogos y panel del recetario.
- `juego/game.test.js` — pruebas de descubrimiento, guardado, saneamiento, compatibilidad y recetas bloqueadas.
- `juego/index.html` — botón de acceso y rotulación del panel.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 258 aprobadas, 0 fallidas
```

## Cómo verificarlo a mano

1. Inicia una partida nueva y abre «Recetario» desde la cabecera; la ensalada debe mostrar sus datos y las demás recetas sus pistas, sin ingredientes revelados.
2. Termina una conversación con la Anciana y vuelve a abrir el recetario; debe aparecer el aviso de receta aprendida y la sopa debe mostrar ingredientes y plato.
3. Repite la conversación y comprueba que no vuelve a anunciarse la receta; habla con el Panadero y la Granjera para descubrir las otras.
4. Abre el recetario fuera de casa y comprueba que las acciones para cocinar están deshabilitadas; vuelve a casa, cocina una receta conocida y guarda/carga para comprobar que se conserva el progreso.

## Pendientes y riesgos

- No se hizo comprobación visual en navegador; los pasos anteriores quedan para validación manual.
- `PROPUESTAS_JUEGO.md` no se modificó, tal como se indicó; el coordinador debe completar allí el cierre de PF-092.