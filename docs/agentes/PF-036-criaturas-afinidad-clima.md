# PF-036 — Criaturas con afinidad al clima

- **Agente:** Junie-NPC
- **Fecha:** 2026-12-11
- **Estado final:** Hecha
- **Commit:** No aplica (sin commit)
- **Carril:** 4

## Qué se hizo

Las 22 formas de criatura reciben una afinidad de lluvia, sol o noche según su tipo. Cuando coincide, el compañero entrega un recurso silvestre: bayas con lluvia, hierba aromática con sol y setas por la noche; el día del último regalo se guarda para evitar duplicados.

## Decisiones y por qué

- Se derivó la afinidad del tipo definido en `evoluciones.json`, en vez de mantener otra lista de 22 especies que podría desincronizarse.
- Se eligió entregar un recurso existente en lugar de acelerar una parcela: el compañero sigue al jugador y no está vinculado a una casilla concreta.
- Las afinidades de lluvia y sol se evalúan al amanecer; la afinidad nocturna se activa al llegar a las 20:00. El límite de un regalo por día queda persistido junto al compañero.

## Archivos tocados

- `juego/game.js` — asignación de afinidad, recompensa horaria, persistencia y aviso del recurso.
- `juego/game.test.js` — cobertura de las 22 formas, exclusividad de lluvia, recompensas de sol/noche y guardado.
- `PROPUESTAS_JUEGO.md` — cierre y verificación de `PF-036`.

## Pruebas

```text
node '--test' '--test-name-pattern=afinidad|las 22 formas' 'C:\Users\anxoD\Downloads\poke-farm-original\juego\game.test.js' — 3/3
node '--test' 'C:\Users\anxoD\Downloads\poke-farm-original\juego\game.test.js' 'C:\Users\anxoD\Downloads\poke-farm-original\juego\house.test.js' 'C:\Users\anxoD\Downloads\poke-farm-original\juego\audio.test.js' — 94/94
node '--check' 'C:\Users\anxoD\Downloads\poke-farm-original\juego\game.js' — correcto
git '-C' 'C:\Users\anxoD\Downloads\poke-farm-original' 'diff' '--check' — correcto (avisos LF/CRLF)
```

## Cómo verificarlo a mano

1. Empieza una partida con Brota y duerme hasta el día 2, soleado; comprueba que no se añade ninguna baya por afinidad.
2. Duerme hasta el día 3, lluvioso; comprueba que aparece una `bayas_silvestres` en la mochila.
3. Guarda y vuelve a cargar durante el día 3; deja avanzar el reloj y verifica que el regalo no se duplica.
4. El siguiente regalo de lluvia llega en el día 6. Las pruebas enfocadas también verifican las afinidades de sol y noche para otras especies.

## Pendientes y riesgos

El prototipo solo permite llevar a Brota y sus evoluciones como compañero; las afinidades de las otras especies quedan definidas y probadas, pero no pueden seleccionarse manualmente en la partida actual.

## Revisión posterior (2026-12-11)

La cifra `94/94` era la medición del momento. Verificado en `ba7ac0f` por un agente externo: 95/95. Con la prueba de assets añadida después, la suite va por 98/98. El límite sigue en pie: solo la afinidad de Brota es jugable hasta que se puedan elegir otras criaturas.