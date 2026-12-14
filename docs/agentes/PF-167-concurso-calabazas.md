# PF-167 — Concurso de calabazas

- **Agente:** agente-138
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** Incluido en el commit de cierre de la rama (SHA disponible en el historial Git).
- **Carril:** Worktree aislado (`agente-138`)

## Qué se hizo

En el día 18 de otoño, el puesto de Villa Semilla permite presentar una calabaza una vez por ciclo. La calidad presentada determina su tamaño estimado y el premio; la calabaza se consume, las monedas se acreditan y el historial se conserva al guardar y cargar.

## Decisiones y por qué

- El concurso usa el día 18 de cada ciclo de 28 días, una fecha fija dentro de otoño que no coincide con los días semanales de la feria.
- El tamaño estimado es de 2, 3, 4 o 5 kg según la calidad de cosecha, y se combina con el multiplicador de calidad al calcular el premio. No se añadió estado de peso individual para cada unidad de inventario.
- Se reutilizó el puesto y el panel de feria existentes para evitar duplicar controles e infraestructura de interfaz.

## Archivos tocados

- `juego/game.js` — fecha del concurso, premio, consumo de calidad, historial saneado y panel interactivo.
- `juego/game.test.js` — pruebas de calendario, presentación, rechazos, premio e historial persistente.
- `juego/index.html` — etiquetas dinámicas para reutilizar el panel de feria.
- `docs/agentes/PF-167-concurso-calabazas.md` — informe de cierre.
- `propuestas/agente-138.md` — propuesta nueva del agente.
- `TAREA.txt` — eliminado según las instrucciones del worktree.

## Pruebas

```text
node --check .\juego\game.js — correcto
node --test --test-name-pattern='concurso|historial de premios' .\juego\game.test.js — 5 aprobadas
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js — 437 aprobadas, 0 fallidas, 0 omitidas
git diff --check — correcto
```

## Cómo verificarlo a mano

1. Inicia el juego con `python -m http.server 8000` desde la raíz y abre `http://localhost:8000/juego/`.
2. En un ciclo de otoño, llega al día 18 y ve al puesto de la feria en Villa Semilla.
3. Pulsa `E`, compara calidades, tamaños y premios, y presenta una calabaza disponible.
4. Comprueba que se descuenta una unidad de la calidad elegida y se acreditan las monedas; una segunda presentación ese día debe rechazarse.
5. Guarda y carga la partida, y comprueba que el historial muestra la presentación anterior.

## Pendientes y riesgos

- La interfaz no se verificó visualmente en navegador porque esta sesión no dispone de una herramienta de navegador.
- El tamaño es una estimación vinculada a la calidad, no un peso individual almacenado por calabaza.