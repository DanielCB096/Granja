# PF-107 — Expediciones a la montaña

- **Agente:** agente-79
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** — (se informa en el cierre de la rama)
- **Carril:** 5 — Mundo y exploración

## Qué se hizo

Se añadieron tres rutas de montaña encadenadas, con duración, provisiones y decisiones diarias que entregan recursos y hallazgos. El panel de expediciones muestra la ruta activa y el cuaderno de hallazgos; el progreso y las elecciones pendientes sobreviven al guardado y a la carga.

## Decisiones y por qué

- Los sucesos y sus recompensas siguen un orden fijo por ruta, en vez de sortearse; así las elecciones y los hallazgos son reproducibles y no se repiten al recargar.
- No se permite dormir con una decisión pendiente; se evita saltar jornadas y perder el suceso generado al amanecer.
- La expedición consume todas sus provisiones al partir, en vez de descontarlas durante el viaje; así el requisito se valida y cobra una sola vez.
- El progreso vive en el estado normalizado de cada partida, en vez de usar almacenamiento global; así las ranuras conservan expediciones independientes y se sanea el guardado antiguo o inválido.

## Archivos tocados

- `juego/game.js` — rutas, validación de provisiones, avance diario, decisiones, recompensas, saneamiento del guardado y panel de expediciones.
- `juego/game.test.js` — pruebas de rutas, bloqueo por provisiones, persistencia, recompensas, desbloqueos y decisiones pendientes.
- `juego/index.html` — acceso y diálogo de expediciones.
- `juego/style.css` — presentación adaptable del panel.
- `propuestas/agente-79.md` — propuesta nueva PF-121.
- `TAREA.txt` — eliminado según lo solicitado.
- `PROPUESTAS_JUEGO.md` — no se modificó por instrucción expresa.

## Pruebas

Última ejecución tras los cambios de código:

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 311 aprobadas, 0 fallidas, 0 omitidas
git diff --check — correcto
```

Además, `graphify update . --no-cluster` terminó correctamente y generó un grafo de 2.370 nodos y 4.050 relaciones. Graphify avisó que 200 archivos sin extractor no están representados.

## Cómo verificarlo a mano

1. Reúne las bayas silvestres y la hierba aromática que pide el Sendero del pinar y abre **Expediciones** desde la barra superior.
2. Inicia la ruta; confirma que se descuentan las provisiones y que las otras rutas siguen bloqueadas.
3. Al amanecer, abre el panel, elige una opción del suceso y confirma que se entrega su recompensa. Intenta dormir antes de elegir para comprobar que la jornada queda bloqueada.
4. Completa el segundo suceso del Sendero del pinar: el hallazgo aparece en el cuaderno y se desbloquea el Paso de las nubes. Guarda y carga para comprobar que el progreso permanece.

## Pendientes y riesgos

- No se hizo una comprobación visual en navegador; revisar el panel y el flujo de teclado en una sesión del juego.
- El estado de PF-107 en `PROPUESTAS_JUEGO.md` no se cambió, según la instrucción de no editar ese archivo; el coordinador puede consolidar el cierre.