---
name: probar-en-navegador
description: Úsala cuando haya que verificar en el navegador un cambio de UI, arte, controles o una propuesta del tablero de Granja, y para entregar evidencia de la prueba (URL, pasos, consola).
---

# Probar Granja en el navegador

El juego necesita servidor estático: los `fetch` de JSON y los sprites no cargan con `file://`.

## Arrancar

```powershell
# desde la raíz del repo
python -m http.server 8000
```

Abre `http://localhost:8000/juego/`. Deja el servidor en segundo plano y ciérralo al terminar.

## Qué comprobar siempre

1. **Consola limpia**: sin errores y sin `404` de sprites o JSON. Un 404 suele ser un asset mal declarado.
2. **El canvas dibuja** y el jugador se mueve con WASD/flechas.
3. El panel o mecánica de tu propuesta: ábrelo, úsalo y ciérralo.
4. Persistencia: recarga y comprueba que el estado sobrevive (ranuras en `localStorage`).
5. Regresión rápida: hablar con un vecino, abrir mapa (`M`) y tienda/almanaque si tu cambio toca UI global.

## Atajos útiles

`E` interactuar · `Q` semillas · `M` mapa · `O` armario · `P` decoración · `G` regalar · `K` controles · `1`–`4` semillas.
Lista completa y mecánicas en `juego/README.md`.

## Estado de pruebas

- Usa una ranura de partida libre o «Nueva partida»; no borres progreso de otras ranuras.
- Para forzar un estado (lluvia, hora, monedas) usa la consola del navegador solo en pruebas; no dejes código de depuración.

## Evidencia que debes devolver

- URL y comando usado.
- Pasos concretos («entrar al pueblo, pulsar E junto al museo, donar lechuga»).
- Resultado esperado vs. observado.
- Errores/404 de consola, con su texto.
- Si no pudiste probar algo, dilo explícitamente y anótalo en «Pendientes y riesgos» del informe.

No cambies assets ni lógica de producción para que una prueba visual «pase».
