# Plantilla de informe de tarea

Copia este archivo a `docs/agentes/PF-XXX-<slug>.md` y rellénalo al cerrar una propuesta.
El nombre debe coincidir con el ID del tablero. Ejemplo: `docs/agentes/PF-025-calidad-cosecha.md`.

---

# PF-XXX — Título de la propuesta

- **Agente:** alias usado en el tablero
- **Fecha:** AAAA-MM-DD
- **Estado final:** Hecha | Pausada
- **Commit:** sha corto, si lo hay
- **Carril:** número del reparto

## Qué se hizo

Dos o tres frases en pasado. Qué cambia para quien juega, no qué funciones se escribieron.

## Decisiones y por qué

Las decisiones que no estaban en la propuesta y que alguien podría querer revertir.
Una viñeta por decisión, con la alternativa descartada.

## Archivos tocados

- `juego/game.js` — qué parte
- `juego/index.html` — qué parte

## Pruebas

Comandos ejecutados y resultado exacto. Si algo no pasa, decirlo aquí, no esconderlo.

```text
node --check .\juego\game.js
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
node herramientas\agentes\Probar-Juego.mjs http://127.0.0.1:8000/juego/ captura.png
```

Si usaste la prueba visual, adjunta la captura y pega el JSON (consola, HTTP y peticiones fallidas).

## Cómo verificarlo a mano

Pasos concretos en el juego, en orden, con lo que debe verse.

1. ...
2. ...

## Pendientes y riesgos

Lo que quedó a medias, lo que puede romper otra propuesta y lo que habría que revisar.
Si no hay nada, escribir «Ninguno».
