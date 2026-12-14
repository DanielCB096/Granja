# PF-190 — Barrio del Mercado de Villa Semilla

- **Agente:** agente-162 (cerrado por el coordinador)
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** coordinador
- **Carril:** 3 — Pueblo

## Qué se hizo

Se abrió `market-quarter` al este de Villa Semilla, con siete puestos (ofertas semanales, mercader ambulante, feria, exhibición, trueque, teatro y mesa comunitaria) y sus bloqueadores. La zona se desbloquea con una carta del alcalde que persiste en `zoneUnlocks.marketQuarter`. La plaza conserva sus edificios fijos y ningún PNJ ni estructura cambia de sitio al cargar.

## Decisiones y por qué

- Los eventos de plaza (mercado semanal, mercader, feria, exhibición, trueque, teatro y mesa) se consultan ahora en los puestos del Barrio del Mercado, no duplicados en dos zonas. El «Mercado semanal» sale del panel de la tienda y pasa a su puesto de «OFERTAS».
- No hay mudanza automática de estructuras ni de PNJ: solo cambia dónde ocurren los eventos; las casas, tienda, herrería, ayuntamiento, museo, posada, panadería y tablón siguen en la plaza.
- Se mantienen `version: 1` y `saveVersion: 2`; el desbloqueo es aditivo y una partida antigua arranca con el barrio cerrado.

## Archivos tocados

- `juego/game.js` — zona, conexiones, bloqueadores, desbloqueo por carta, puestos, interacciones, dibujo y pruebas de contenido.
- `juego/game.test.js` — viaje, llegadas libres, migración, mapa de bolsillo y contenido de los siete puestos.
- `juego/index.html` — retirada del bloque «Mercado semanal» del panel de la tienda.
- `PROPUESTAS_JUEGO.md` — cierre de PF-190.
- `docs/agentes/PF-190-barrio-del-mercado.md` — este informe.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 565 aprobadas, 0 fallidas
node herramientas\agentes\Probar-Juego.mjs http://127.0.0.1:8131/juego/ mercado.png --preload semilla-mercado.js
  consola: [] · http: [] · peticionesFallidas: []
```

La captura muestra el Barrio del Mercado con los letreros OFERTAS, PUESTO, EXHIBICIÓN, TRUEQUE, TEATRO, MESA COMÚN y la salida VILLA, sin errores de consola.

## Cómo verificarlo a mano

1. `python -m http.server 8000` y abrir `http://localhost:8000/juego/`.
2. Hablar con el alcalde en Villa Semilla; debe entregar la carta de los comerciantes.
3. Salir por el este de la plaza hacia el Barrio del Mercado; comprobar los siete puestos y que la salida VILLA vuelve a la plaza.
4. Probar un puesto (ofertas, mercader, trueque según hora, teatro en día de función) y guardar/recargar.
5. Con una partida antigua, el barrio debe seguir cerrado y la plaza intacta.

## Pendientes y riesgos

- La partida de prueba se sembró directamente en el barrio; no se recorrió a pie la carta del alcalde ni la salida desde la plaza en esta revisión.
- Los eventos de plaza ahora se consultan en el barrio: un jugador con partida antigua no verá el «Mercado semanal» en la tienda hasta desbloquearlo. Es la decisión registrada arriba; si se prefiere mantener ambas ubicaciones, habría que duplicar la oferta, cosa que se descartó.
