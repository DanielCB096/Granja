# PF-094 — Incubadora de pollitos

- **Agente:** agente-66
- **Fecha:** 2026-12-13
- **Estado final:** Hecha
- **Commit:** — (las pautas de Granja prohíben commits de agentes)
- **Carril:** No indicado para PF-094 en el reparto publicado

## Qué se hizo

El gallinero permite incubar un huevo junto con un maíz durante tres días para criar una gallina más, hasta un máximo de seis. La incubación informa cuándo eclosionará, actualiza el gallinero al amanecer correspondiente y conserva su progreso al guardar y cargar.

## Decisiones y por qué

- Se fijó el costo en un huevo y un maíz, y la duración en tres días; la propuesta no especificaba cantidades y así el ciclo es visible y comprobable.
- Se conservó la capacidad existente de tres huevos listos y se amplió por separado el máximo de gallinas a seis, para que almacenar producción no limite la crianza.
- El día de eclosión es el único dato nuevo del guardado; las partidas antiguas o inválidas lo normalizan a `null`.

## Archivos tocados

- `juego/game.js` — reglas de incubación, saneamiento, ciclo diario, panel e indicación de eclosión.
- `juego/game.test.js` — costo, ubicación, rechazos, eclosión, capacidad y compatibilidad de guardados.
- `docs/agentes/PF-094-incubadora-pollitos.md` — informe de cierre.
- `propuestas/agente-66.md` — borrador de una propuesta nueva, pendiente de registrar en el tablero.
- `TAREA.txt` — eliminado según la instrucción de la tarea.

## Pruebas

```text
node --check .\juego\game.js
node --test .\juego\game.test.js .\juego\house.test.js .\juego\audio.test.js .\juego\assets.test.js
git diff --check
```

`node --check .\juego\game.js` pasó. La suite completa pasó: 258 pruebas, 0 fallos, 0 canceladas y 0 omitidas. `git diff --check` pasó.

## Cómo verificarlo a mano

1. Inicia el servidor desde la raíz con `python -m http.server 8000` y abre `http://localhost:8000/juego/`.
2. Construye el gallinero, alimenta una gallina con maíz y avanza un día; recoge el huevo producido.
3. Con un huevo y un maíz en la mochila, abre el gallinero y pulsa «Incubar huevo y maíz · 3 días». Confirma que ambos recursos se descuentan y que se muestra el día de eclosión.
4. Guarda y carga antes de esa fecha; avanza hasta el tercer amanecer y comprueba el aviso de nacimiento y el aumento de gallinas.
5. Repite hasta seis gallinas e intenta incubar otra; la acción debe quedar deshabilitada y la regla debe rechazarla sin consumir recursos.

## Pendientes y riesgos

- No se hizo una revisión visual manual en navegador; los pasos anteriores quedan para esa comprobación.
- `PROPUESTAS_JUEGO.md` permanece intacto por instrucción expresa. El coordinador debe registrar allí el resultado, la verificación y el puntero al informe, y cambiar PF-094 a `Hecha`.
- No se hizo commit por la regla del proyecto que prohíbe commits de agentes; los cambios quedan preparados para consolidación por el coordinador.

## Texto para el tablero (pendiente de registrar)

- **Resultado:** incubación de un huevo y un maíz durante tres días; suma una gallina hasta el máximo de seis.
- **Verificación:** `node --check .\juego\game.js`; suite completa, 258/258 pruebas; `git diff --check`.
- **Informe:** [PF-094](docs/agentes/PF-094-incubadora-pollitos.md)