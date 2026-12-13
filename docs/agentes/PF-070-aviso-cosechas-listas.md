# PF-070 — Aviso de cosechas listas

- **Agente:** agente-42
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** integrado en la entrega de la rama privada `agente/42`
- **Carril:** Sin asignar en la distribución publicada

## Qué se hizo

La barra de estado muestra cuántas parcelas maduras de la granja están listas para recoger. El contador excluye las parcelas bloqueadas y las zonas ajenas a la granja, y cambia al madurar o cosechar un cultivo sin alterar sus reglas.

## Decisiones y por qué

- Se muestra un contador permanente en el HUD en vez de un aviso emergente, tal como describe PF-070.
- Las parcelas bloqueadas y las parcelas de otras ubicaciones no cuentan, porque no forman parte de la cosecha utilizable de la granja.

## Archivos tocados

- `juego/game.js` — regla exportada para contar cosechas maduras y actualización del HUD.
- `juego/game.test.js` — cobertura de parcelas válidas, cultivos inmaduros y decremento al cosechar.
- `juego/index.html` — indicador accesible en la barra de estado.
- `juego/style.css` — resaltado del contador cuando hay cosechas listas.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test --test-name-pattern='contador de cosechas listas' .\juego\game.test.js — 2/2 aprobadas
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 223/223 aprobadas
git diff --check — limpio
graphify update . --no-cluster — 1829 nodos, 3252 relaciones
HTTP en http://127.0.0.1:8002/juego/: página 200 con el contador; game.js y style.css 200
```

## Cómo verificarlo a mano

1. Inicia el servidor desde la raíz y abre `http://localhost:8000/juego/`.
2. Planta y riega cultivos; al madurar, observa que aumenta «Cosechas listas».
3. Recoge un cultivo maduro y comprueba que el contador disminuye.

## Pendientes y riesgos

- No se pudo hacer una comprobación visual en navegador: Microsoft Edge no está disponible en este entorno. Se verificó el servicio HTTP y la presencia del indicador en el HTML, pero no la consola del navegador.
- El tablero compartido permanece sin cambios por instrucción; el coordinador debe actualizar el estado de PF-070 y añadir el enlace a este informe.