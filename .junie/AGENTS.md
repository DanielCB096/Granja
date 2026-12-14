# Granja — guía para agentes

Prototipo de juego web top-down (Canvas 2D + JS sin framework) y sus recursos originales.
Todo el juego jugable vive en `juego/`; el resto son assets, generadores y documentación.

## Comandos

| Tarea | Comando |
|---|---|
| Comprobar sintaxis | `node --check .\juego\game.js` |
| Suite completa (obligatoria antes de cerrar) | `node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js` |
| Servir el juego | `python -m http.server 8000` (desde la raíz) → `http://localhost:8000/juego/` |
| Prueba visual + consola + captura | `node herramientas/agentes/Probar-Juego.mjs http://127.0.0.1:8000/juego/ captura.png` (silenciosa, perfil temporal; ver skill `probar-en-navegador`) |

No hay build, ni `package.json`, ni dependencias de npm. NO ejecutes `npm install`.

## Reglas duras

1. **El tablero manda:** `PROPUESTAS_JUEGO.md`. Reserva tu propuesta (`En curso` + tu alias) antes de editar y ciérrala con `Resultado`, `Verificación` e `**Informe:**`.
2. **Una tarea `En curso` por agente.** No toques propuestas de otros carriles.
3. **No hagas commit ni push.** Consolida el coordinador.
4. **No cierres con la suite roja.** Si falla por otro carril, deja tu tarea `En curso` y dilo.
5. **Nunca borres ni desactives pruebas** para que la suite pase.
6. Cada cierre deja anexo en `docs/agentes/PF-XXX-<slug>.md` (plantilla: `docs/agentes/PLANTILLA-INFORME.md`).
7. Idioma del proyecto: **español** (docs, comentarios, nombres de pruebas, mensajes de UI).

## Arquitectura de `juego/game.js`

Un solo archivo con reglas, render y UI dentro de un IIFE:

- Reglas puras (sin DOM) arriba; render/UI después.
- El objeto `const rules = { ... }` (cerca del final) es la superficie exportada; `module.exports = rules`.
- **Toda función que usen las pruebas debe estar dentro de `rules`**, aunque se declare en cualquier punto del IIFE.
- Cuidado con nombres duplicados en el IIFE: la última declaración de función gana y tapa a la anterior (pasó con `donateMuseumProduct`).
- UI por ids de `index.html` (`ui.*`), estilos en `juego/style.css`.

## Persistencia

`state` se guarda en `localStorage` en 3 ranuras. La migración y el saneamiento de datos viejos viven en `normalizeState`; cualquier campo nuevo debe normalizarse ahí y sobrevivir a guardar/cargar.

## Assets

Todo NPC, criatura base o evolución declarada necesita su sprite en disco; `juego/assets.test.js` lo comprueba (`personajes/`, `personajes/walk/`, `criaturas_originales/`). Sin sprite el juego falla en silencio.

Generadores en la raíz (`generar_*.py`) producen arte y catálogos. `catalogo.json`, `catalogo.h`, `CATALOGO.md`, `dialogos.json`, `dialogos.h` y `DIALOGOS.md` se generan: no se editan a mano.

## Grafo de código

Hay un grafo en `graphify-out/graph.json` (solo código/docs, sin LLM). Para preguntas de arquitectura usa `graphify query "..."`, `graphify path "A" "B"` o `graphify explain "X"` antes de grep. Tras cambiar código: `graphify update . --no-cluster`.

## Efectos de pixel art (pixelfx)

Repo local: `C:\proyectos\proyectos\pixelfx` (Node 24, sin `npm install`). Skill global en `~/.agents/skills/pixelfx`, ya disponible para Junie y OpenCode.

- Buscar: `node tools/list.mjs <palabra>` desde el repo.
- Ver: `node tools/render.mjs <fx>` → `records/<fx>/contact.png`.
- Exportar para Granja: `node tools/render.mjs <fx> --sheet` → PNG + JSON; cargarlo como asset. Granja no tiene build: evitar imports npm.
- Crear uno nuevo: `node tools/new.mjs <categoria>/<nombre>`, luego `render.mjs` y `check.mjs`.

## Único límite: la carpeta main

- Trabaja en tu worktree (`C:\proyectos\proyectos\Granja-agentes\agente-NN`).
- **No accedas a `C:\proyectos\proyectos\Granja`** (main): ni leer, ni escribir, ni `cd`, ni `git -C` sobre ella.
- Todo lo demás está permitido: ejecutar `node`, `git`, `python`, abrir el navegador o usar cualquier herramienta que tu tarea necesite.
- No hagas `push` ni `merge` (los merges los hace el coordinador).

## Más contexto

- `METODO.md` — proceso de trabajo multiagente y consolidación.
- `juego/README.md` — controles, mecánicas y estado jugable.
- `PROPUESTAS_JUEGO.md` — tablero y reparto por carriles.
- `MINERIA.md`, `PROPUESTAS_ARTE.md` — detalles de sistemas y arte.
