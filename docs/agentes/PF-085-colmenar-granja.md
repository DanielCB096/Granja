# PF-085 — Colmenar de la granja

- **Agente:** agente-57
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** —
- **Carril:** 2 (terreno y edificios)

## Qué se hizo

Se amplió la cobertura del colmenar con un escenario integral de construcción, crecimiento floral, producción de miel y guardado/carga. Las reglas existentes ya permiten construir colmenas pagando monedas y materiales, producir miel por ciclos, bonificar la producción con flores maduras cercanas y vender o guardar el producto.

## Decisiones y por qué

- No se modificaron las reglas del juego porque PF-024 y PF-066 ya implementaban los comportamientos requeridos; se añadió una regresión que verifica el flujo completo sin duplicar esa lógica.
- La prueba serializa y normaliza el estado antes de recoger miel y después de recogerla para comprobar tanto el progreso de la colmena como el inventario persistente.

## Archivos tocados

- `juego/game.test.js` — comprobaciones de consumo de materiales y prueba integral de persistencia, ciclos y bonificación floral.
- `graphify-out/graph.json` — grafo de código actualizado.
- `docs/agentes/PF-085-colmenar-granja.md` — informe de cierre.
- `propuestas/agente-57.md` — propuesta para una tarea futura.
- `TAREA.txt` — eliminado según el cierre del worktree aislado.

## Pruebas

```text
node --test '--test-name-pattern=colmenar|colmenas|miel|flores' .\juego\game.test.js — 7/7 aprobadas
node --check .\juego\game.js — correcto
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 257/257 aprobadas
graphify update . --no-cluster — actualizado (2095 nodos, 3646 aristas)
```

## Cómo verificarlo a mano

1. Reúne 70 monedas, una baya silvestre y dos hierbas aromáticas; compra una colmena desde la tienda y comprueba que el coste se descuenta.
2. Planta y riega una flor melífera madura cerca de la colmena; revisa que su bonificación aparezca en la producción prevista.
3. Avanza hasta el día de cosecha, recoge la miel junto a la colmena y comprueba que no se pueda recoger otra vez antes del ciclo siguiente.
4. Guarda y carga la partida; verifica que la colmena, el siguiente día de producción, las flores y la miel sigan disponibles. La miel puede venderse desde la mochila o depositarse en el cofre.

## Pendientes y riesgos

No se comprobó visualmente en navegador; la interfaz existente no fue modificada. `PROPUESTAS_JUEGO.md` permanece intacto por indicación del encargo, así que el coordinador debe consolidar allí el estado y la referencia al informe.