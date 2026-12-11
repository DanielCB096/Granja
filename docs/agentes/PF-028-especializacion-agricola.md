# PF-028 — Especialización agrícola

- **Agente:** Junie-especializacion
- **Fecha:** 2026-12-11
- **Estado final:** Hecha
- **Commit:** —
- **Carril:** 2 — Terreno y edificios

## Qué se hizo

La tienda ahora permite invertir monedas y recursos silvestres en una de tres ramas permanentes: horticultura, ganadería fantástica o agricultura artesanal. Cada rama potencia una actividad distinta y la elección se guarda con la partida, también al cargar datos antiguos o inválidos.

## Decisiones y por qué

- La elección no se puede cambiar después de comprarla, tal como pide la propuesta; se descartó permitir cambios gratuitos o posteriores para que la inversión tenga peso.
- Las tres ramas reutilizan recursos silvestres y la tienda existentes, en vez de añadir otra moneda o una pantalla de compra separada.
- La ganadería fantástica mejora la tarea de cosecha de Brotón: recoge hasta dos parcelas maduras al amanecer, en lugar de añadir animales y un sistema de producción nuevo.

## Archivos tocados

- `juego/game.js` — ramas, costes, compra irreversible, efectos, normalización del guardado y referencias de interfaz.
- `juego/game.test.js` — compra, falta de recursos, selección única, persistencia y bonificaciones.
- `juego/index.html` — sección de especialización en la tienda.
- `juego/README.md` — guía de costes, efectos y permanencia de la elección.
- `PROPUESTAS_JUEGO.md` — estado, resultado, verificación y enlace al informe de PF-028.
- `docs/agentes/PF-028-especializacion-agricola.md` — informe de cierre.

## Pruebas

```text
node '--test' 'C:\Users\anxoD\Downloads\poke-farm-original\juego\game.test.js' 'C:\Users\anxoD\Downloads\poke-farm-original\juego\house.test.js' 'C:\Users\anxoD\Downloads\poke-farm-original\juego\audio.test.js'
94/94 aprobadas

node '--check' 'C:\Users\anxoD\Downloads\poke-farm-original\juego\game.js'
Correcto (código de salida 0)
```

## Cómo verificarlo a mano

1. Abre la tienda de Villa Semilla y reúne el coste en monedas y materiales silvestres que muestra cada rama.
2. Compra una especialización; comprueba que la tienda identifica la elegida y bloquea las otras dos.
3. En una partida independiente con horticultura, cosecha un cultivo maduro y comprueba que recibes una unidad adicional.
4. En otra partida con ganadería fantástica, desbloquea a Brotón, asígnale la tarea de cosecha y deja dos parcelas maduras; al amanecer debe recoger ambas.
5. En una tercera partida con agricultura artesanal, prepara una receta en casa y comprueba que recibes dos raciones.
6. Guarda y carga una partida especializada; la rama debe seguir activa y no debe ser posible cambiarla.

## Pendientes y riesgos

Ninguno.

## Revisión posterior (2026-12-11)

La cifra `94/94` era la medición del momento. Verificado en `ba7ac0f` por un agente externo: 95/95. Con la prueba de assets añadida después, la suite va por 98/98. La especialización se probó en navegador: compra de Horticultura, bloqueo de las otras dos y persistencia tras recargar.