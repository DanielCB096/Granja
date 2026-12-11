# PF-052 — Mirador de las constelaciones

- **Agente:** Junie-PF052
- **Fecha:** 2026-12-11
- **Estado final:** Hecha
- **Commit:** —
- **Carril:** 5

## Qué se hizo

Se añadió un sendero accesible desde el extremo sur del Prado hasta un nuevo mirador con telescopio y cielo propio. Tres constelaciones aparecen en horarios distintos; al observarlas, se muestra un relato y el descubrimiento se guarda en la partida.

## Decisiones y por qué

- Las constelaciones tienen horarios fijos y consecutivos (19:00–20:00, 20:00–21:00 y 21:00–24:00) en lugar de apariciones aleatorias, para que se puedan planificar y registrar.
- Cada relato solo se descubre una vez; las partidas antiguas empiezan con el registro vacío y los IDs inválidos se descartan al normalizar el guardado.
- El escenario y las estrellas se dibujan con Canvas, sin sprites o dependencias nuevas, para mantener el prototipo autocontenido.

## Archivos tocados

- `juego/game.js` — conexión del mapa, sendero, telescopio, horarios, relatos, interacción y persistencia de observaciones.
- `juego/game.test.js` — cobertura de ruta, ventanas horarias, ubicación, distancia, duplicados y guardados.
- `juego/index.html` — descripción accesible del lienzo con la nueva zona.
- `juego/README.md` — ruta al mirador e indicaciones de horarios.
- `PROPUESTAS_JUEGO.md` — cierre, verificación y enlace al informe.
- `docs/agentes/PF-052-mirador-constelaciones.md` — informe de cierre.

## Pruebas

Comandos ejecutados y resultados:

```text
node --test C:\Users\anxoD\Downloads\poke-farm-original\juego\game.test.js C:\Users\anxoD\Downloads\poke-farm-original\juego\house.test.js C:\Users\anxoD\Downloads\poke-farm-original\juego\audio.test.js
95 aprobadas, 0 fallidas
node --check C:\Users\anxoD\Downloads\poke-farm-original\juego\game.js
correcto
git -C Downloads\poke-farm-original diff --check
correcto
```

## Cómo verificarlo a mano

1. Inicia el servidor estático desde la raíz del proyecto y abre `http://localhost:8000/juego/`.
2. Desde Villa Semilla, entra al Prado del Río y sigue el camino inferior hacia el extremo derecho hasta el Mirador; acércate al telescopio.
3. A las 19:00 observa la Semilla del Norte; vuelve a las 20:00 por el Río de Plata y desde las 21:00 por el Zorro Celeste. Cada interacción muestra el relato correspondiente.
4. Guarda y vuelve a cargar durante una franja ya observada; el telescopio indica que el relato ya se conoce y no lo registra por segunda vez.

## Pendientes y riesgos

Ninguno.