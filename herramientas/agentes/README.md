# Lanzadores de Junie

Ruta del proyecto: `C:\proyectos\proyectos\Granja`
Repositorio: `https://github.com/DanielCB096/Granja`

## Inicio rápido

Doble clic en uno de estos archivos (abre Junie en una consola nueva):

| Archivo | Carril | Tarea actual |
|---|---|---|
| `Agente-Carril1.cmd` | 1 Economía | PF-038 Encurtidos y secado |
| `Agente-Carril2.cmd` | 2 Terreno | PF-024 Colmenas y miel |
| `Agente-Carril3.cmd` | 3 Pueblo | PF-042 Pizarra de rumores |
| `Agente-Carril4.cmd` | 4 Compañero | PF-060 Estanque de cría de peces |
| `Agente-Carril5.cmd` | 5 Mundo | PF-045 Bancas y fogatas |
| `Agente-Carril6.cmd` | 6 Sistemas | PF-039 Malas hierbas y azada |
| `Nueva-Tarea.cmd` | — | Pide la tarea por consola |

Cada lanzador no fija la tarea: le dice a Junie que lea `PROPUESTAS_JUEGO.md` y tome la primera propuesta `Disponible` de su carril. Así no hace falta actualizar los scripts cuando una tarea se cierra.

## Desde PowerShell

```powershell
cd C:\proyectos\proyectos\Granja

# Un carril (abre una ventana nueva)
.\herramientas\agentes\Iniciar-Juine.ps1 -Carril 1

# Tarea concreta (en esta ventana)
.\herramientas\agentes\Iniciar-Juine.ps1 -Tarea "Revisa el guardado y la rotación"

# Preguntar la tarea
.\herramientas\agentes\Iniciar-Juine.ps1 -Preguntar

# Sin interfaz, imprime el resultado (para automatizar)
.\herramientas\agentes\Iniciar-Juine.ps1 -Tarea "..." -Headless

# Ver qué haría, sin gastar cuota
.\herramientas\agentes\Iniciar-Juine.ps1 -Carril 1 -SoloMostrar
```

Si PowerShell bloquea el script:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

Los `.cmd` ya usan `-ExecutionPolicy Bypass`, así que el doble clic funciona sin cambiar nada.

## Rutas del proyecto

| Qué | Ruta |
|---|---|
| Juego | `juego/index.html` (abrir con servidor) |
| Código y reglas | `juego/game.js` |
| Pruebas | `juego/game.test.js`, `house.test.js`, `audio.test.js`, `assets.test.js` |
| Tablero y reparto | `PROPUESTAS_JUEGO.md` |
| Informes de cierre | `docs/agentes/PF-XXX-*.md` |
| Skills de Junie | `.junie/skills/` |
| Guía para agentes | `.junie/AGENTS.md` |
| Arte y generadores | `generar_*.py` en la raíz |

## Verificación

```powershell
node --check .\juego\game.js
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
```

Para jugar:

```powershell
python -m http.server 8000
# http://localhost:8000/juego/
```

## Prueba visual automática

Los agentes no necesitan abrir un navegador a mano: `Probar-Juego.mjs` lanza un
Edge/Chrome headless con perfil temporal, carga el juego, espera el arranque,
captura una pantalla y devuelve consola + HTTP >= 400. Va con `--mute-audio`,
así que no suena ni comparte la sesión del usuario.

```powershell
python -m http.server 8000
node herramientas\agentes\Probar-Juego.mjs http://127.0.0.1:8000/juego/ captura.png
```

Con interacción: `--script pasos.js` (el archivo se evalúa cuando el canvas ya
está listo; dentro puedes despachar teclas y clics). Detalle y ejemplos en
`.junie/skills/probar-en-navegador/SKILL.md`.
