# PF-043 — Charlas espontáneas entre vecinos

- **Agente:** Junie-charlas
- **Fecha:** 2026-12-11
- **Estado final:** Hecha
- **Commit:** —
- **Carril:** 3

## Qué se hizo

En Villa Semilla aparecen conversaciones ambientales de dos turnos entre la granjera y el alcalde por la tarde, y entre la herrera y el pescador por la noche. Las burbujas se muestran al acercarse, sin detener el movimiento ni impedir otras interacciones.

## Decisiones y por qué

- Se fijaron ventanas horarias para cada conversación y se comprueba que los NPC coincidan cerca según sus rutinas; así los diálogos aparecen de forma predecible y no contradicen sus ubicaciones.
- Las conversaciones se presentan como burbujas sobre el lienzo, en lugar de abrir el diálogo interactivo, para mantener el control del jugador.

## Archivos tocados

- `juego/game.js` — horarios, participantes, condiciones de proximidad y dibujo de las burbujas.
- `juego/game.test.js` — cobertura de participantes, horario, mapa y cercanía.
- `juego/README.md` — controles y horarios de las conversaciones.
- `PROPUESTAS_JUEGO.md` — resultado, verificación y enlace a este informe para PF-043.
- `docs/agentes/PF-043-charlas-espontaneas-vecinos.md` — informe de cierre.

## Pruebas

- `node --test --test-name-pattern="las charlas espontáneas" .\juego\game.test.js` — 1/1 aprobada.
- `node --check .\juego\game.js` — aprobado.
- `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js` — 65/68 aprobadas; tres fallos en pruebas de calidad de cosecha (errores `TypeError` al acceder a `id` o a `lechuga`), correspondientes a PF-025, que sigue en curso. La suite no quedó completamente verde.

## Cómo verificarlo a mano

1. Inicia el juego, viaja a Villa Semilla y acércate a la plaza entre las 12:00 y las 18:00; deben aparecer dos burbujas de conversación de la granjera y el alcalde.
2. Aléjate: las burbujas deben desaparecer y el movimiento debe seguir funcionando. Después de las 18:00, acércate a la herrera y al pescador para ver su conversación; comprueba que aún puedes hablar con los vecinos normalmente.

## Pendientes y riesgos

La suite completa sigue teniendo tres fallos en las pruebas de calidad de cosecha de PF-025, ajenos a esta propuesta y pendientes de su responsable. No se realizó una comprobación visual automatizada en navegador.

## Revisión posterior (2026-12-11)

- **Medición desactualizada:** los tres fallos de PF-025 se corrigieron al cerrar ese carril. La suite final da **79/79**.
- **Regla nueva:** el informe se escribe después de la última ejecución verde, no antes.