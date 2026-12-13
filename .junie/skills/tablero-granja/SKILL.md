---
name: tablero-granja
description: Úsala para tomar, trabajar y cerrar una propuesta del tablero de Granja (PROPUESTAS_JUEGO.md), o cuando haya que decidir qué tarea toca en un carril. Cubre reserva, alcance, verificación, anexo e informe.
---

# Tablero de Granja

`PROPUESTAS_JUEGO.md` es la única fuente de coordinación: no hay issues ni ramas por tarea.
Estados válidos: `Disponible`, `En curso`, `Hecha`, `Pausada`.

## Antes de editar

1. Relee `PROPUESTAS_JUEGO.md` entero: tu carril, la primera propuesta `Disponible` y quién tiene qué.
2. Reserva: cambia `- **Estado:** Disponible` a `En curso` y pon tu alias en `- **Responsable:**`.
3. Espera un instante y **vuelve a leer** la reserva: el tablero lo escriben varios agentes a la vez.
4. Si la propuesta ya tiene responsable, no la tomes. Una sola tarea `En curso` por agente.

## Alcance

- Implementa solo lo que pide «Listo cuando». Sin extras ni refactors de otros carriles.
- No toques `juego/game.js` para arreglar tareas ajenas: si la suite está roja por otro carril, espera o avisa.
- Si el trabajo revela que hace falta un sprite o un campo nuevo de guardado, inclúyelo: son parte del alcance real.

## Verificación

```powershell
node --check .\juego\game.js
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
```

- La suite debe quedar **100 % verde** (crece con cada ola; no hay número fijo).
- Comprueba lo visual en navegador cuando la propuesta toque UI o arte (ver skill `probar-en-navegador`).
- Si no pudiste comprobar algo, dilo en «Pendientes y riesgos»; no lo maquilles.

## Cierre

1. Escribe la última ejecución de la suite. **Después**, crea `docs/agentes/PF-XXX-<slug>.md` desde `docs/agentes/PLANTILLA-INFORME.md` con: qué se hizo, decisiones, archivos tocados, pruebas con resultado, cómo verificarlo a mano, pendientes y riesgos.
2. En el tablero: estado `Hecha`, `- **Resultado:**`, `- **Verificación:**` y `- **Informe:** [PF-XXX](docs/agentes/PF-XXX-<slug>.md)`.
3. No borres las líneas de bloqueo anteriores; si ya no aplican, explica en una línea por qué se cierran.
4. No hagas commit ni push (salvo en modo worktree aislado: allí sí se commitea en la rama privada, nunca push).

## Modo worktree aislado

Si el coordinador te asigna una carpeta y rama propias:

- Trabaja solo dentro de esa carpeta; no toques otros worktrees ni `main`.
- Al terminar, borra `TAREA.txt`, haz `git add -A` y `git commit` en tu rama. Nunca `push` ni `merge`.
- No edites `PROPUESTAS_JUEGO.md`: el coordinador consolida estados y propuestas.
- No leas ni escribas en `C:\proyectos\proyectos\Granja` (main) ni en otros worktrees. No abras navegadores ni aplicaciones externas.
- Deja tu idea nueva en `propuestas/agente-NN.md`.
- La suite completa debe quedar verde dentro de tu worktree antes del commit.

## Si te bloqueas

- Vuelve la propuesta a `Disponible` y borra el responsable, o déjala `En curso` explicando el bloqueo en el tablero.
- Nunca dejes la suite roja al marcharte.
