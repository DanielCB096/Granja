---
name: integracion-incremental
description: Úsala cuando varios agentes trabajan en worktrees y algunos ya terminaron su rama. Integra las ramas terminadas en una rama de integración mientras las demás siguen, sin esperar a que acaben todas.
---

# Integración incremental

No esperes a que terminen todos los agentes. Una rama está **lista** cuando tiene commit propio y el worktree está limpio (ignorando `TAREA.txt`). Integra esas y deja las demás trabajando.

## Preparar una vez

```powershell
git worktree add C:\proyectos\proyectos\Granja-integracion3 -b integration7 main
git tag pre-integracion7 main
```

Si ya existe una integración en curso, sigue en ella y no crees otra.

## Bucle por cada rama lista

1. Fusiona: `git merge --no-ff --no-edit agente/NN`.
2. Si hay conflicto textual: `git merge --abort`, marca la rama como rechazada y pasa a la siguiente. El agente la rebasará después.
3. Descarta el tablero del agente (lo lleva el coordinador): `git checkout <tag-anterior> -- PROPUESTAS_JUEGO.md`, borra `TAREA.txt` si existe, `git add -A` y `git commit --amend --no-edit` si hubo cambios.
4. Puertas, parando en la primera que falle:
   - `node --check .\juego\game.js`
   - funciones duplicadas en `game.js` (la última gana y rompe a la anterior)
   - nombres de `test()` duplicados
   - suite completa; `fail` debe ser 0 y `pass` no puede bajar
5. Si pasa: `git tag int7/NN` y sigue con la siguiente rama.
6. Si falla: `git reset --hard <tag-anterior>`, anota el motivo y sigue.

## Cerrar

Cuando ya no queden ramas listas:

```powershell
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
git checkout main
git merge --ff-only integration7
git push origin main
```

Después actualiza el tablero y los informes de las tareas integradas.

## Reglas

- Rechazada no es perdida: la rama sigue intacta para que su agente la rebase (`git rebase integration7`), resuelva y vuelva a entrar.
- Nunca fusiones una rama con el worktree sucio: puede tener trabajo a medias.
- No toques los worktrees de agentes que siguen trabajando.
- Si un agente no commitea, su rama no cuenta como lista; pídele el commit o hazlo tú como coordinador.
