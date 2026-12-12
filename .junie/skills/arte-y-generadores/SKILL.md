---
name: arte-y-generadores
description: Úsala al añadir o cambiar NPCs, criaturas, evoluciones, cultivos, minerales, iconos, retratos o diálogos de Granja, o al ejecutar los generadores Python de arte y catálogos.
---

# Arte y generadores de Granja

El arte es pixel art original (32×32 o menor), en BMP para el motor y PNG para previsualizar. Los catálogos y diálogos se **generan**; no se editan a mano.

## Dónde está cada cosa

| Qué | Ubicación |
|---|---|
| Vecinos | `personajes/<id>.bmp` y `personajes/walk/<id>.bmp` |
| Criaturas base | `criaturas_originales/` (`catalogo.json` + sprites e `_idle`) |
| Evoluciones | `criaturas_originales/evoluciones/` (`evoluciones.json`) |
| Cultivos | `cultivos/etapas/<id>_<etapa>.png` |
| Iconos de producto/semilla | `iconos/` |
| Retratos | retratos de `personajes/` generados |
| Props y minería | `props/`, `iconos/` y `MINERIA.md` |
| Hoja de arte | `_hoja_arte.png` (preview) |

## Generadores (raíz del repo)

Requieren Python + Pillow. **Lee la cabecera del script antes de ejecutarlo**: algunos sobrescriben arte existente.

- `generar_personajes.py` → sprites estático y de caminar de vecinos.
- `generar_criaturas_originales.py`, `generar_evoluciones*.py` (,`_extra2`, `_finales`) → criaturas y evoluciones.
- `generar_cultivos.py` → etapas de cultivo.
- `generar_mineria.py` → minerales, vetas, boca de mina, minero.
- `generar_iconos.py` → iconos de productos y semillas.
- `generar_retratos.py` → retratos.
- `generar_arte_extra.py`, `generar_voltin.py`, `generar_creatures_22.py` → sets concretos.
- `generar_catalogo.py` → `catalogo.json`, `catalogo.h`, `CATALOGO.md`.
- `generar_dialogos.py` → `dialogos.h`, `DIALOGOS.md` desde `dialogos.json`.
- `generar_hoja_arte.py`, `generar_preview_evoluciones.py`, `generar_animacion_evolucion.py`, `generar_guia.py` → previews y documentación.

## Reglas

1. **Nunca edites a mano** `catalogo.json`, `catalogo.h`, `CATALOGO.md`, `dialogos.h`, `DIALOGOS.md`: se regeneran. `dialogos.json` sí es fuente editable (ES/EN) y `generar_dialogos.py` valida que existan ambos idiomas.
2. Todo NPC, criatura base o evolución declarada **debe tener sprite en disco**; `juego/assets.test.js` lo comprueba. Sin sprite el juego falla en silencio.
3. Si añades una criatura o evolución, actualiza su JSON/catálogo y vuelve a ejecutar el generador correspondiente; no inventes rutas.
4. Respeta el estilo: paleta limitada, contorno oscuro, fondo transparente donde aplique, sin antialiasing.
5. Licencias: `LICENSE-ART` para arte, `LICENSE-CODE` para código. No importes arte de terceros sin licencia compatible.
6. Los binarios (`.bmp`, `.png`, `.gif`) van versionados en git; no los conviertas ni los comprimas sin motivo.

## Verificación mínima

```powershell
node --test .\juego\assets.test.js
```

Y una pasada visual en navegador (skill `probar-en-navegador`): el nuevo asset se ve, no hay 404 y no rompe el mapa ni el HUD.
