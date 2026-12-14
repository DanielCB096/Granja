# PF-162 — Rastros de criaturas del valle

- **Agente:** agente-133
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Incluido en el commit de cierre de PF-162 en la rama `agente/133`.
- **Carril:** Asignación directa; PF-162 no figura en los seis carriles del tablero.

## Qué se hizo

Se añadieron seis rastros visibles en ubicaciones transitables del prado, la granja y el bosque, cada uno con una zona y franja horaria reproducibles. Al examinarlos, la granjera recibe una pista sobre dónde y cuándo buscar a la criatura, sin capturarla ni alterar el inventario; el descubrimiento se guarda una sola vez por partida.

## Decisiones y por qué

- Los horarios son fijos y diurnos para que las condiciones sean reproducibles y no se solapen con la propuesta PF-169 de fauna nocturna.
- Los rastros son marcas visuales, no criaturas nuevas: no requieren sprites ni añaden colisiones.
- El guardado almacena los identificadores de pistas examinadas y normaliza duplicados, identificadores desconocidos y partidas antiguas.

## Archivos tocados

- `juego/game.js` — datos y reglas de disponibilidad/examen, render, interacción y persistencia.
- `juego/game.test.js` — pruebas de hábitat, horario, pistas, duplicados y migración/saneamiento.
- `docs/agentes/PF-162-rastros-criaturas.md` — informe de cierre.
- `propuestas/agente-133.md` — propuesta nueva.
- `TAREA.txt` — eliminado según las instrucciones de la tarea.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 436 aprobadas, 0 fallidas
graphify update . --no-cluster — correcto
```

## Cómo verificarlo a mano

1. Entra al Prado del Río por la mañana y acércate a las huellas junto a la ribera; pulsa `E` y comprueba que la pista indica la zona y el horario de Marea.
2. Avanza hasta las 10:00: las huellas de Marea ya no aparecen y las de Terra están disponibles en la loma. En el bosque, comprueba los rastros diurnos de Brasa y Brisa.
3. Examina un rastro y guarda/carga la partida: el progreso debe seguir anotado, la interacción debe permitir releer la pista y no debe registrarse ninguna captura.

## Pendientes y riesgos

No se pudo hacer una comprobación visual en navegador porque no hay un ejecutable de navegador disponible en este entorno. Conviene revisar en navegador el contraste de las huellas y el encuadre de sus rótulos.