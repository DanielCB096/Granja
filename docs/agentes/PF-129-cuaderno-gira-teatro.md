# PF-129 — Cuaderno de gira del teatro

- **Agente:** agente-101
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** commit de cierre PF-129 en esta rama; el SHA se informa en el cierre de la tarea.
- **Carril:** Pueblo (número no indicado)

## Qué se hizo

Las funciones del teatro ambulante quedan archivadas en la mochila con el día, el título y el guion que se vio, incluso si más adelante cambian los hitos de la granja. El cuaderno se conserva al guardar y cargar y solo permite consultar funciones asistidas, sin alterar el progreso del juego.

## Decisiones y por qué

- Se guarda una instantánea del título y los parlamentos al asistir, en vez de reconstruirlos al abrir el cuaderno, para no sustituir relatos antiguos por la escena que corresponde al progreso actual.
- La consulta normaliza y devuelve copias de las entradas; el guardado descarta días no asistidos, duplicados y contenido inválido sin modificar el saldo ni la jornada.
- La mochila usa elementos `details` nativos para desplegar el archivo y cada función, evitando un diálogo adicional y conservando el acceso al resto de controles.

## Archivos tocados

- `juego/game.js` — registro de funciones, normalización, persistencia, consulta y render del cuaderno.
- `juego/game.test.js` — regresión de instantáneas y cobertura de migración y saneamiento.
- `juego/index.html` — desplegable en la tarjeta de mochila.
- `juego/style.css` — estilos del listado y los guiones.
- `docs/agentes/PF-129-cuaderno-gira-teatro.md` — informe de cierre.
- `propuestas/agente-101.md` — propuesta nueva para el tablero.

## Pruebas

```text
node --check .\juego\game.js
Resultado: correcto (código de salida 0).

node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
Resultado: 368 aprobadas, 0 fallidas, 0 omitidas.
```

También se ejecutó `graphify update . --no-cluster`; el grafo se actualizó localmente y `graphify-out/` no se incluye en el commit.

## Cómo verificarlo a mano

1. Inicia el juego y avanza hasta un día de función, por ejemplo el día 5; viaja a Villa Semilla.
2. Acércate a la carpa marcada «TEATRO» en la plaza y pulsa `E` para ver la función.
3. En la mochila, abre «Cuaderno de gira del teatro» y despliega la entrada del día 5; debe mostrar el título y cada parlamento.
4. Guarda y carga la partida, y vuelve a abrir la entrada; el guion debe seguir igual. Asistir a una función posterior debe añadir otra entrada sin reemplazar la anterior.

## Pendientes y riesgos

- No se hizo una comprobación visual en navegador. Conviene revisar el desplegable y el desbordamiento de guiones largos al servir `juego/` en una ventana estrecha.