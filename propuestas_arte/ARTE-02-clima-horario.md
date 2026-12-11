# ARTE-02 — Clima y paso del día

- **Destino:** prototipo web (`juego/`).
- **Estado:** aplicada en Canvas en `juego/game.js`; usa los valores existentes de clima y hora.
- **Mecánicas de referencia:** día soleado o lluvioso; lluvia cada tercer día, riego automático de cultivos que siguen creciendo y horario de 06:00 a 24:00 con tinte nocturno.

## Objetivo

Hacer que el escenario comunique la hora y el clima con más personalidad, aprovechando los estados que ya muestra la barra superior y sin añadir temporadas ni reglas nuevas.

## Dirección visual

- **Mañana (06:00–09:00):** luz fresca, sombras cortas azuladas y uno o dos detalles de rocío en césped y hojas.
- **Día:** paleta base luminosa actual; contraste suficiente entre caminos, cultivos y personajes.
- **Tarde:** luz ocre suave en fachadas y copas de árboles, sin teñir el HUD ni la interfaz.
- **Noche (desde las 20:00):** conservar el overlay azul existente y complementarlo con ventanas cálidas, faroles y unos pocos puntos de luz. Evitar oscurecer tanto que se pierdan caminos o personajes.
- **Lluvia:** cielo ambiental más frío, gotas finas, charcos pequeños en zonas libres y ondas discretas en el agua. Las parcelas regadas pueden recibir un brillo de humedad que acompañe al marcador de riego ya existente.
- **Tras la lluvia:** no persistir charcos entre días: el prototipo solo conserva el estado de clima del día y no guarda humedad ambiental.

## Entregables sugeridos

- Una lámina de paletas comparativas para mañana, día, tarde, noche, sol y lluvia.
- Un pequeño atlas de detalles ambientales (charco, onda de agua, brillo de humedad, farol y luz de ventana), con escala de píxel compatible con los props de `32×32`.
- Una guía de opacidad y contraste para que los efectos sean legibles sobre las tres zonas.

## Integración y aceptación

- Puntos de integración: `drawWeatherOverlay()` y `drawTimeOverlay()` en `juego/game.js`; los valores disponibles son `state.weather`, `state.hour` y `animationTime`.
- Dibujar los efectos sin tapar jugador, compañero, NPC, cultivos ni señales de salida; mantener visibles la marca de riego y los textos de clima/horario.
- Se considera lista cuando sol, lluvia, mañana y noche se distinguen en una captura de cada zona, sin afectar el movimiento, las interacciones ni el riego que ya funciona.
