# PF-171 — Escala de texto configurable

- **Agente:** agente-142
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** commit de cierre en la rama privada `agente/142`
- **Carril:** 142

## Qué se hizo

Se añadió en Controles un selector de texto normal o ampliado al 120 %, accesible con teclado y aplicado a los textos de la interfaz sin escalar el lienzo del juego. La preferencia se guarda independientemente de las partidas, se restaura al iniciar y vuelve al tamaño normal si el dato guardado no es válido. Los paneles extensos permiten desplazamiento vertical para mantener accesible su contenido.

## Decisiones y por qué

- Se ofrece el tamaño normal y una única ampliación del 120 % para satisfacer el alcance sin exponer niveles innecesarios; el valor predeterminado no altera la interfaz existente.
- La escala usa una clave de `localStorage` separada de las ranuras de partida para que el ajuste sea común al navegador y no requiera migrar guardados.
- Se escala el tamaño raíz de la página, no el lienzo ni el zoom del navegador; los paneles pueden desplazarse verticalmente y no muestran un scroll horizontal accidental.

## Archivos tocados

- `juego/game.js` — normalización y persistencia de la preferencia, carga al iniciar y actualización al cambiar el selector.
- `juego/index.html` — control nativo etiquetado y descripción accesible.
- `juego/style.css` — escala de texto, estilos del selector y desplazamiento de paneles.
- `juego/game.test.js` — pruebas de UI, normalización, valores admitidos y persistencia/fallos de almacenamiento.
- `propuestas/agente-142.md` — propuesta nueva de compostera para malezas y cosechas sobrantes.
- `TAREA.txt` — eliminado según lo solicitado.

## Pruebas

- `node --check .\juego\game.js` — aprobado.
- `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js` — 487/487 pruebas aprobadas; 0 fallos.
- Verificación en Edge con `python -m http.server 8142` y `http://127.0.0.1:8142/juego/` — Tab alcanza el selector y Flecha abajo lo cambia a ampliado; la raíz pasa de 16 px a 19.2 px; al recargar conserva el valor y un dato inválido vuelve a normal; consola de la página sin errores. La última regla `overflow-x: hidden` se verificó en la prueba estática; no se repitió la captura visual porque el perfil temporal de Edge quedó bloqueado.
- `graphify update . --no-cluster` — grafo de código actualizado.

## Cómo verificarlo a mano

1. Sirve el repositorio con `python -m http.server 8000` desde la raíz y abre `http://localhost:8000/juego/`.
2. Abre «Controles», usa Tab para llegar a «Tamaño del texto» y selecciona «Ampliada (120 %)».
3. Comprueba que aumente el texto y que el panel conserve su scroll vertical; recarga y confirma que la selección se mantiene.

## Pendientes y riesgos

- El perfil temporal `.pf171-edge-profile/` quedó bloqueado por Edge y se excluye del commit; limpiarlo cuando el proceso que lo mantiene abierto termine. No se repitió la última captura de la regla de desbordamiento horizontal.
- `PROPUESTAS_JUEGO.md` se dejó intacto por instrucción; el coordinador debe cerrar allí PF-171 con Resultado, Verificación e Informe y registrar la nueva propuesta.