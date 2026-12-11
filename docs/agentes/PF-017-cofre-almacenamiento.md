# PF-017 — Cofre de almacenamiento en la granja

- **Agente:** Junie-PF017
- **Fecha:** 2026-12-11
- **Estado final:** Hecha
- **Commit:** — (sin commit)
- **Carril:** 6

## Qué se hizo

Se añadió un cofre interactivo junto a la casa para guardar y retirar semillas, cosechas y objetos con cantidades elegidas por quien juega. El contenido persiste en la partida, las cantidades inválidas no modifican el inventario y las calidades de cosecha se mantienen al transferirlas.

## Decisiones y por qué

- El cofre usa una lista compartida de objetos con contadores separados para mochila y almacenamiento; se descartó una capacidad fija porque PF-017 no la especifica y el juego no limita actualmente la mochila.
- Las cosechas conservan sus cantidades por calidad al moverlas; se descartó combinarlas en un único lote para no perder sus precios y distinciones actuales.
- El panel se abre desde el cofre con `E` y pausa el movimiento y el reloj del juego mientras está visible; se descartó que la partida siguiera avanzando durante la organización del inventario.

## Archivos tocados

- `juego/game.js` — estado persistente, normalización, transferencias validadas, proximidad, colisión, interacción y dibujo del cofre.
- `juego/game.test.js` — cobertura de cantidades, transferencias, calidades, ubicación y normalización.
- `juego/index.html` — panel accesible y ayuda de controles.
- `juego/style.css` — presentación adaptable del panel.
- `juego/README.md` — controles, almacenamiento y comando de verificación.
- `PROPUESTAS_JUEGO.md` — PF-017 cerrada, resultado, verificación, informe y resumen actualizado.

## Pruebas

```text
node --check .\juego\game.js
Correcto (código 0).

node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
112/112 pruebas aprobadas; 0 fallidas, omitidas o canceladas.

git diff --check
Correcto (código 0).
```

## Cómo verificarlo a mano

1. Inicia el servidor estático indicado en `juego/README.md` y abre el juego.
2. En la granja, acércate al cofre dibujado junto a la casa y pulsa `E`.
3. En una fila de la mochila, indica una cantidad válida y pulsa «Guardar»; confirma que baja la mochila y sube el cofre.
4. Pulsa «Retirar» para devolver unidades a la mochila; prueba una cantidad mayor que las existencias y confirma que no cambian los contadores.
5. Recarga la página, vuelve al cofre y comprueba que las existencias se conservan; usa «Cerrar» o `Escape` para salir.

La comprobación manual en navegador no se ejecutó en esta sesión.

## Pendientes y riesgos

Queda pendiente la comprobación manual en navegador descrita arriba. No se estableció un límite de capacidad porque no forma parte del criterio de PF-017.