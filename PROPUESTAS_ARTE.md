# Propuestas de arte para los entornos

Fichas de dirección visual aplicadas al prototipo web de `juego/` a partir de sus mapas y mecánicas actuales. La implementación dibuja los detalles en Canvas y no añade funcionalidades nuevas ni recursos externos.

## Fichas

- [ARTE-01 — Identidad visual de las zonas](propuestas_arte/ARTE-01-zonas.md): granja, Villa Semilla y Prado del Río.
- [ARTE-02 — Clima y paso del día](propuestas_arte/ARTE-02-clima-horario.md): variaciones visuales de los días soleados/lluviosos y del horario existente.
- [ARTE-03 — Vida en la granja e interiores](propuestas_arte/ARTE-03-granja-interiores.md): parcelas, cultivos, casa del jugador y casa de la anciana.

## Límites compartidos

- **Estado:** las tres propuestas están aplicadas en el renderizado de `juego/game.js`; no se añadieron sprites PNG independientes.

- Se parte del prototipo actual: lienzo de `768×448`, mapas conectados, escenas interiores, parcelas con cuatro etapas, lluvia periódica, pesca por horario y rutinas diarias de vecinos.
- Mantener el pixel art nítido: el mundo usa una cuadrícula de `32×32` y el Canvas tiene el suavizado desactivado. Los props existentes también son de `32×32`.
- Usar arte original y coherente con `diseno/guia_estilo.md`, `props/README.md` y `cultivos/README.md`; no reutilizar personajes ni marcas de terceros.
- Preservar caminos, salidas, puntos de interacción, cultivos, NPC y colisiones definidos en `juego/game.js`. La decoración no debe bloquear ni ocultar sus señales.
- Para el prototipo web se pueden entregar PNG con alfa; los elementos reutilizables deben conservar, cuando proceda, el formato BMP/JSON/PNG del repositorio. Registrar cualquier sprite nuevo en la carga de recursos antes de usarlo.

## Orden sugerido

1. ARTE-01 para dar una lectura distinta a cada mapa y orientar los desplazamientos.
2. ARTE-02 para dar respuesta visual a estados de clima y hora que ya existen.
3. ARTE-03 para que el progreso agrícola y la función de cada interior se lean mejor.
