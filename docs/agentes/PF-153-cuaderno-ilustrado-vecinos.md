# PF-153 — Cuaderno ilustrado de vecinos

- **Agente:** agente-124
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Commit local de PF-153 en la rama privada del agente
- **Carril:** 124

## Qué se hizo

Se añadió un cuaderno accesible desde la interfaz que muestra fichas ilustradas de los vecinos conocidos, con nombre, cumpleaños y regalos afines. El primer diálogo registra al vecino una sola vez; el progreso se conserva por partida y las partidas antiguas reconstruyen los descubrimientos a partir de sus relaciones previas.

## Decisiones y por qué

- Se reutilizaron los perfiles de `dialogos.json`, las rutinas de vecinos y las preferencias de regalos existentes en vez de duplicar datos para el cuaderno.
- Las fichas se ordenan por nombre y se filtran por los IDs descubiertos; `normalizeState` sanea los IDs guardados para descartar duplicados e IDs ajenos.
- Lira usa su sprite existente como retrato; una prueba de assets verifica que cada perfil del cuaderno declare una ruta presente.

## Archivos tocados

- `juego/game.js` — registro, consulta, migración y renderizado del cuaderno.
- `juego/index.html` — botón y diálogo accesible del cuaderno.
- `juego/style.css` — presentación de las fichas y retratos.
- `juego/game.test.js` — descubrimiento único, rechazos, fichas visibles y migración de partidas antiguas.
- `juego/assets.test.js` — validación de retratos existentes.
- `propuestas/agente-124.md` — propuesta futura de escala de texto.
- `TAREA.txt` — eliminado según el flujo del worktree aislado.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 436 pruebas aprobadas
graphify update . --no-cluster — grafo actualizado (3096 nodos, 5215 aristas)
```

## Cómo verificarlo a mano

1. Desde la raíz del proyecto, ejecuta `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. Crea una partida nueva, habla con un vecino y abre «Cuaderno de vecinos»; debe aparecer una sola ficha con su retrato, nombre, cumpleaños y afinidades.
3. Recarga la página y vuelve a abrir el cuaderno; el vecino conocido debe seguir registrado y los demás deben permanecer ocultos.

## Pendientes y riesgos

- No se pudo hacer una revisión visual en navegador: no hay navegador disponible en el entorno y la petición HTTP al servidor local terminó con una respuesta vacía. La prueba de assets confirma que las rutas de retratos sí existen; los pasos anteriores permiten completar la comprobación manual.
- No se modificó `PROPUESTAS_JUEGO.md`, según la instrucción del worktree aislado.