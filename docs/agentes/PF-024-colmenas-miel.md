# PF-024 — Colmenas y miel de la granja

- **Agente:** Junie-agente-03
- **Fecha:** 2026-12-12
- **Estado final:** Hecha
- **Commit:** —
- **Carril:** 2 (terreno)

## Qué se hizo

La tienda permite construir hasta tres colmenas en sitios fijos, pagando 70 monedas, una baya silvestre y dos hierbas aromáticas por cada una. Cada colmena produce miel cada tres días; los ciclos pendientes se acumulan hasta recogerlos cerca de la colmena, y la miel se puede guardar en el cofre o vender. Las abejas aceleran un 50% el crecimiento de cultivos regados en parcelas desbloqueadas de la granja dentro de 100 píxeles.

## Decisiones y por qué

- Los tres sitios se construyen en orden desde la tienda en vez de permitir colocación libre, para reutilizar el flujo existente y evitar solapamientos con el invernadero y las parcelas.
- El ciclo de tres días usa una fecha siguiente de recolección persistente; los ciclos no recogidos se acumulan sin perder producción.
- La polinización solo afecta parcelas desbloqueadas de la granja, no parcelas del Prado ni del invernadero, y añade un 50% al crecimiento mientras el cultivo está regado.

## Archivos tocados

- `juego/game.js` — reglas de construcción, producción, recolección, polinización, venta, almacenamiento, persistencia e interfaz.
- `juego/game.test.js` — pruebas de costes, límite de sitios, maduración, proximidad, guardado, polinización, cofre y venta.
- `juego/index.html` — sección de apicultura en la tienda.
- `juego/README.md` — controles, costes y efectos de las colmenas.
- `propuestas/agente-03.md` — propuesta futura de jardín melífero.
- `docs/agentes/PF-024-colmenas-miel.md` — informe de cierre.

## Pruebas

- `node --check .\juego\game.js` — correcto.
- `node --test .\juego\game.test.js` — 135/135 aprobadas.
- `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js` — 143/143 aprobadas.
- `git diff --check` — correcto.
- `graphify update . --no-cluster` — grafo actualizado (1391 nodos, 2523 aristas).

## Cómo verificarlo a mano

1. Inicia el juego, reúne en el Prado una baya silvestre y dos hierbas aromáticas, y consigue 70 monedas.
2. Abre la tienda y construye la primera colmena; comprueba el día de la primera cosecha que indica la tienda.
3. Acércate a la colmena en la granja y pulsa `E`; antes de la fecha debe mostrar cuándo estará lista y, a partir de ese día, recoger la miel pendiente.
4. Deposita miel en el cofre junto a la casa o véndela desde la tienda.
5. Riega dos cultivos, uno dentro del radio de la colmena y otro fuera; avanza dos horas y compara el crecimiento. Guarda y vuelve a cargar para comprobar que la fecha y las colmenas persisten.

## Pendientes y riesgos

No se realizó una comprobación visual en navegador; los pasos anteriores quedan como verificación manual de la experiencia. Ninguno conocido en las reglas cubiertas por las pruebas.