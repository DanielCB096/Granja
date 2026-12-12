# PF-040 — Aspersores de barro

- **Agente:** Junie-PF040
- **Fecha:** 2026-12-11
- **Estado final:** Hecha
- **Commit:** — (no realizado)
- **Carril:** 6

## Qué se hizo

Se añadió barro recolectable en la orilla del Prado y la posibilidad de fabricar con él y cobre un aspersor desde los materiales de la mochila. Al colocarlo en una parcela vacía de la granja, riega las cuatro casillas cardinales contiguas al amanecer sin lluvia; el aspersor persiste al guardar y cargar.

## Decisiones y por qué

- La receta cuesta 2 de barro y 1 mineral de cobre; la propuesta no fijaba cantidades y el cobre representa la salida de agua del aspersor. Se descartó añadir una moneda o un nuevo objeto de tienda.
- El aspersor ocupa su parcela y solo moja posiciones cardinales separadas por una casilla; esto evita bloquear cultivos de forma invisible y excluye diagonales o casillas a dos espacios.
- En días lluviosos se mantiene el riego existente por lluvia y no se duplica el efecto del aspersor. El barro reaparece cada dos días, no se vende ni se dona al museo.

## Archivos tocados

- `juego/game.js` — recurso barro, receta, validación y persistencia de colocación, riego al amanecer e interacción/render.
- `juego/index.html` — controles de fabricación y colocación, contador de materiales e instrucciones.
- `juego/game.test.js` — fabricación, rechazos, persistencia, cobertura cardinal, distancia y siembra en tierra mojada.
- `juego/README.md` — instrucciones para recolectar, fabricar y usar el aspersor.
- `PROPUESTAS_JUEGO.md` — PF-040 marcada como hecha con resultado, verificación e informe.

## Pruebas

```text
node --check .\juego\game.js
node --test --test-name-pattern=aspersor .\juego\game.test.js
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
```

Resultado: sintaxis aprobada, 3/3 pruebas específicas y 135/135 pruebas de la suite completa aprobadas.

## Cómo verificarlo a mano

1. Inicia el servidor local con `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. En el Prado del Río recoge barro en la orilla sur y extrae mineral de cobre de una veta.
3. En la mochila fabrica un aspersor y pulsa «Colocar aspersor»; acércate a una parcela vacía de la granja y pulsa la tecla de interacción. Comprueba que el objeto ocupa esa parcela y que `Escape` cancela sin consumirlo.
4. Planta cultivos en las cuatro parcelas cardinales y en una quinta parcela a dos espacios. Duerme hasta un amanecer sin lluvia: las cuatro vecinas aparecen regadas y la quinta sigue seca.
5. Planta también en una casilla vecina que el aspersor haya mojado estando vacía; comprueba que conserva el riego del día. Guarda, recarga y verifica que el aspersor y los materiales restantes persisten.

## Pendientes y riesgos

No se realizó una comprobación visual automatizada en navegador; las reglas, rechazos, persistencia y cobertura se verificaron con pruebas automatizadas. Los pasos manuales anteriores permiten confirmar la presentación y la interacción en el navegador.