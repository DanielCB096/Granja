# PF-166 — Búsqueda del tesoro del valle

- **Agente:** agente-137
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** incluido en el commit de cierre de PF-166
- **Carril:** 137

## Qué se hizo

La granjera puede localizar tres pistas secuenciales en el prado, el bosque y el mirador, y seguirlas hasta un cofre oculto en el Remanso del Prado. Las pistas y el cofre aparecen bajo condiciones fijas de zona, día y horario; el cofre entrega 120 monedas una sola vez. El progreso se conserva y se sanea al cargar una partida.

## Decisiones y por qué

- Cada pista se habilita en un día mínimo distinto (días 1, 2 y 3) y entre las 06:00 y las 20:00; el orden evita saltarse pasos y permite reproducir la búsqueda.
- El tesoro se dibuja con formas Canvas y la paleta existente, en vez de añadir un sprite o editar catálogos generados.
- El premio se registra en el libro de monedas y en la actividad diaria para integrarlo con los resúmenes existentes.

## Archivos tocados

- `juego/game.js` — estado inicial y normalización, reglas de progreso, búsqueda, recompensa, interacción y dibujo de pistas/cofre.
- `juego/game.test.js` — requisitos de zona, día, horario y distancia; secuencia, premio único y saneamiento/restauración.
- `docs/agentes/PF-166-busqueda-tesoro-valle.md` — informe de cierre.
- `propuestas/agente-137.md` — nueva propuesta.
- `TAREA.txt` — eliminado según las instrucciones de cierre.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 436/436 aprobadas
graphify update . --no-cluster — actualizado (3096 nodos, 5220 conexiones)
```

## Cómo verificarlo a mano

1. Inicia el servidor con `python -m http.server 8000` desde la raíz y abre `http://localhost:8000/juego/`.
2. Durante el día 1, entre las 06:00 y las 20:00, viaja al Prado del Río y examina la hoja que aparece al acercarte; debe mostrar la primera pista.
3. En el día 2, busca la marca del Bosque de los Susurros; en el día 3, examina la estrella del Mirador de las constelaciones.
4. Repara el puente del prado si aún está cerrado, cruza al Remanso del Prado y examina el cofre; debe entregar 120 monedas. Vuelve a interactuar: no debe pagar de nuevo.
5. Guarda y carga después de encontrar una pista; el progreso debe conservar el siguiente paso de la secuencia.

## Pendientes y riesgos

No se hizo una comprobación visual en navegador; la sintaxis y la suite están verificadas, pero conviene confirmar en pantalla el dibujo y la posición alcanzable de cada objeto.

## Resultado

PF-166 implementada y lista para cierre; `PROPUESTAS_JUEGO.md` no se modificó.

## Verificación

`node --check` y la suite completa pasaron: 436 pruebas aprobadas, ninguna fallida.

## **Informe:**

El progreso es por partida y se restaura mediante `normalizeState`; las pistas no se duplican, y la recompensa solo se registra una vez tras completar el recorrido.