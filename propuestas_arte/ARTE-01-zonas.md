# ARTE-01 — Identidad visual de las zonas

- **Destino:** prototipo web (`juego/`).
- **Estado:** aplicada en Canvas en `juego/game.js`; no se añadieron archivos de sprites.
- **Mecánicas de referencia:** desplazamiento entre Granja Brisa, Villa Semilla y Prado del Río; carteles de viaje; edificios, props, NPC y parcelas existentes.

## Objetivo

Que cada mapa se reconozca al entrar y que sus caminos y puntos de interés se distingan sin cambiar el tamaño del mundo, las conexiones ni las interacciones.

## Dirección visual

### Granja Brisa

- Usar verdes cálidos y tierra ocre para diferenciar el espacio de cultivo del camino hacia el pueblo.
- Dibujar bordes de tierra y surcos discretos que enmarquen las 12 parcelas actuales sin invadirlas.
- Reforzar el perímetro con árboles y arbustos de `props/`; dejar despejados la casa, la tienda, el pozo, el tablón de encargos y las salidas.

### Villa Semilla

- Dar a las calles una base de piedra cálida y reservar un tono más claro para el cruce central y la plaza.
- Diferenciar herrería, ayuntamiento, tienda, posada y panadería con pequeños detalles de fachada (letreros, toldos, ventanas o faroles), manteniendo las posiciones actuales de los edificios.
- Colocar macetas o jardineras en bordes libres para que la plaza no compita visualmente con los vecinos y sus nombres.

### Prado del Río

- Separar claramente hierba, orilla y agua con una transición irregular de arena/piedra, en vez de un rectángulo de color uniforme.
- Añadir juncos, guijarros y reflejos pequeños junto al estanque actual. Un anillo o destello sutil puede marcar el punto de pesca existente sin parecer una nueva interacción.
- Mantener despejados las ocho parcelas, el sendero de acceso y el espacio por donde pasa la granjera/el pescador según sus rutinas.

## Entregables sugeridos

- Tres bocetos de mapa a tamaño de lienzo (`768×448`), uno por zona, con capas de suelo, caminos y puntos de interés.
- Un conjunto corto de tiles de terreno de `32×32` y variantes de borde; reutilizar los props existentes (`arbol`, `arbusto`, `roca`, `pozo`, `letrero`, `caja`, `barril`) antes de crear duplicados.
- Si se necesitan nuevos elementos, mantener siluetas legibles a escala real y preparar una previsualización PNG. Los sprites transparentes han de seguir el tratamiento de transparencia que ya usa el cargador.

## Integración y aceptación

- Puntos de integración: `drawGround()`, `drawBuildings()` y `drawDecorations()` en `juego/game.js`; registrar sprites nuevos en `loadAssets()`.
- Se considera lista cuando los tres mapas se distinguen a primera vista, los accesos siguen siendo evidentes y se puede recorrer y usar cada punto interactivo sin colisiones ni oclusiones nuevas.
