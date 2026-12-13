# PF-088 — Refugio de criaturas del valle

- **Agente:** agente-60
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** PF-088: Refugio de criaturas del valle (rama `agente/60`)
- **Carril:** 5 — Mundo

## Qué se hizo

Se añadió un refugio construible y mejorable que atrae criaturas silvestres de zonas exploradas. Las visitas dependen de forma reproducible del día y la zona; atenderlas consume una cosecha, descubre la especie y, al ofrecer su alimento favorito, revela la preferencia y entrega una recompensa única.

El panel lateral permite construir, mejorar, seleccionar el hábitat, ofrecer alimentos y consultar las especies descubiertas. El estado del edificio, las visitas y los descubrimientos se conserva al guardar y cargar.

## Decisiones y por qué

- La construcción cuesta 90 monedas y la mejora 160; el nivel dos amplía las especies posibles sin añadir materiales ni sistemas de inventario nuevos.
- Se reutilizaron especies base existentes y sus recursos de comida. El visitante se determina con una rotación por día y zona, sin depender de azar ni de orden de carga.
- Se registra una sola atención por zona y día. Un alimento incorrecto consume una unidad, pero no revela la preferencia ni entrega monedas; así cada visita ofrece un único intento y no permite duplicar recompensas.

## Archivos tocados

- `juego/game.js` — reglas de construcción, mejora, visitas, atención, normalización, persistencia e interfaz.
- `juego/game.test.js` — construcción/mejora, zonas exploradas, determinismo, recompensas únicas, alimentos y migración/guardado.
- `juego/index.html` — tarjeta del refugio en el lateral.
- `juego/style.css` — estilos del panel.
- `docs/agentes/PF-088-refugio-criaturas.md` — informe de cierre.
- `propuestas/agente-60.md` — nueva propuesta de paisajes sonoros.
- `TAREA.txt` — eliminado según las instrucciones del agente.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 261/261 aprobadas
git diff --check — correcto
graphify update . --no-cluster — actualizado, 2103 nodos y 3668 relaciones
```

## Cómo verificarlo a mano

1. Reúne 90 monedas y construye el refugio desde su tarjeta lateral.
2. Explora el Prado del Río o el Bosque de los Susurros y selecciónalo como hábitat; el panel debe mostrar el visitante del día.
3. Ofrécele un alimento favorito para descubrir su preferencia y recibir monedas. Intenta atenderlo otra vez ese día: la visita ya estará cerrada.
4. Mejora el refugio por 160 monedas y avanza el día para atraer especies adicionales. Guarda y carga la partida para comprobar el nivel, las visitas y las especies conocidas.

## Pendientes y riesgos

- No se hizo una comprobación visual en navegador; la interfaz se validó por revisión estática y las reglas por la suite automatizada.
- `PROPUESTAS_JUEGO.md` se dejó intacto por instrucción; el coordinador debe registrar allí el resultado, la verificación y el enlace a este informe.