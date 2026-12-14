---
name: probar-en-navegador
description: Úsala cuando haya que verificar en el navegador un cambio de UI, arte, controles o una propuesta del tablero de Granja, y para entregar evidencia de la prueba (URL, pasos, consola).
---

# Probar Granja en el navegador

El juego necesita servidor estático: los `fetch` de JSON y los sprites no cargan con `file://`.

## Prueba automática (recomendada)

No necesitas abrir un navegador a mano ni pensar en perfiles. Desde la raíz del repo:

```powershell
# 1) servidor estático (elige un puerto libre; 8000 es el habitual)
python -m http.server 8000

# 2) prueba visual + consola + captura (cierra su propio navegador)
node herramientas\agentes\Probar-Juego.mjs http://127.0.0.1:8000/juego/ captura.png
```

Devuelve un JSON con `consola`, `http` (respuestas >= 400), `peticionesFallidas` y `captura`. Sale con `0` si está limpio, `2` si encontró errores y `1` si no pudo arrancar. Adjunta la captura y pega el JSON en el informe.

El script usa siempre un perfil temporal único, un puerto de depuración aleatorio y `--mute-audio`: no reutiliza tu sesión de Edge/Chrome y no suena.

### Interactuar durante la prueba

Pásale un archivo de pasos con JavaScript que se ejecuta cuando el juego ya cargó (antes de la captura):

```powershell
node herramientas\agentes\Probar-Juego.mjs http://127.0.0.1:8000/juego/ captura.png --script pasos.js
```

```js
// pasos.js — ejemplo: abrir el mapa y esperar
const press = (code) => {
  window.dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true }));
  window.dispatchEvent(new KeyboardEvent('keyup', { code, bubbles: true }));
};
press('KeyM');
await new Promise((resolve) => setTimeout(resolve, 900));
```

Los controles usan `event.code` (`KeyE`, `KeyM`, `KeyQ`, `ArrowUp`…), así que el ejemplo sirve para cualquier tecla. Para botones de la interfaz, `document.getElementById('...').click()` o `document.querySelector('...').click()`.

Opciones: `--wait <ms>` (espera extra tras cargar), `--timeout <ms>`, `--browser <ruta>` si Edge/Chrome no está en su ruta habitual.

### Forzar un estado antes de cargar

`--preload semilla.js` ejecuta el archivo antes que el juego, al crear el documento. Sirve para sembrar `localStorage` (partida en una zona concreta, hora, monedas) sin jugar hasta allí:

```powershell
node herramientas\agentes\Probar-Juego.mjs http://127.0.0.1:8000/juego/ captura.png --preload semilla.js
```

```js
// semilla.js — empezar directamente en el Barrio del Mercado
if (location.pathname.startsWith('/juego/')) {
  localStorage.setItem('poke-farm-2d-save-v1', JSON.stringify({
    version: 1, day: 3, hour: 10, location: 'market-quarter',
    zoneUnlocks: { marketQuarter: true },
    exploredLocations: ['farm', 'village', 'market-quarter'],
    player: { x: 48, y: 198 }
  }));
  localStorage.removeItem('poke-farm-2d-slots-v1');
  localStorage.removeItem('poke-farm-2d-active-slot-v1');
}
```

`normalizeState` rellena y sanea el resto. Combínalo con `--script` si además hay que pulsar algo.

## Qué comprobar siempre

1. **Consola limpia**: sin errores y sin `404` de sprites o JSON. Un 404 suele ser un asset mal declarado.
2. **El canvas dibuja** y el jugador se mueve con WASD/flechas.
3. El panel o mecánica de tu propuesta: ábrelo, úsalo y ciérralo (con `--script`).
4. Persistencia: recarga y comprueba que el estado sobrevive (ranuras en `localStorage`).
5. Regresión rápida: hablar con un vecino, abrir mapa (`M`) y tienda/almanaque si tu cambio toca UI global.

## Atajos útiles

`E` interactuar · `Q` semillas · `M` mapa · `O` armario · `P` decoración · `G` regalar · `K` controles · `1`–`4` semillas.
Lista completa y mecánicas en `juego/README.md`.

## Si abres el navegador a mano

Solo si necesitas DevTools interactivas. Obligatorio:

- Perfil **nuevo y temporal**: `--user-data-dir=$env:TEMP\probe-$PID`.
- Puerto de depuración propio, distinto del que usen otros agentes.
- `--mute-audio` y `--headless=new` para no sonar ni robar el foco.
- Cierra el navegador al terminar (`taskkill /PID <pid> /T /F`) y borra el perfil.

Si Edge "abre una sesión existente" es porque compartiste perfil o puerto: usa uno nuevo.

## Limpieza

- El script cierra su navegador y borra su perfil; si algo queda vivo: `taskkill /PID <pid> /T /F`.
- Un solo `http.server` por agente y puerto. Si el 8000 está ocupado, usa 8001, 8002… y pásalo en la URL.
- Al terminar, cierra también tu servidor estático.

## Estado de pruebas

- Usa una ranura de partida libre o «Nueva partida»; no borres progreso de otras ranuras.
- Para forzar un estado (lluvia, hora, monedas) usa `--script` o la consola del navegador solo en pruebas; no dejes código de depuración.

## Evidencia que debes devolver

- URL, comando y script de pasos usados.
- Captura (`captura.png`) o el motivo por el que no se pudo tomar.
- Resultado esperado vs. observado.
- Errores/404 de consola, con su texto (el JSON del script ya los trae).
- Si no pudiste probar algo, dilo explícitamente y anótalo en «Pendientes y riesgos» del informe.

No cambies assets ni lógica de producción para que una prueba visual «pase».
