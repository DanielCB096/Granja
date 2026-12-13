# PF-066 — Jardín melífero del valle

- **Agente:** agente-38
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** `87d3971` — `PF-066: Jardin melifero del valle` en la rama privada `agente/38`
- **Carril:** 38

## Qué se hizo

La granjera puede comprar semillas de manzanilla, lavanda y caléndula, cultivarlas y cosecharlas. Las flores maduras dentro del radio de una colmena mejoran su producción según la variedad; el efecto se calcula desde las parcelas guardadas y se mantiene al cargar la partida.

La colmena informa qué flores la benefician y cuánta miel añade cada ciclo. También se explicó el sistema en la ayuda del juego y en el README.

## Decisiones y por qué

- Las nuevas variedades se definen en `juego/game.js` y se dibujan en Canvas en lugar de editar los catálogos generados o exigir sprites nuevos.
- Las flores aportan 1, 2 o 3 tarros por ciclo según la variedad, y la bonificación combinada tiene un máximo de 3; esto mantiene útil la diversidad sin permitir producción ilimitada.
- Solo cuentan flores maduras en parcelas desbloqueadas de la granja y dentro del radio de la colmena; las flores cosechadas dejan de aportar.

## Archivos tocados

- `juego/game.js` — variedades, dibujo Canvas, cálculo de polinización, cosecha e indicaciones de UI.
- `juego/game.test.js` — compra, riego, variedades, límite de bonificación y persistencia.
- `juego/index.html` — ayuda de controles y cultivo melífero.
- `juego/README.md` — instrucciones para cultivar las flores junto a las colmenas.
- `propuestas/agente-38.md` — propuesta futura de prensa de semillas.
- `TAREA.txt` — eliminado según el cierre del agente aislado.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 208/208 aprobadas
node --test '--test-name-pattern=las flores' .\juego\game.test.js — 2/2 aprobadas
graphify update . --no-cluster — actualizado (1729 nodos, 3097 conexiones)
```

## Cómo verificarlo a mano

1. Inicia el servidor estático con `python -m http.server 8000` desde la raíz y abre `http://localhost:8000/juego/`.
2. En la tienda compra semillas de las tres flores y planta algunas parcelas de la granja dentro del radio de una colmena; riégalas hasta que estén maduras.
3. Acércate a la colmena: la indicación debe nombrar las variedades y mostrar el extra por ciclo, con un límite combinado de tres tarros.
4. Espera al día de producción y pulsa `E`; comprueba que la miel recibida incluye el extra. Carga la partida y verifica que las flores maduras siguen aportándolo.

## Pendientes y riesgos

No se hizo una comprobación visual en navegador; la sintaxis y la suite están verificadas, pero conviene confirmar en pantalla el dibujo Canvas de las flores y la indicación de la colmena.