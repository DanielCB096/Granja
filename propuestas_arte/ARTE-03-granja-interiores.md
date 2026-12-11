# ARTE-03 — Vida en la granja e interiores

- **Destino:** prototipo web (`juego/`).
- **Estado:** aplicada en Canvas en `juego/game.js`; se conservan las mecánicas y las colisiones.
- **Mecánicas de referencia:** plantar, regar y cosechar; cultivos de cuatro etapas; dormir y cocinar en casa; visitar a la anciana; compañero que sigue y evoluciona; rutinas diarias de NPC.

## Objetivo

Hacer visibles los cambios que la persona jugadora ya provoca y dar carácter propio a los dos interiores, sin alterar el crecimiento, los horarios, los diálogos ni los puntos de interacción.

## Dirección visual

### Parcelas y progreso

- Definir un borde de parcela con surcos y tonos de suelo que contraste con la hierba, sin añadir marcas sobre las plantas.
- Aprovechar las cuatro imágenes de etapa existentes en `cultivos/`: brote, joven, maduro y cosecha. Reservar un área despejada alrededor para distinguir sus siluetas.
- Diferenciar visualmente tierra sin regar y tierra regada con cambios pequeños de tono o brillo; no sustituir el indicador de riego ni cambiar el efecto funcional de la lluvia.
- Conservar la marca amarilla de selección de parcela para que el nuevo suelo no reduzca su contraste.

### Casa del jugador

- Dar calidez con tablones, alfombra y detalles de cocina; enfatizar la zona de fogón y la cama porque ya permiten cocinar y dormir.
- Añadir decoración de pared o macetas solo en superficies que no coincidan con los muebles, la salida ni sus colisiones actuales.

### Casa de la anciana

- Mantener una lectura distinta: paleta más tranquila, textiles y objetos personales que comuniquen una casa habitada; convertir la estantería existente en un pequeño expositor de recuerdos.
- Conservar visibles la salida al pueblo, el espacio transitable y la posición del NPC. La visita debe seguir sintiéndose como una estancia, no como una pantalla decorativa.

### Vida cotidiana

- Usar detalles de entorno pequeños (cesta de cosecha, banco, macetas o señales de oficio) cerca de las zonas que ya visita cada vecino según su rutina.
- La decoración acompaña a los cambios de ubicación actuales; no debe implicar que el NPC realiza una acción nueva ni cubrir su sprite o nombre.

## Entregables sugeridos

- Dos bocetos de interior a `768×448` (casa del jugador y casa de la anciana) con muebles y rutas transitables identificados.
- Una muestra de suelo de parcela con cuatro estados de cultivo y una variante de tierra regada.
- Un puñado de props de apoyo de `16×16` o `32×32`, agrupados en PNG con alfa y, para recursos reutilizables, en los formatos de arte del repositorio.

## Integración y aceptación

- Puntos de integración: `drawPlots()`, `drawHouseInterior()` y `drawGrandmaHouseInterior()`; si se añaden decoraciones de exterior, revisar `LOCATION_DECORATIONS` y `LOCATION_BLOCKERS`.
- Se considera lista cuando se reconocen las cuatro etapas y el riego a escala real, los dos interiores tienen identidad distinta y siguen funcionando las colisiones, el sueño, la cocina, la visita y las rutinas existentes.
