# PF-065 — Filtro por categoría en la mochila

- **Agente:** agente-37
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Carril:** Asignación directa, fuera del reparto de seis carriles

## Qué se hizo

La mochila permite filtrar los objetos por semillas, cosechas, peces, recursos o platos, además de volver a la vista completa. Cada objeto muestra su cantidad disponible y las calidades de cosecha siguen separadas; cambiar el filtro no consume ni modifica el inventario.

## Decisiones y por qué

- El filtro se integra en la tarjeta de mochila existente y no abre otro panel, para que las categorías estén a la vista junto al inventario.
- La categoría visible es temporal y no se guarda en la partida, porque es una preferencia de consulta que no afecta al estado del juego.
- Los objetos auxiliares —como cartas, tintes, muebles, decoraciones y aspersores— se agrupan en «Recursos» para que sigan apareciendo en la vista completa.

## Archivos tocados

- `juego/game.js` — clasificación de objetos, filtrado y renderizado de la lista.
- `juego/game.test.js` — cobertura de categorías, cantidades, datos inválidos y ausencia de mutaciones.
- `juego/index.html` — controles accesibles para seleccionar categoría.
- `juego/style.css` — presentación de los filtros y estado seleccionado.
- `juego/README.md` — descripción del filtro para quien juega.
- `propuestas/agente-37.md` — nueva propuesta de juego.
- `TAREA.txt` — eliminado según el encargo.

## Pruebas

```text
node --check .\juego\game.js — aprobado
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 208/208 aprobadas
git diff --check — limpio
graphify update . --no-cluster — 1728 nodos y 3092 relaciones
```

## Cómo verificarlo a mano

1. Inicia el servidor desde la raíz con `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. En la tarjeta «MOCHILA», selecciona cada categoría y confirma que solo aparecen sus objetos con sus cantidades; pulsa «Todo» para recuperar la lista completa.
3. Comprueba que cambiar de filtro no modifica las cantidades, ni después de cambiar de categoría ni al volver a «Todo».

## Pendientes y riesgos

- No se comprobó visualmente en navegador durante esta sesión; la interfaz se validó mediante revisión de HTML/CSS y las reglas puras mediante pruebas.
- `PROPUESTAS_JUEGO.md` queda intacto para que el coordinador actualice el estado de PF-065, tal como indicó el encargo.