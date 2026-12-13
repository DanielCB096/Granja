# PF-077 — Pedidos de semillas por correo

- **Agente:** agente-49
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Incluido en la rama privada `agente/49`.
- **Carril:** 49

## Qué se hizo

Se añadió un buzón interactivo en la granja para pedir paquetes de cinco semillas del catálogo, pagando una vez el precio calculado por las reglas de la tienda. Los pedidos pendientes quedan en el guardado y se entregan automáticamente tras dos cambios de día, con un aviso y sin duplicar la entrega.

## Decisiones y por qué

- El paquete contiene cinco semillas y reutiliza el cálculo de precio de la tienda para conservar los descuentos existentes; se descartó introducir tarifas distintas para el correo.
- El buzón ocupa un punto libre cerca del cofre para evitar bloquear parcelas y decoraciones existentes.

## Archivos tocados

- `juego/game.js` — reglas de compra, persistencia, entrega, interacción y dibujo del buzón.
- `juego/game.test.js` — pruebas de compra, rechazos, entrega y saneamiento del guardado.
- `juego/index.html` — panel de pedidos y lista de entregas pendientes.
- `docs/agentes/PF-077-pedidos-semillas-correo.md` — informe de cierre.
- `propuestas/agente-49.md` — propuesta nueva del agente.
- `TAREA.txt` — eliminado según las instrucciones de la rama privada.

## Pruebas

```text
node --check .\juego\game.js — correcto (código 0)
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 224 pruebas, 0 fallos
```

## Cómo verificarlo a mano

1. Inicia una partida en la granja y acércate al buzón, junto al cofre.
2. Pulsa `E`, selecciona un cultivo y comprueba que el coste se descuenta una sola vez y que el paquete aparece en «En camino».
3. Guarda y vuelve a cargar antes de la fecha de entrega; confirma que el pedido sigue pendiente.
4. Cambia de día dos veces; al llegar la fecha indicada debe aparecer el aviso y sumarse cinco semillas al inventario.
5. Repite con monedas insuficientes; el pedido debe rechazarse sin descontar monedas.

## Pendientes y riesgos

- No se hizo una comprobación visual en navegador en esta sesión; la interfaz se validó por inspección del HTML/CSS y las pruebas automatizadas.