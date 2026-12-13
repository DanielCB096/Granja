# PF-082 — Etiquetas para los bancales

- **Agente:** agent-54
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** incluido en el commit de cierre de esta rama
- **Carril:** 54

## Qué se hizo

Se pueden asignar nombres breves a las parcelas cercanas con la tecla `N`, y sus etiquetas se muestran junto a los bancales. Los nombres se guardan, se restauran al cargar, se conservan al cosechar y se sanea el texto de partidas antiguas.

## Decisiones y por qué

- Se limitó el nombre a 12 caracteres y se aceptan letras, números, espacios, guiones y apóstrofos; así las etiquetas caben sobre las parcelas y no admiten marcado u otros caracteres de control.
- Se eligió `N` para editar la parcela cercana y se reservó en la reasignación de controles; la interacción habitual con `E` permanece intacta.

## Archivos tocados

- `juego/game.js` — reglas, saneamiento, persistencia, dibujo de etiquetas y edición con teclado.
- `juego/game.test.js` — casos válidos, rechazo, conservación al cosechar y normalización de guardados.
- `docs/agentes/PF-082-etiquetas-bancales.md` — informe de cierre.
- `propuestas/agente-54.md` — propuesta nueva para el tablero.
- `TAREA.txt` — eliminado según la instrucción del worktree.

## Pruebas

```text
node --check .\juego\game.js
Resultado: correcto (código de salida 0).

node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
Resultado: 223 pruebas aprobadas, 0 fallidas.
```

El servidor local `python -m http.server 8000` respondió HTTP 200 en `http://localhost:8000/juego/`. No fue posible comprobar la interacción visual ni la consola del navegador porque no había un ejecutable de navegador disponible.

## Cómo verificarlo a mano

1. Inicia `python -m http.server 8000` desde la raíz y abre `http://localhost:8000/juego/`.
2. Acércate a una parcela disponible, pulsa `N` y escribe, por ejemplo, `Huerto norte`; la etiqueta debe aparecer junto a ella.
3. Siembra y cosecha en esa parcela, guarda la partida y vuelve a cargarla; el nombre debe mantenerse.
4. Prueba un nombre vacío o de más de 12 caracteres; el cambio debe rechazarse y el nombre anterior debe conservarse.

## Pendientes y riesgos

- Falta realizar la comprobación visual en un navegador real, incluida la consola y el flujo de `N`; solo se verificó la respuesta HTTP 200 del servidor.