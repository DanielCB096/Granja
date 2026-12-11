# PF-011 — Invernadero comunitario

- **Agente:** Junie-invernadero-ola3
- **Fecha:** 2026-12-11
- **Estado final:** Hecha
- **Commit:** —
- **Carril:** 2

## Qué se hizo

La granjera del Prado, el alcalde y la herrera aportan al proyecto una sola vez al conversar; al completar los tres aportes se abre el invernadero de la granja. El recinto contiene cuatro parcelas persistentes y permite comprar y cultivar Fresa invernal y Uva cristalina con el ciclo normal de riego y crecimiento.

## Decisiones y por qué

- Se usaron conversaciones como aportes, en vez de un pago único de monedas o materiales, para que la construcción sea una colaboración vecinal y no una compra más.
- Las cuatro parcelas se añadieron al final de la lista global para conservar los índices de guardados anteriores.
- Las nuevas variedades reutilizan sprites e iconos existentes, evitando añadir recursos externos o referencias a archivos inexistentes.

## Archivos tocados

- `juego/game.js` — progreso de colaboración, entrada/salida, parcelas, restricciones de cultivo y guardado normalizado.
- `catalogo.json` — Fresa invernal y Uva cristalina, marcadas como exclusivas del invernadero.
- `juego/game.test.js` — pruebas de aportes, acceso, parcelas, ciclo de cultivo, restricciones y migración.
- `juego/README.md` — controles y pasos para desbloquear y usar el invernadero.
- `PROPUESTAS_JUEGO.md` — reserva y cierre de PF-011 con resultado, verificación e informe.

## Pruebas

```text
node --check .\juego\game.js
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
```

Ambos comandos finalizaron correctamente. La suite ejecutó 112 pruebas: 112 aprobadas, 0 fallidas. `git diff --check` también pasó; Git solo mostró avisos de normalización LF/CRLF.

## Cómo verificarlo a mano

1. Inicia el servidor estático con `python -m http.server 8000` desde la carpeta del proyecto y abre `http://localhost:8000/juego/`.
2. Habla con la granjera del Prado, el alcalde y la herrera; cada aporte debe aparecer en el progreso del tablón de la granja. Hablar otra vez con alguien que ya aportó no aumenta el progreso.
3. Con el progreso en 3/3, entra por el edificio acristalado de la granja. Deben aparecer cuatro parcelas y el rótulo «Cultivos todo el año».
4. Compra una semilla especial en la tienda, selecciónala dentro del invernadero con `Q`, plántala y riégala con `E`. Comprueba que crece con el paso de las horas y que conserva su estado al guardar y volver a cargar.

## Pendientes y riesgos

No hice una comprobación visual manual en navegador; la sintaxis, lógica, guardado, assets y suite automatizada quedaron verificados.