# PF-058 — Depósito de agua de lluvia

- **Agente:** agente-15
- **Fecha:** 2026-12-12
- **Estado final:** Hecha
- **Commit:** No aplica (sin commit ni push)
- **Carril:** 15

## Qué se hizo

La granjera puede construir un depósito en la granja, recoger agua de lluvia y consultar cuánta reserva queda. En los días secos, regar consume esa reserva, también cuando riegan Brota o los aspersores; el nivel se conserva al guardar y cargar, y las partidas antiguas empiezan con el depósito vacío.

## Decisiones y por qué

- El depósito cuesta 50 monedas, almacena hasta 6 unidades y recoge 3 por día lluvioso para que el progreso sea visible y el riego requiera administrar la reserva.
- La lluvia sigue regando gratuitamente las parcelas; se descartó descontar agua del depósito durante un día lluvioso para no cobrar dos veces por la misma fuente de riego.
- Al agotarse el agua, el riego manual y automático se detiene sin alterar las parcelas; sin depósito se conserva el comportamiento anterior.

## Archivos tocados

- `juego/game.js` — estado normalizado, construcción, colección de lluvia, consumo por todas las formas de riego e interacción visual.
- `juego/game.test.js` — coste, capacidad, persistencia, guardados antiguos y riego manual/automático.
- `PROPUESTAS_JUEGO.md` — cierre y verificación de PF-058.
- `propuestas/agente-15.md` — propuesta para una ola futura.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 145/145 aprobadas
node --test '--test-name-pattern=depósito|regar desde|regadera mejorada|guardados antiguos y los niveles inválidos|Brota consume' .\juego\game.test.js — 8/8 aprobadas
graphify update . --no-cluster — actualizado (1380 nodos, 2511 conexiones)
```

## Cómo verificarlo a mano

1. Reúne al menos 50 monedas y acércate al letrero «DEPÓSITO» de la granja; pulsa `E` y verifica el coste y la construcción.
2. Espera al siguiente día lluvioso y consulta el depósito: debe mostrar `3/6`; en la siguiente lluvia debe llegar a `6/6` sin superar la capacidad.
3. En un día seco, planta cultivos y riégalos; confirma que baja el nivel y que no es posible regar cuando falta agua.
4. Guarda y carga la partida y verifica que el nivel del depósito permanece igual.

## Pendientes y riesgos

Ninguno. No se hizo commit ni push; la consolidación corresponde al coordinador.